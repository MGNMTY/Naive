// A business's records on Postgres: read them, change them, and decide on the changes that wait for a person.
// Every call runs as one person, through their own connection or their AI's, in one transaction. Who may do what is
// decided by the tables (./tables.sql), so a mistake here cannot show or change what a person has no right to.

import { createHash } from "node:crypto";
import { Context, Effect, Layer, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { SqlError } from "effect/sql/SqlError";
import { Refused, SchemaInvalid } from "../../core/effect/errors.ts";
import { readDataModel } from "../../records/index.ts";
import * as Statement from "effect/sql/Statement";
import { isDated, shapeOfRecords } from "./shape/all-tables.ts";
import type { Table } from "./shape/table-from-schema.ts";
import { asksForVenture, type Json, registryOf, Validator } from "../../records/validate.ts";

export type Value = Readonly<Record<string, unknown>>;
/** Who is asking: a person in a business, the AI or run speaking for them, if one is, and the key that proves it to the tables on every call. */
export type Session = { readonly business: string; readonly person: string; readonly via: string | null; readonly key: Redacted.Redacted };
/** One exact version of a record. */
export type Read = { readonly type: string; readonly id: string; readonly n: number };
/** Why a record may no longer hold: something beneath it changed after it was read. Only what this person may see is named. */
export type Shaken = { readonly type: string; readonly id: string; readonly was: number; readonly now: number; readonly steps: number };
export type Kept = Read & { readonly value: Value; readonly person: string; readonly via: string | null; readonly approved: boolean; readonly alone: boolean; /** Why a person made it live before what it waits for was there, and what was missing. */ readonly despite: { readonly why: string; readonly missing: readonly string[] } | null; readonly at: string; readonly shaken: readonly Shaken[] };
export type Draft = { readonly draft: string; readonly type: string; readonly id: string; readonly base: number; readonly value: Value; readonly reads: readonly Read[]; readonly person: string; readonly via: string | null; /** The step of a process it was written for, if one. */ readonly task: string | null;
  /** Goes up when a run writes in it while it waits. Whoever decides says which one they saw. */ readonly rev: number; /** The paths that runs filled in, or null when it was written whole. */ readonly paths: readonly string[] | null };
/** What became of a change: saved as a version, the same as what a person already approved, or waiting for a person as a draft. */
export type Change = { readonly saved: Read } | { readonly unchanged: Read } | { readonly waits: string; readonly type: string; readonly id: string; /** False when nobody has to approve it and it only waits for the drafts it was written from. */ readonly asks: boolean };
type Failure = Refused | SchemaInvalid | SqlError;
/** What a column of a record's own table can be matched against. */
export type Is = string | number | boolean | null;

export type RecordsShape = {
  readonly connect: (token: string) => Effect.Effect<Session, Failure>;
  /** The name of the business. */
  readonly called: (who: Session) => Effect.Effect<string, Failure>;
  /** Runs several calls as one: all of them happen, or none does. */
  readonly as: <A, E, R>(who: Session, work: Effect.Effect<A, E, R>) => Effect.Effect<A, E | Refused | SqlError, R>;
  /** The records of a type as they stand. One that was taken back is not among them. */
  readonly list: (who: Session, type: string) => Effect.Effect<readonly Kept[], Failure>;
  readonly history: (who: Session, type: string, id: string) => Effect.Effect<readonly Omit<Kept, "shaken">[], Failure>;
  /** The records of a type whose own columns all match, answered by that type's table rather than by reading every record. A field with no column of its own is refused by name, so no question is answered by searching through JSON. */
  readonly only: (who: Session, type: string, match: Readonly<Record<string, Is>>) => Effect.Effect<readonly Kept[], Failure>;
  /** How many records of a type stand under each value of one of its columns, counted in the database. */
  readonly tally: (who: Session, type: string, by: string, match?: Readonly<Record<string, Is>>) => Effect.Effect<readonly { readonly is: Is; readonly n: number }[], Failure>;
  /** Saves a change, or keeps it as a draft when a person has to approve it. `reads: "as before"` is for code that tidies a record without reading anything new. */
  readonly change: (who: Session, to: { readonly type: string; readonly id: string; readonly base: number; readonly value: Value; readonly reads: readonly Read[] | "as before"; readonly task?: string; /** Set by a rerun: a record a person wrote or approved stays in force, and this waits. */ readonly beside?: true; /** Drafts it was written from, so it waits for them. */ readonly builtOn?: readonly Omit<Read, "n">[]; /** Why a person makes it live before what it waits for is there. It is kept with the version. */ readonly despite?: string }) => Effect.Effect<Change, Failure>;
  readonly waiting: (who: Session) => Effect.Effect<readonly (Draft & { readonly yours: boolean })[], Failure>;
  /** A person's answer to a draft. `words` is the record as they approve it, when they filled something in. `saw` is the draft's `rev` they looked at: the answer is refused when a run wrote in it since, and when several wrote in it and `saw` is not said. `shown` is what else the person was shown with the question. */
  readonly decide: (who: Session, draft: string, yes: boolean, why?: string, words?: Value, saw?: number, task?: string, despite?: string, shown?: readonly Read[]) => Effect.Effect<Change | null, Failure>;
  /** Takes back a draft an AI wrote. */
  readonly withdraw: (who: Session, draft: string, why: string) => Effect.Effect<void, Failure>;
  readonly file: (who: Session, doc: { readonly title: string; readonly reader: string; readonly body: string; readonly reads: readonly Read[] }) => Effect.Effect<{ readonly document: string; readonly sha256: string }, Failure>;
};
export const Records = Context.Service<"naive/BusinessRecords", RecordsShape>("naive/BusinessRecords");

export const sha256 = (s: string): string => createHash("sha256").update(s).digest("hex");
const refuse = (rule: string, message: string) => new Refused({ rule, message });
/** A refusal the tables raised (`refuse` in ./tables.sql), as one of ours. Any other failure stays what it was. */
export const asRefused = <E>(e: E): E | Refused => {
  const c = (e instanceof SqlError ? e.reason.cause : null) as { readonly code?: string; readonly detail?: string; readonly message?: string } | null;
  return c?.code === "NAIVE" ? refuse(c.detail ?? "refused", c.message ?? "refused") : e;
};
/** A value written with its keys in order, so two equal values are the same text. */
export const canon = (v: unknown): string => Array.isArray(v) ? `[${v.map(canon).join(",")}]`
  : v && typeof v === "object" ? `{${Object.entries(v).filter(([, x]) => x !== undefined).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, x]) => `${JSON.stringify(k)}:${canon(x)}`).join(",")}}` : JSON.stringify(v ?? null);

export const RecordsLive = Layer.effect(Records, Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  // The serving connection is never the tables' owner. An owner may turn a policy off or alter the tables, and no
  // policy inside Postgres can stop it, so what keeps the records safe is which role serves requests. This refuses to
  // start on the wrong one rather than serve quietly past every rule.
  const mine = yield* sql<{ readonly owner: string; readonly me: string }>`
    select tableowner as owner, current_user as me from pg_tables where tablename = 'version'`;
  const row = mine[0];
  if (row && row.owner === row.me) {
    return yield* new Refused({ rule: "serving-as-the-owner", message: `this connection is ${row.me}, which owns the tables, so every policy on them would be skipped`, hint: "Serve with the app's own role (naive_app). The owner's password belongs to the migration path alone." });
  }
  const reg = registryOf(), validator = new Validator(reg);
  const schemas = new Map(readDataModel().records.flatMap((r) => r.schema ? [[r.id, r.schema.replace(/^.*\//, "")] as const] : []));
  const json = (v: unknown) => sql`${JSON.stringify(v)}::text::jsonb`;
  /** A record's value, its fields in the order it was written. */
  const written = (v: Value) => sql`${JSON.stringify(v)}::text::json`;

  const signIn = (key: Redacted.Redacted, via: string | null = null): Effect.Effect<Session, Refused | SqlError> => sql<Omit<Session, "key">>`select * from sign_in(${Redacted.value(key)}, ${via})`.pipe(
    Effect.flatMap((rows) => rows[0] ? Effect.succeed({ ...rows[0], key }) : Effect.fail(refuse("no-access", "this connection's key is not known"))));
  const as: RecordsShape["as"] = (who, work) => sql.withTransaction(signIn(who.key, who.via).pipe(Effect.andThen(work))).pipe(Effect.mapError(asRefused));
  /** The value as it is kept, with the business named where its type asks for it, or why it cannot be. */
  const valid = Effect.fnUntraced(function* (business: string, type: string, asked: Value, id?: string) {
    // As JSON holds it, so a field set to undefined is left out here as it is in a file.
    const given = JSON.parse(JSON.stringify(asked)) as Value;
    const file = schemas.get(type), schema = file ? reg.get(file) : undefined;
    if (!file || schema === undefined) return yield* refuse("unknown-type", `Naive has no record type ${type}`);
    const value: Value = given["venture"] === undefined && asksForVenture(schema) ? { venture: business, ...given } : given;
    // A business keeps one record of itself, under its own id. Any other record names it, or names nobody.
    const other = (type === "venture" ? [id, value["id"]] : [value["venture"]]).find((named) => typeof named === "string" && named !== business);
    if (other !== undefined) return yield* refuse("another-business", `the record names the business ${other}, but it is being written to ${business}`);
    const wrong = validator.validate(value as Json, schema, file);
    if (wrong.length) return yield* new SchemaInvalid({ schema: file, errors: wrong.map((w) => `${w.path || "(record)"}: ${w.message}`) });
    return value;
  });
  const shakenOf = (type: string, id: string) => sql<{ type: string; id: string; was: number; is_now: number; steps: number }>`select * from shaken(${type}, ${id})`.pipe(
    Effect.map((rows) => rows.map((r): Shaken => ({ type: r.type, id: r.id, was: r.was, now: r.is_now, steps: r.steps }))));
  const columns = sql`type, id, n, value, person, via, approved, alone, despite, at::text as at`;

  const list: RecordsShape["list"] = (who, type) => as(who, Effect.gen(function* () {
    if (!(yield* sql<{ ok: boolean }>`select i_can('read', ${type}) as ok`)[0]?.ok) return yield* refuse("no-right", `${who.person} may not read ${type} records`);
    const rows = yield* sql<Omit<Kept, "shaken">>`select * from (select distinct on (id) ${columns} from version where type = ${type} order by id, n desc) v where not gone(type, id, n)`;
    return yield* Effect.forEach(rows, (r) => shakenOf(r.type, r.id).pipe(Effect.map((shaken) => ({ ...r, shaken }))));
  }));
  const history: RecordsShape["history"] = (who, type, id) => as(who, sql<Omit<Kept, "shaken">>`select ${columns} from version where type = ${type} and id = ${id} order by n`);

  // Reading a question's answer out of the record's own table, rather than every record of the type and then filtering
  // in TypeScript. The table holds only the newest version of each record, so the answer is checked against `version`
  // for a record taken back before it is returned.
  const shapes = new Map(shapeOfRecords().tables.map((t) => [t.type, t] as const));
  const ownTable = (type: string) => {
    const t = shapes.get(type);
    return t ? Effect.succeed(t) : refuse("no-table", `${type} has no table of its own, so it can only be read whole`);
  };
  const columnOf = (t: Table, field: string) => {
    const c = t.columns.find((x) => x.field === field);
    return c ? Effect.succeed(c) : refuse("kept-whole", `${t.type} keeps ${field} whole inside rest, with no column of its own, so the database cannot be asked about it`);
  };
  const mayRead = Effect.fnUntraced(function* (who: Session, type: string) {
    if (!(yield* sql<{ ok: boolean }>`select i_can('read', ${type}) as ok`)[0]?.ok) return yield* refuse("no-right", `${who.person} may not read ${type} records`);
  });
  // A master record's table keeps a row per version, each holding its own period, so a question about the record now
  // asks for the period that covers today. Reading a record as it stood on an earlier date is not built.
  const nowOnly = (t: Table, of = "") => isDated(t.type) ? sql`${sql.literal(of + "during")} @> current_date` : sql`true`;
  const matching = Effect.fnUntraced(function* (t: Table, match: Readonly<Record<string, Is>>, of = "") {
    const parts: Statement.Fragment[] = [];
    for (const [field, is] of Object.entries(match)) {
      const c = yield* columnOf(t, field);
      parts.push(is === null ? sql`${sql.literal(of + c.name)} is null` : sql`${sql.literal(of + c.name)} = ${is}`);
    }
    return sql.and(parts.length ? parts : ["true"]);
  });

  const only: RecordsShape["only"] = (who, type, match) => as(who, Effect.gen(function* () {
    yield* mayRead(who, type);
    const t = yield* ownTable(type);
    // One statement, not two. Finding the ids first and reading them after would let a change in between
    // return a record that no longer matches the question.
    const where = sql.and([yield* matching(t, match, "t."), nowOnly(t, "t.")]);
    const rows = yield* sql<Omit<Kept, "shaken">>`select * from (
      select distinct on (v.id) v.type, v.id, v.n, v.value, v.person, v.via, v.approved, v.alone, v.at::text as at
      from version v join ${sql.literal(t.name)} t on t.business = v.business and t.id = v.id
      where v.type = ${type} and ${where} order by v.id, v.n desc) v where not gone(type, id, n)`;
    return yield* Effect.forEach(rows, (r) => shakenOf(r.type, r.id).pipe(Effect.map((shaken) => ({ ...r, shaken }))));
  }));

  const tally: RecordsShape["tally"] = (who, type, by, match = {}) => as(who, Effect.gen(function* () {
    yield* mayRead(who, type);
    const t = yield* ownTable(type);
    const c = yield* columnOf(t, by);
    const where = sql.and([yield* matching(t, match), nowOnly(t)]);
    const rows = yield* sql<{ is: Is; n: number }>`
      select ${sql.literal(c.name)} as is, count(*)::int as n from ${sql.literal(t.name)}
      where ${where} and not gone(${type}, id, n::int) group by 1 order by 2 desc, 1`;
    return rows.map((r) => ({ is: r.is, n: Number(r.n) }));
  }));

  const change: RecordsShape["change"] = (who, to) => as(who, valid(who.business, to.type, to.value, to.id).pipe(
    Effect.flatMap((value) => sql<{ did: Change }>`select change(${to.type}, ${to.id}, ${to.base}, ${written(value)}, ${to.reads === "as before" ? null : json(to.reads)}, ${to.task ?? null}, ${to.builtOn?.length ? json(to.builtOn) : null}, ${to.despite ?? null}, ${to.beside ?? false}) as did`),
    Effect.map((rows) => rows[0]!.did)));

  const waiting: RecordsShape["waiting"] = (who) => as(who, sql<Draft & { yours: boolean }>`
    select draft::text as draft, type, id, base, value, draft_reads(draft) as reads, person, via, task, rev, paths, mine_to_decide(type, person, via) as yours
    from draft where verdict is null order by at`);

  const decide: RecordsShape["decide"] = (who, draft, yes, why, words, saw, task, despite, shown) => as(who, Effect.gen(function* () {
    let kept = words;
    if (words) {
      const at = yield* sql<{ type: string }>`select type from draft where draft = ${draft}::uuid`;
      if (at[0]) kept = yield* valid(who.business, at[0].type, words);
    }
    return (yield* sql<{ did: Change | null }>`select decide(${draft}::uuid, ${yes}, ${why ?? null}, ${kept ? written(kept) : null}, ${saw ?? null}, ${task ?? null}, ${despite ?? null}, ${shown?.length ? json(shown) : null}) as did`)[0]!.did;
  }));
  const withdraw: RecordsShape["withdraw"] = (who, draft, why) => Effect.asVoid(as(who, sql`select withdraw(${draft}::uuid, ${why})`));

  const file: RecordsShape["file"] = (who, doc) => as(who, Effect.gen(function* () {
    const hash = sha256(doc.body);
    const made = yield* sql<{ document: string }>`insert into document (business, title, reader, body, sha256, reads, person, via) values (${who.business}, ${doc.title}, ${doc.reader}, ${doc.body}, ${hash}, ${json(doc.reads)}, ${who.person}, ${who.via}) returning document::text as document`;
    return { document: made[0]!.document, sha256: hash };
  }));
  const connect: RecordsShape["connect"] = (token) => sql.withTransaction(signIn(Redacted.make(token)));
  const called: RecordsShape["called"] = (who) => as(who, sql<{ name: string }>`select name from business where id = ${who.business}`.pipe(Effect.map((rows) => rows[0]?.name ?? who.business)));
  return { connect, called, as, list, history, only, tally, change, waiting, decide, withdraw, file };
}));
