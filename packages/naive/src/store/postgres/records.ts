// A business's records on Postgres: read them, change them, and decide on the changes that wait for a person.
// Every call runs as one person, through their own connection or their AI's, in one transaction. Who may do what is
// decided by the tables (./tables.sql), so a mistake here cannot show or change what a person has no right to.

import { createHash } from "node:crypto";
import { Context, Effect, Layer } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import type { SqlError } from "effect/sql/SqlError";
import { Refused, SchemaInvalid } from "../../core/effect/errors.ts";
import { readDataModel } from "../../records/index.ts";
import { type Json, registryOf, Validator } from "../../records/validate.ts";

export type Value = Readonly<Record<string, unknown>>;
/** Who is asking: a person in a business, and the AI speaking for them, if one is. */
export type Session = { readonly business: string; readonly person: string; readonly via: string | null };
/** One exact version of a record. */
export type Read = { readonly type: string; readonly id: string; readonly n: number };
/** Why a record may no longer hold: something beneath it changed after it was read. `type` is null when this person may not see it. */
export type Shaken = { readonly type: string | null; readonly id: string | null; readonly was: number; readonly now: number; readonly steps: number };
export type Kept = Read & { readonly value: Value; readonly person: string; readonly via: string | null; readonly approved: boolean; readonly alone: boolean; readonly at: string; readonly shaken: readonly Shaken[] };
export type Draft = { readonly draft: string; readonly type: string; readonly id: string; readonly base: number; readonly value: Value; readonly reads: readonly Read[]; readonly person: string; readonly via: string | null; /** The step of a process it was written for, if one. */ readonly task: string | null };
/** What became of a change: saved as a version, the same as what a person already approved, or waiting for a person as a draft. */
export type Change = { readonly saved: Read } | { readonly unchanged: Read } | { readonly waits: string; readonly type: string; readonly id: string };
type Failure = Refused | SchemaInvalid | SqlError;

export type RecordsShape = {
  readonly connect: (token: string) => Effect.Effect<Session, Failure>;
  /** Runs several calls as one: all of them happen, or none does. */
  readonly as: <A, E, R>(who: Session, work: Effect.Effect<A, E, R>) => Effect.Effect<A, E | SqlError, R>;
  readonly list: (who: Session, type: string) => Effect.Effect<readonly Kept[], Failure>;
  readonly history: (who: Session, type: string, id: string) => Effect.Effect<readonly Omit<Kept, "shaken">[], Failure>;
  /** Saves a change, or keeps it as a draft when a person has to approve it. `reads: "as before"` is for code that tidies a record without reading anything new. */
  readonly change: (who: Session, to: { readonly type: string; readonly id: string; readonly base: number; readonly value: Value; readonly reads: readonly Read[] | "as before"; readonly task?: string }) => Effect.Effect<Change, Failure>;
  readonly waiting: (who: Session) => Effect.Effect<readonly (Draft & { readonly yours: boolean })[], Failure>;
  readonly decide: (who: Session, draft: string, yes: boolean, why?: string) => Effect.Effect<Change | null, Failure>;
  readonly file: (who: Session, doc: { readonly title: string; readonly reader: string; readonly body: string; readonly reads: readonly Read[] }) => Effect.Effect<{ readonly document: string; readonly sha256: string }, Failure>;
};
export const Records = Context.Service<"naive/Records", RecordsShape>("naive/Records");

export const sha256 = (s: string): string => createHash("sha256").update(s).digest("hex");
const refuse = (rule: string, message: string) => new Refused({ rule, message });
const same = (a: unknown, b: unknown): boolean => canon(a) === canon(b);
/** A value written with its keys in order, so two equal values are the same text. */
export const canon = (v: unknown): string => Array.isArray(v) ? `[${v.map(canon).join(",")}]`
  : v && typeof v === "object" ? `{${Object.entries(v).filter(([, x]) => x !== undefined).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, x]) => `${JSON.stringify(k)}:${canon(x)}`).join(",")}}` : JSON.stringify(v ?? null);

export const RecordsLive = Layer.effect(Records, Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  const reg = registryOf(), validator = new Validator(reg);
  const schemas = new Map(readDataModel().records.flatMap((r) => r.schema ? [[r.id, r.schema.replace(/^.*\//, "")] as const] : []));
  const json = (v: unknown) => sql`${JSON.stringify(v)}::text::jsonb`;

  const as: RecordsShape["as"] = (who, work) => sql.withTransaction(
    sql`select set_config('naive.business', ${who.business}, true), set_config('naive.person', ${who.person}, true), set_config('naive.via', ${who.via ?? ""}, true)`.pipe(Effect.andThen(work)),
  );
  const valid = (type: string, value: Value) => Effect.gen(function* () {
    const file = schemas.get(type), schema = file ? reg.get(file) : undefined;
    if (!file || schema === undefined) return yield* refuse("unknown-type", `Naive has no record type ${type}`);
    const wrong = validator.validate(value as Json, schema, file);
    if (wrong.length) return yield* new SchemaInvalid({ schema: file, errors: wrong.map((w) => `${w.path || "(record)"}: ${w.message}`) });
  });
  const shakenOf = (type: string, id: string) => sql<{ type: string | null; id: string | null; was: number; is_now: number; steps: number }>`select * from shaken(${type}, ${id})`.pipe(
    Effect.map((rows) => rows.map((r): Shaken => ({ type: r.type, id: r.id, was: r.was, now: r.is_now, steps: r.steps }))));
  const columns = sql`type, id, n, value, person, via, approved, alone, at::text as at`;

  const list: RecordsShape["list"] = (who, type) => as(who, Effect.gen(function* () {
    if (!(yield* sql<{ ok: boolean }>`select i_can('read', ${type}) as ok`)[0]?.ok) return yield* refuse("no-right", `${who.person} may not read ${type} records`);
    const rows = yield* sql<Omit<Kept, "shaken">>`select distinct on (id) ${columns} from version where type = ${type} order by id, n desc`;
    return yield* Effect.forEach(rows, (r) => shakenOf(r.type, r.id).pipe(Effect.map((shaken) => ({ ...r, shaken }))));
  }));
  const history: RecordsShape["history"] = (who, type, id) => as(who, sql<Omit<Kept, "shaken">>`select ${columns} from version where type = ${type} and id = ${id} order by n`);

  const save = (who: Session, type: string, id: string, n: number, value: Value, reads: readonly Read[], o: { approved: boolean; alone: boolean; draft: string | null }) => Effect.gen(function* () {
    yield* sql`insert into version (business, type, id, n, value, person, via, approved, alone, draft) values (${who.business}, ${type}, ${id}, ${n}, ${json(value)}, ${who.person}, ${who.via}, ${o.approved}, ${o.alone}, ${o.draft}::uuid)`;
    yield* Effect.forEach(reads.filter((r) => r.type !== type || r.id !== id), (r) => sql`insert into rests_on values (${who.business}, ${type}, ${id}, ${n}, ${r.type}, ${r.id}, ${r.n})`, { discard: true });
    return { saved: { type, id, n } } as const;
  });

  const change: RecordsShape["change"] = (who, to) => as(who, Effect.gen(function* () {
    yield* valid(to.type, to.value);
    yield* sql`select hold_my_place()`;
    const now = (yield* sql<{ n: number; write: boolean; approve: boolean; waits: boolean; other: boolean }>`select newest(${to.type}, ${to.id}) as n, i_can('write', ${to.type}) as write, i_can('approve', ${to.type}) as approve, needs_approval(${to.type}, ${to.id}) as waits, someone_else_approves(${to.type}) as other`)[0]!;
    if (!now.write) return yield* refuse("no-right", `${who.person} may not write ${to.type} records`);
    if (now.n !== to.base) return yield* refuse("moved", `${to.type} ${to.id} is at version ${now.n}, and this change was written from version ${to.base}. Read it again.`);
    const reads = to.reads === "as before" ? yield* sql<Read>`select on_type as type, on_id as id, on_n as n from rests_on where type = ${to.type} and id = ${to.id} and n = ${now.n}` : to.reads;
    if (!now.waits) return yield* save(who, to.type, to.id, now.n + 1, to.value, reads, { approved: false, alone: false, draft: null });
    if (who.via === null && now.approve && !now.other) return yield* save(who, to.type, to.id, now.n + 1, to.value, reads, { approved: true, alone: true, draft: null });
    // Nobody is asked to approve again what they already approved, word for word. It stays marked if what it rests on moved.
    if (who.via !== null) {
      const had = (yield* sql<{ value: Value; approved: boolean }>`select value, approved from version where type = ${to.type} and id = ${to.id} and n = ${now.n}`)[0];
      if (had?.approved && same(had.value, to.value)) return { unchanged: { type: to.type, id: to.id, n: now.n } };
    }
    const open = yield* sql<{ draft: string; value: Value }>`select draft::text as draft, value from draft where type = ${to.type} and id = ${to.id} and verdict is null`;
    if (open[0]) return same(open[0].value, to.value) ? { waits: open[0].draft, type: to.type, id: to.id } : yield* refuse("draft-open", `a draft of ${to.type} ${to.id} already waits for a person: ${open[0].draft}`);
    const made = yield* sql<{ draft: string }>`insert into draft (business, type, id, task, base, value, reads, person, via) values (${who.business}, ${to.type}, ${to.id}, ${to.task ?? null}, ${to.base}, ${json(to.value)}, ${json(reads)}, ${who.person}, ${who.via}) returning draft::text as draft`;
    return { waits: made[0]!.draft, type: to.type, id: to.id };
  }));

  const waiting: RecordsShape["waiting"] = (who) => as(who, sql<Draft & { yours: boolean }>`
    select draft::text as draft, type, id, base, value, reads, person, via, task, (${who.via === null} and i_can('approve', type) and (via is not null or person <> me() or not someone_else_approves(type))) as yours
    from draft where verdict is null order by at`);

  const decide: RecordsShape["decide"] = (who, draft, yes, why) => as(who, Effect.gen(function* () {
    if (who.via !== null) return yield* refuse("person-only", `only a person decides, and this connection is ${who.via}'s`);
    yield* sql`select hold_my_place()`;
    const d = (yield* sql<Draft & { verdict: string | null; may: boolean; own: boolean; other: boolean; now: number }>`select draft::text as draft, type, id, base, value, reads, person, via, task, verdict, i_can('approve', type) as may, (via is null and person = me()) as own, someone_else_approves(type) as other, newest(type, id) as now from draft where draft = ${draft}::uuid`)[0];
    if (!d) return yield* refuse("no-draft", `no draft ${draft} that ${who.person} may see`);
    if (d.verdict) return yield* refuse("decided", `draft ${draft} was already answered ${d.verdict}`);
    if (!d.may) return yield* refuse("no-right", `${who.person} may not approve ${d.type} records`);
    if (d.own && d.other) return yield* refuse("own-work", `${who.person} wrote this, and somebody else may approve it, so they must`);
    if (yes && d.now !== d.base) return yield* refuse("moved", `${d.type} ${d.id} changed after this draft was written`);
    const got = yield* sql`update draft set verdict = ${yes ? "yes" : "no"}, decided_by = ${who.person}, decided_at = clock_timestamp(), why = ${why ?? null} where draft = ${draft}::uuid and verdict is null returning draft`;
    if (!got.length) return yield* refuse("decided", `draft ${draft} was answered a moment ago`);
    if (!yes) return null;
    return yield* save(who, d.type, d.id, d.base + 1, d.value, d.reads, { approved: true, alone: d.own, draft });
  }));

  const file: RecordsShape["file"] = (who, doc) => as(who, Effect.gen(function* () {
    const hash = sha256(doc.body);
    for (const r of doc.reads) if (!(yield* sql`select 1 from version where type = ${r.type} and id = ${r.id} and n = ${r.n}`).length) return yield* refuse("not-read", `no version ${r.n} of ${r.type} ${r.id} that ${who.person} may see`);
    const made = yield* sql<{ document: string }>`insert into document (business, title, reader, body, sha256, reads, person, via) values (${who.business}, ${doc.title}, ${doc.reader}, ${doc.body}, ${hash}, ${json(doc.reads)}, ${who.person}, ${who.via}) returning document::text as document`;
    return { document: made[0]!.document, sha256: hash };
  }));
  const connect: RecordsShape["connect"] = (token) => sql<Session>`select * from connect(${sha256(token)})`.pipe(Effect.flatMap((rows) => rows[0] ? Effect.succeed(rows[0]) : Effect.fail(refuse("no-access", "this connection's key is not known"))));
  return { connect, as, list, history, change, waiting, decide, file };
}));
