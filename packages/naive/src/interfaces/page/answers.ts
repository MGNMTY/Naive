// A person reads the questions that wait for them on Naive's page, and answers one with a touch of their passkey.
//
//   open -> asked (a button is pressed) -> signed by the passkey -> handed to the run -> taken, or not taken and why
//
// What they see and what is written goes through their own key (`sign_in.keys` in ./page.sql), so the tables hold every right.
// The passkey signs the exact answer (./statement.ts). A browser that is signed in, held by an assistant, still answers nothing.
// An answer is handed over by itself: the run it wakes may work for long, and closing the page does not stop it.
import { randomUUID } from "node:crypto";
import { type AuthenticationResponseJSON, verifyAuthenticationResponse } from "@simplewebauthn/server";
import { Context, Effect, Fiber, Layer, Option, Redacted, Schema } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import type { SqlError } from "effect/sql/SqlError";
import { isNaiveError, type NaiveError, Refused } from "../../core/effect/errors.ts";
import type { VentureServices } from "../../core/effect/runtime.ts";
import { openQuestions, type OpenQuestion } from "../../engine/program/questions.ts";
import { nowMs } from "../../platform/clock.ts";
import { handOver, type Outcome, saidOf, subjectsOf } from "../cli/process.ts";
import { signedInWith } from "../signed-in.ts";
import { Came, challengeOf, type Look, type Pressed, type Site, Statement, type Told, type Touched, type ToTouch, TOUCH_MINUTES, type Waiting } from "./statement.ts";
import { aboutOf, seenOf, shownOf, textOf } from "./view.ts";

/** Whose browser it is, and the token of its sign-in. */
export type Who = { readonly person: string; readonly token: string };
type Failure = NaiveError | SqlError;
export type AnswersShape = {
  readonly look: (_who: Who, _code: string | null) => Effect.Effect<Look, Failure>;
  readonly ask: (_who: Who, _code: string, _pressed: Pressed) => Effect.Effect<ToTouch, Failure>;
  readonly answer: (_who: Who, _code: string, _touched: Touched) => Effect.Effect<{ readonly id: string; readonly told: Told }, Failure>;
  /** What became of an answer this person gave. */
  readonly came: (_who: Who, _id: string) => Effect.Effect<Told, Failure>;
};
export const Answers = Context.Service<"naive/PageAnswers", AnswersShape>("naive/PageAnswers");

const refuse = (rule: string, message: string) => new Refused({ rule, message });
const NOTHING = refuse("nothing", "Nothing waits for you at this address.");
const CHANGED = "This question changed while you were reading it, so your answer was not used. Read it again before you answer.";
const NOT_SIGNED = refuse("not-signed", "Your passkey did not sign this answer, so nothing was done.");
/** How long the page waits for the run before it says that Naive is working on it. */
const PATIENCE = "15 seconds";
/** How long a question that is still open after it was answered counts as being worked on, when this server does not hold the work. */
const LOST_AFTER_MINUTES = 3;

type Key = { readonly business: string; readonly called: string; readonly person: string; readonly key: string; readonly writes: readonly string[]; readonly approves: readonly string[] };
type Found = { readonly q: OpenQuestion; readonly key: Key; readonly subject: Readonly<Record<string, unknown>> | undefined };
type Kept = { readonly statement: string; readonly came: unknown; readonly minutes: number };

/** Whether this person may answer it. The run is hidden from whoever may not read it, and the tables refuse what is not theirs. */
const mine = (k: Key, q: OpenQuestion): boolean => { const a = q.asks; return a.kind === "retry" || q.lacks?.tool === true || [...k.writes, ...k.approves].some((t) => t === "*" || t === a.type); };
const waitingOf = ({ q, key, subject }: Found): Waiting => ({ code: q.code, business: key.called, process: q.program.title, about: aboutOf(q, subject), asks: textOf(q) });
/** What a run did with an answer, in words. */
const cameOf = (o: Outcome, answer: Statement["answer"], q: OpenQuestion): Came => {
  const { title } = q.program;
  if (o.is === "changed") return { is: "not-taken", says: CHANGED };
  if (o.is === "sent-back") return { is: "not-taken", says: `Your ${answer} was not taken: ${o.back}. You are asked again.` };
  if (o.is === "refused") return { is: "not-taken", says: o.ran.kind === "under-way" ? "Naive was busy with this work for too long to take your answer. The question still waits, so answer it again in a few minutes." : "Your answer was not taken, and the question still waits." };
  if (q.lacks && answer === "no") return { is: "taken", says: "Naive noted that you do not have it yet. The question stays open, and you can answer it here once you do." };
  const said = answer === "retry" ? `Naive tried again.` : answer === "end" ? "" : `Your ${answer} is recorded.`, t = o.ran.kind === "ran" ? o.ran.trace : null;
  const then = t?.outcome === "ended" ? `"${title}" is stopped.` : t?.outcome === "done" ? `"${title}" is finished.` : t?.waitsOn ? `"${title}" goes on when what it still needs is there.` : `"${title}" did what it can do for now.`;
  return { is: "taken", says: `${said} ${then}`.trim() };
};

export const AnswersLive = (site: Site): Layer.Layer<"naive/PageAnswers", never, SqlClient.SqlClient | VentureServices> => Layer.effect(Answers, Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient, services = yield* Effect.context<VentureServices>(), scope = yield* Effect.scope;
  const under = new Map<string, Fiber.Fiber<Came>>();
  const as = <A>(k: Key, work: (_dir: string) => Effect.Effect<A, NaiveError, VentureServices>) => signedInWith(Redacted.make(k.key), work).pipe(Effect.provideContext(services));
  const keys = (who: Who, stays: string) => sql<Key>`select * from sign_in.keys(${who.token}, ${stays}::interval)`;

  /** Everything that waits for this person, in all their businesses. */
  const waiting = Effect.fnUntraced(function* (held: readonly Key[]) {
    return (yield* Effect.forEach(held, (key) => as(key, (dir) => Effect.gen(function* () {
      const out: Found[] = [];
      for (const q of yield* openQuestions(dir)) if (mine(key, q)) out.push({ q, key, subject: q.program.subject && q.subject !== null ? (yield* subjectsOf(dir, q.program.subject.place)).get(q.subject) : undefined });
      return out;
    })), { concurrency: 4 })).flat();
  });
  const shown = (f: Found) => { const question = shownOf(f.q, f.key.called, f.subject); return { question, seen: seenOf(question) }; };
  /** The question a button was pressed on, if it stands as this person saw it and the answer can be one. */
  const stands = Effect.fnUntraced(function* (held: readonly Key[], code: string, { answer, changes, why, seen }: Pressed) {
    const f = (yield* waiting(held)).find((x) => x.q.code === code);
    if (!f) return yield* refuse("changed", "This question was answered or changed since you opened it, so your answer was not used.");
    const { question, seen: now } = shown(f);
    if (now !== seen) return yield* refuse("changed", CHANGED);
    if (!question.buttons.some((b) => b.answer === answer)) return yield* refuse("no-such-answer", "This question does not take that answer.");
    const empty = question.fields.filter((x) => x.needed && !changes.some(([at, t]) => at === x.at && t.trim()));
    if (answer === "yes" && empty.length) return yield* refuse("incomplete", `Fill in ${empty.map((x) => x.label).join(" and ")} first.`);
    if (answer === "no" && question.why === "must" && !why?.trim()) return yield* refuse("incomplete", "Say why first, because it is written again from what you say.");
    const got = saidOf(f.q, answer, changes, answer === "no" && question.why !== "none" ? why ?? "" : undefined);
    return "why" in got ? yield* refuse("incomplete", `That cannot be taken: ${got.why}.`) : { ...f, said: got.said };
  });

  /** Hands a signed answer to its run, and keeps what came of it. */
  const hand = Effect.fn("page.hand")(function* (who: Who, s: Statement) {
    // The run goes on as this person, and it may work for hours before it asks again.
    const held = (yield* keys(who, "12 hours")).filter((k) => k.business === s.business), f = yield* stands(held, s.code, s);
    const once = as(f.key, (dir) => handOver(dir, f.q, f.said, who.person));
    let o = yield* once;
    for (let n = 0; n < 30 && o.is === "refused" && o.ran.kind === "under-way"; n++) { yield* Effect.sleep("2 seconds"); o = yield* once; }
    return cameOf(o, s.answer, f.q);
  }, (work, who, s) => work.pipe(Effect.catch((e) => Effect.gen(function* () {
    yield* Effect.logError("a run stopped on an answer from the page", e);
    const says = isNaiveError(e) && (e._tag === "Refused" || e._tag === "CannotRun") ? e.message.replace(/\.?$/, ".") : "Something in Naive broke.";
    // The run may stop on a later step, once the answer is already kept. Then the question no longer stands.
    const open = yield* keys(who, "5 minutes").pipe(Effect.flatMap(waiting), Effect.map((all) => all.some((x) => x.q.code === s.code)), Effect.orElseSucceed(() => true));
    return open || (e._tag === "Refused" && e.rule === "changed") ? { is: "not-taken" as const, says } : { is: "taken" as const, says: `Your answer is recorded. Then the work stopped on a later step: ${says}` };
  }))));

  const told = Effect.fnUntraced(function* (who: Who, id: string, code: string, kept: Kept) {
    const came = kept.came === null ? null : yield* Schema.decodeUnknownEffect(Came)(kept.came).pipe(Effect.orDie);
    if (came || under.has(id) || kept.minutes < LOST_AFTER_MINUTES) return came ?? { is: "working" as const };
    const open = (yield* waiting(yield* keys(who, "5 minutes"))).some((f) => f.q.code === code);
    return open ? { is: "not-taken" as const, says: "Naive stopped before it could take your answer. The question still waits, so answer it again." } : { is: "taken" as const, says: "Your answer is recorded." };
  });
  const minutes = sql.literal("(extract(epoch from clock_timestamp() - signed_at) / 60)::float8 as minutes");

  const look: AnswersShape["look"] = Effect.fn("page.look")(function* (who, code) {
    const all = yield* waiting(yield* keys(who, "5 minutes")), here = all.find((f) => f.q.code === code);
    const more = all.filter((f) => f !== here && !f.q.freed && !f.q.lacks?.told && !f.q.lacks?.later).map(waitingOf);
    const last = code === null ? undefined : (yield* sql<Kept & { id: string }>`select id::text as id, statement, came, ${minutes} from sign_in.answer where person = ${who.person} and code = ${code} and signed_at is not null order by signed_at desc limit 1`)[0];
    if (here && !(last && under.has(last.id))) return { is: "open", ...shown(here), more };
    return last ? { is: "answered", id: last.id, told: yield* told(who, last.id, code!, last), more } : { is: "nothing", more };
  });
  const ask: AnswersShape["ask"] = Effect.fn("page.ask")(function* (who, code, pressed) {
    const f = yield* stands(yield* keys(who, "5 minutes"), code, pressed), id = randomUUID();
    const statement = JSON.stringify({ v: 1, id, business: f.key.business, code, person: who.person, ...pressed, at: new Date(nowMs()).toISOString() } satisfies Statement);
    yield* sql`insert into sign_in.answer (id, business, person, code, statement, until) values (${id}::uuid, ${f.key.business}, ${who.person}, ${code}, ${statement}, clock_timestamp() + make_interval(mins => ${TOUCH_MINUTES}))`;
    const passkeys = yield* sql<{ id: string }>`select "credentialID" as id from sign_in.passkey where "userId" = ${who.person}`;
    return { id, publicKey: { challenge: challengeOf(statement), rpId: site.domain, timeout: TOUCH_MINUTES * 60_000, userVerification: "required", allowCredentials: passkeys.map((k) => ({ type: "public-key" as const, id: k.id })) } };
  });
  const answer: AnswersShape["answer"] = Effect.fn("page.answer")(function* (who, code, { id, credential }) {
    const [row] = yield* sql<{ statement: string }>`select statement from sign_in.answer where id = ${id}::uuid and person = ${who.person} and code = ${code} and signed_at is null and until > clock_timestamp()`;
    if (!row) return yield* refuse("ended", "That took too long, or was answered already, so nothing was done. Look at the question again.");
    const [key] = yield* sql<{ id: string; publicKey: string; counter: number }>`select id, "publicKey", counter from sign_in.passkey where "credentialID" = ${credential.id} and "userId" = ${who.person}`;
    if (!key) return yield* NOT_SIGNED;
    const checked = yield* Effect.tryPromise({
      try: () => verifyAuthenticationResponse({
        response: credential satisfies AuthenticationResponseJSON, expectedChallenge: challengeOf(row.statement), expectedOrigin: site.origin, expectedRPID: site.domain, requireUserVerification: true,
        credential: { id: credential.id, publicKey: new Uint8Array(Buffer.from(key.publicKey, "base64")), counter: key.counter },
      }),
      catch: () => NOT_SIGNED,
    });
    if (!checked.verified) return yield* NOT_SIGNED;
    const statement = yield* Schema.decodeUnknownEffect(Schema.fromJsonString(Statement))(row.statement).pipe(Effect.orDie);
    // Signed once: of two copies of one touch, the second finds nothing to sign.
    const signed = yield* sql.withTransaction(sql`update sign_in.passkey set counter = ${checked.authenticationInfo.newCounter} where id = ${key.id}`.pipe(Effect.andThen(
      sql`update sign_in.answer set passkey = ${credential.id}, public_key = ${key.publicKey}, assertion = ${JSON.stringify(credential.response)}::text::jsonb, signed_at = clock_timestamp() where id = ${id}::uuid and signed_at is null returning id`)));
    if (!signed.length) return yield* refuse("ended", "This was answered already.");
    const work = yield* hand(who, statement).pipe(
      Effect.tap((came) => sql`update sign_in.answer set came = ${JSON.stringify(came)}::text::jsonb where id = ${id}::uuid and came is null`.pipe(Effect.catch((e) => Effect.logError("what came of an answer was not kept", e)))),
      Effect.ensuring(Effect.sync(() => { under.delete(id); })), Effect.forkIn(scope));
    if (work.pollUnsafe() === undefined) under.set(id, work);
    const came = yield* Fiber.join(work).pipe(Effect.timeoutOption(PATIENCE));
    return { id, told: Option.getOrElse(came, () => ({ is: "working" as const })) };
  });
  const came: AnswersShape["came"] = Effect.fn("page.came")(function* (who, id) {
    const [row] = yield* sql<Kept & { code: string }>`select code, statement, came, ${minutes} from sign_in.answer where id = ${id}::uuid and person = ${who.person} and signed_at is not null`;
    return row ? yield* told(who, id, row.code, row) : yield* NOTHING;
  });
  return { look, ask, answer, came };
}));
