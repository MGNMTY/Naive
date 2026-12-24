// A person's yes or no to a change that waits for them, given by their own passkey and by nothing else.
//
//   waits -> asked (a button is pressed on the page) -> signed by the passkey -> yes: the next version, or no: nothing is saved
//
// A question runs out after five minutes and is answered once. The tables hold the rest (./approve.sql): this code signs in as
// naive_approver, which can approve only beside a passkey's answer, and an AI's connection as naive_app, which cannot approve.
import { type AuthenticationResponseJSON, verifyAuthenticationResponse } from "@simplewebauthn/server";
import { Context, Effect, Layer, Schema } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import type { SqlError } from "effect/sql/SqlError";
import { Refused, type SchemaInvalid } from "../../core/effect/errors.ts";
import { nowMs } from "../../platform/clock.ts";
import { readDataModel } from "../../records/index.ts";
import { registryOf } from "../../records/validate.ts";
import { type Read, Records, type Session, type Value } from "../../store/postgres/records.ts";
import { type Held, type HeldSource, nameOf, plain, type View, viewOf, type Waiting, writerOf } from "./change.ts";
import { type Answered, type Asked, challengeOf, type Options, QUESTION_MINUTES, type Site, Statement } from "./question.ts";

/** Who is looking, and where. `signedIn` is true only for the person's own browser, never for a key in a terminal. */
export type Asker = { readonly person: string; readonly businesses: readonly string[]; readonly signedIn: boolean };
type Failure = Refused | SchemaInvalid | SqlError;
export type ApprovalsShape = {
  /** Who a key or a signed-in person is, and the businesses they are in. */
  readonly byKey: (_key: string) => Effect.Effect<Asker, Failure>;
  readonly byPasskey: (_person: string) => Effect.Effect<Asker, Failure>;
  readonly waiting: (_who: Asker) => Effect.Effect<readonly Waiting[], Failure>;
  readonly look: (_who: Asker, _draft: string) => Effect.Effect<View, Failure>;
  readonly ask: (_who: Asker, _draft: string, _asked: Asked) => Effect.Effect<Options, Failure>;
  readonly answer: (_who: Asker, _draft: string, _answered: Answered) => Effect.Effect<View, Failure>;
};
export const Approvals = Context.Service<"naive/Approvals", ApprovalsShape>("naive/Approvals");

const refuse = (rule: string, message: string) => new Refused({ rule, message });
const NOTHING_HERE = refuse("no-draft", "There is no change here that you may see.");
const NOT_A_PERSON = refuse("person-only", "Only a person decides, on the page, with their own passkey.");
const MOVED = refuse("moved", "The record changed after this was written, so it cannot be approved. Turn it down, and it can be written again.");
const ENDED = refuse("ended", "That took too long, or was answered already. Look at the change again.");

type Passkey = { readonly id: string; readonly credentialID: string; readonly publicKey: string; readonly counter: number };

export const ApprovalsLive = (site: Site) => Layer.effect(Approvals, Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient, records = yield* Records;
  const registry = registryOf(), kinds = new Map(readDataModel().records.map((r) => [r.id, registry.get((r.schema ?? "").replace(/^.*\//, ""))]));
  const kindOf = (type: string): string => { const s = kinds.get(type); return typeof s === "object" && s !== null && "title" in s && typeof s.title === "string" ? s.title : plain(type); };
  const themselves = (business: string, person: string): Session => ({ business, person, via: null });
  const iso = (column: string) => sql.literal(`to_json(${column}) #>> '{}'`);

  const waiting: ApprovalsShape["waiting"] = (who) => Effect.forEach(who.businesses, (business) => records.as(themselves(business, who.person), Effect.gen(function* () {
    const mine = (yield* records.waiting(themselves(business, who.person))).filter((d) => d.yours);
    return yield* Effect.forEach(mine, (d) => sql<{ business: string; person: string; at: string }>`select b.name as business, p.name as person, ${iso("d.at")} as at from draft d join business b on b.id = d.business join person p on p.id = d.person where d.draft = ${d.draft}::uuid`.pipe(
      Effect.map((r): Waiting => ({ draft: d.draft, business: plain(r[0]!.business), kind: kindOf(d.type), name: nameOf(d.id, d.value), isNew: d.base === 0, wroteBy: writerOf({ person: r[0]!.person, via: d.via }), at: r[0]!.at }))));
  }))).pipe(Effect.map((all) => all.flat()));

  /** One draft in one business, or null when this person may not see it there. */
  const lookIn = (who: Session, draft: string) => records.as(who, Effect.gen(function* () {
    const d = (yield* sql<Held & { reads: readonly Read[] }>`
      select d.draft::text as draft, b.name as business, d.type, d.id, d.base, newest(d.type, d.id) as now, d.value, d.reads,
        (select v.value from version v where v.type = d.type and v.id = d.id and v.n = d.base) as current, p.name as person, d.via, ${iso("d.at")} as at,
        d.verdict, q.name as by, ${iso("d.decided_at")} as decided_at, d.why,
        i_can('approve', d.type) as may, (d.via is null and d.person = me()) as own, someone_else_approves(d.type) as other
      from draft d join business b on b.id = d.business join person p on p.id = d.person left join person q on q.id = d.decided_by where d.draft = ${draft}::uuid`)[0];
    if (!d) return null;
    const sources = yield* Effect.forEach(d.reads, (r) => sql<{ may: boolean; newest: number; value: Value | null }>`
      select i_can('read', ${r.type}) as may, newest(${r.type}, ${r.id}) as newest, (select value from version where type = ${r.type} and id = ${r.id} and n = ${r.n}) as value`.pipe(Effect.map((x): HeldSource => ({ ...r, ...x[0]! }))));
    return viewOf(d, sources, kindOf);
  }));
  const find = Effect.fnUntraced(function* (who: Asker, draft: string) {
    for (const business of who.businesses) {
      const view = yield* lookIn(themselves(business, who.person), draft);
      if (view) return { view, me: themselves(business, who.person) };
    }
    return yield* NOTHING_HERE;
  });

  /** Refuses an answer that could not stand, with the reason a person can act on. */
  const stands = Effect.fnUntraced(function* (view: View, answer: "yes" | "no", seen: string) {
    if (view.standing.is === "answered") return yield* refuse("decided", `${view.standing.by} already said ${view.standing.answer} to this.`);
    if (view.notYours !== null) return yield* refuse("not-yours", view.notYours);
    if (view.seen !== seen) return yield* refuse("changed", "Something about this changed while you were reading. Look at it again before you answer.");
    if (answer === "yes" && view.standing.is === "moved") return yield* MOVED;
    if (answer === "yes" && view.from.some((s) => s.is === "hidden")) return yield* refuse("hidden-source", "It was written from a record you may not see, so somebody who may see it has to approve it.");
    if (answer === "yes" && view.from.some((s) => s.is === "missing")) return yield* refuse("missing-source", "It says it was written from a record that does not exist, so it cannot be approved. Turn it down, and it can be written again.");
  });

  const ask = Effect.fn("approvals.ask")(function* (who: Asker, draft: string, asked: Asked) {
    if (!who.signedIn) return yield* NOT_A_PERSON;
    const { view, me } = yield* find(who, draft);
    yield* stands(view, asked.answer, asked.seen);
    const keys = yield* sql<Passkey>`select id, "credentialID", "publicKey", counter from sign_in.passkey where "userId" = ${who.person}`;
    const now = nowMs(), statement: Statement = { v: 1, question: crypto.randomUUID(), business: me.business, draft, person: who.person, answer: asked.answer, why: asked.why?.trim() || null, seen: asked.seen, asked: new Date(now).toISOString() };
    yield* records.as(me, sql`delete from approval where person = ${who.person} and signed_at is null and until < clock_timestamp()`.pipe(Effect.andThen(
      sql`insert into approval (question, business, draft, person, answer, statement, until) values (${statement.question}::uuid, ${me.business}, ${draft}::uuid, ${who.person}, ${statement.answer}, ${JSON.stringify(statement)}::text::jsonb, clock_timestamp() + make_interval(mins => ${QUESTION_MINUTES}))`)));
    return { question: statement.question, publicKey: { challenge: challengeOf(statement), rpId: site.domain, timeout: QUESTION_MINUTES * 60_000, userVerification: "required" as const, allowCredentials: keys.map((k) => ({ type: "public-key" as const, id: k.credentialID })) } };
  });

  const answer = Effect.fn("approvals.answer")(function* (who: Asker, draft: string, { question, credential }: Answered) {
    if (!who.signedIn) return yield* NOT_A_PERSON;
    const { me } = yield* find(who, draft);
    const row = (yield* records.as(me, sql<{ statement: unknown }>`select statement from approval where question = ${question}::uuid and draft = ${draft}::uuid and signed_at is null and until > clock_timestamp()`))[0];
    if (!row) return yield* ENDED;
    const statement = yield* Schema.decodeUnknownEffect(Statement)(row.statement).pipe(Effect.orDie);
    const key = (yield* sql<Passkey>`select id, "credentialID", "publicKey", counter from sign_in.passkey where "credentialID" = ${credential.id} and "userId" = ${who.person}`)[0];
    if (!key) return yield* refuse("not-your-passkey", "That is not one of your passkeys.");
    const checked = yield* Effect.tryPromise({
      try: () => verifyAuthenticationResponse({
        response: credential satisfies AuthenticationResponseJSON, expectedChallenge: challengeOf(statement), expectedOrigin: site.origin, expectedRPID: site.domain, requireUserVerification: true,
        credential: { id: key.credentialID, publicKey: new Uint8Array(Buffer.from(key.publicKey, "base64")), counter: key.counter },
      }),
      catch: () => refuse("not-signed", "Your passkey did not answer this question, so nothing was done."),
    });
    if (!checked.verified) return yield* refuse("not-signed", "Your passkey did not answer this question, so nothing was done.");
    return yield* records.as(me, Effect.gen(function* () {
      const kept = yield* sql`update approval set passkey = ${key.credentialID}, public_key = ${key.publicKey}, assertion = ${JSON.stringify(credential.response)}::text::jsonb, signed_at = clock_timestamp()
        where question = ${question}::uuid and signed_at is null and until > clock_timestamp() returning question`;
      if (!kept.length) return yield* ENDED;
      yield* stands((yield* find(who, draft)).view, statement.answer, statement.seen);
      yield* sql`update sign_in.passkey set counter = ${checked.authenticationInfo.newCounter} where id = ${key.id}`;
      yield* records.decide(me, draft, statement.answer === "yes", statement.why ?? undefined);
      return (yield* find(who, draft)).view;
    }));
  });

  return {
    byKey: (key) => records.connect(key).pipe(Effect.map((s) => ({ person: s.person, businesses: [s.business], signedIn: false }))),
    byPasskey: (person) => records.as(themselves("", person), sql<{ business: string }>`select my_businesses() as business order by 1`).pipe(Effect.map((rows) => ({ person, businesses: rows.map((r) => r.business), signedIn: true }))),
    waiting, look: (who, draft) => find(who, draft).pipe(Effect.map((f) => f.view)), ask, answer,
  };
}));
