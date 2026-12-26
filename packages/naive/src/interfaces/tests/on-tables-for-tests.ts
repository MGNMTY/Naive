// What the tests of a process on the record tables share (../../store/postgres/shape/README.md): one process, run on a
// real Postgres from a business that has written nothing down, with a test person who answers what it asks, and then every
// record it kept held against the row in that record type's own table.
//
// The business is Magnanimity on its first day. What the person says is theirs in name only: each test makes the words up
// and marks them TEST ONLY. A model's answers are saved ones, so they stand in for a model, and nothing else does: the
// process, the engine, the door, the rights and the tables are the real ones.
//
//   const left = await onTables(program, { says: { "strategy/problem": { fill: { ... } } }, answers: { vision: ["[...]"] } });
//   left.tables    { vision: 1, ... }    how many rows each record type's own table holds
//   left.differ    []                    each record whose row says something else than its newest version
//
// A process reads whole records out of `version`, and which of them a question of its own means is answered by the type's
// table (`asks` in ../../engine/program/program.ts, `read` in ../../engine/program/postgres-keeper.ts). `reads` gives what the process sees of a place, and
// `ask` proves that a question in SQL finds a record there under the person's own rights.
//
// It prints each table it filled, with the first rows, so a person can read the columns themselves.
//
// One run a process of the operating system, because the connections read the environment once.

import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { isDeepStrictEqual } from "node:util";
import { Effect, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { NodeFs } from "../../core/effect/fs.ts";
import { runPromise } from "../../core/effect/run.ts";
import { signedIn, signOut } from "../signed-in.ts";
import { gateOf, routes } from "../../records/routes/routes.ts";
import "../../router/router.ts";
import { makeJobTables } from "../../store/postgres/jobs.ts";
import { startPostgres } from "../../store/postgres/postgres-for-tests.ts";
import { shapeOfRecords } from "../../store/postgres/shape/all-tables.ts";
import type { Column, Table } from "../../store/postgres/shape/table-from-schema.ts";
import { found, makeRecordTables, makeTables } from "../../store/postgres/tables.ts";
import { Keeper } from "../../engine/program/keeper.ts";
import { askedOf, type Program, type Rec } from "../../engine/program/program.ts";
import { answerTo, openQuestions } from "../../engine/program/questions.ts";
import type { AskedRecord } from "../../engine/program/run.ts";
import { type SavedAnswers, startRun } from "../../engine/program/start.ts";

type Row = Readonly<Record<string, unknown>>;
/** What the person says to one question: yes with the fields they fill in, or no with why. */
export type Says = { readonly fill: Row } | { readonly no: string };
export type Walk = {
  /** What the person says, by the record's id in the question: the place of a record nobody wrote yet, else the record's own id. */
  readonly says: Readonly<Record<string, Says>>;
  /** Records that are there before the run starts, by record type, as somebody else left them. */
  readonly there?: Readonly<Record<string, readonly Row[]>>;
  /** The drafts the person approves while the run waits, by record type, with the fields they fill in as they do. Any other draft goes on waiting. */
  readonly approves?: Readonly<Record<string, Row>>;
  /** The model's saved answers, by prompt id. */
  readonly answers?: NonNullable<SavedAnswers["answers"]>;
  /** What it answers instead once the person approved something, for a prompt whose right answer depends on what is there by then. */
  readonly answersThen?: NonNullable<SavedAnswers["answers"]>;
};
export type Left = {
  /** How the run stands at the end, in the engine's own words. */
  readonly ended: string;
  /** What was asked, in order: a record by its id, or why an activity is not met. */
  readonly asked: readonly string[];
  /** The activities whose exit check held. */
  readonly met: readonly string[];
  /** How many rows each record type's own table holds. */
  readonly tables: Readonly<Record<string, number>>;
  readonly differ: readonly string[];
  /** Asks the database in SQL as the signed-in person, under their own rights. */
  readonly ask: (_sql: string) => Promise<readonly Row[]>;
  /** What the process reads of a place, by the question it asks there if it has one. */
  readonly reads: (_place: string) => Promise<readonly Rec[]>;
  /** Changes the database as its owner, which nothing in Naive can, to see what then follows from it. */
  readonly tamper: (_sql: string) => Promise<unknown>;
  readonly stop: () => Promise<unknown>;
};

const FOUNDER = "test-key-founder", BUSINESS = "magnanimity", PERSON = "test-person";

/** The record types whose every change waits for a person, by the rule the door itself reads while a business has set none of its own. */
const GATED = [...new Set(routes().filter((r) => gateOf(r)?.drafts).flatMap((r) => r.record ?? []))];

/** Whether a column holds what the record says. Postgres gives an instant its own spelling, so instants are held as moments. Pure. */
const sameIn = (c: Column, said: unknown, kept: unknown): boolean => {
  if (said === undefined || said === null) return kept === null;
  if (c.type === "timestamptz") return typeof kept === "string" && Date.parse(String(said)) === Date.parse(kept);
  return isDeepStrictEqual(said, kept);
};
/** The fields of a record that its row does not say the same, those with no place in the row included. Pure. */
const fieldsApart = (t: Table, value: Row, row: Row): readonly string[] => {
  const rest = (row["rest"] ?? {}) as Row, placed = new Set(["$schema", "id", ...t.columns.map((c) => c.field), ...t.inRest]);
  return [
    ...t.columns.filter((c) => !sameIn(c, value[c.field], row[c.name])).map((c) => c.field),
    ...t.inRest.filter((f) => !isDeepStrictEqual(value[f], rest[f])),
    ...Object.keys(value).filter((f) => !placed.has(f)).map((f) => `${f}, which has no column`),
  ];
};

/** The columns of a row that hold something, as a person reads them. Pure. */
const filledIn = (t: Table, row: Row): Row => Object.fromEntries(["id", ...t.columns.map((c) => c.name)].filter((c) => row[c] !== null && row[c] !== undefined).map((c) => [c, row[c]]));

/** Runs one process from an empty business to where the person has nothing more to say, and tells what it left. */
export const onTables = async (program: Program, walk: Walk): Promise<Left> => {
  const pg = await startPostgres(), db = await pg.database();
  await pg.sql(db, makeTables.pipe(Effect.andThen(makeRecordTables), Effect.andThen(found({
    business: { id: BUSINESS, name: "Magnanimity" }, rights: { founder: { "*": ["read", "write", "approve"] } }, gated: GATED,
    people: [{ id: PERSON, name: "Test Person", role: "founder", key: FOUNDER }],
  })), Effect.provide(NodeFs)));
  await Effect.runPromise(makeJobTables(Redacted.make(pg.url("owner", db))));
  Object.assign(process.env, { NAIVE_TEST_DIR: mkdtempSync(join(tmpdir(), "naive-on-tables-")), NAIVE_DATABASE_URL: pg.url("naive_app", db), NAIVE_JOBS_URL: pg.url("naive_jobs", db), NAIVE_KEY: FOUNDER });

  const inOne = <A extends object>(first: (_s: SqlClient.SqlClient) => Effect.Effect<unknown, unknown>, q: string): Promise<readonly A[]> =>
    pg.sql(db, Effect.flatMap(SqlClient.SqlClient, (s) => s.withTransaction(Effect.andThen(first(s), s.unsafe<A>(q)))));
  const ask: Left["ask"] = (q) => inOne<Row>((s) => Effect.andThen(s.unsafe("set local role naive_app"), s`select * from sign_in(${FOUNDER})`), q);
  const owner = <A extends object>(q: string) => inOne<A>((s) => s`select set_config('naive.engine', 'yes', true)`, q);

  for (const [type, all] of Object.entries(walk.there ?? {})) for (const v of all) await ask(`select change('${type}', '${String(v["id"])}', 0, $words$${JSON.stringify(v)}$words$::json, '[]'::jsonb, 'before the run')`);

  /** Approves every waiting draft the test names, through the database's own `decide`, and says how many that was. */
  const approve = async (): Promise<number> => {
    const waiting = await ask("select draft::text as draft, type, value from draft where verdict is null order by at");
    const named = waiting.filter((d) => walk.approves?.[String(d["type"])] !== undefined);
    for (const d of named) {
      const words = JSON.stringify({ ...(d["value"] as Row), ...walk.approves?.[String(d["type"])] });
      await ask(`select decide('${String(d["draft"])}', true, null, $words$${words}$words$::json)`);
    }
    return named.length;
  };
  const said = (record: AskedRecord, text: string, fill: readonly string[]) => {
    const says = walk.says[record.id];
    if (record.back !== undefined) throw new Error(`${record.id} was sent back: ${record.back}`);
    if (says === undefined) throw new Error(`the test has no answer for ${record.id}: ${text} It wants ${fill.join(", ") || "a yes or a no"}`);
    return "no" in says ? { answer: "reject" as const, why: says.no } : { answer: "confirm" as const, fill: says.fill };
  };

  let saved: SavedAnswers = { answers: walk.answers ?? {} };
  const asked: string[] = [];
  const ran = await runPromise(signedIn((dir) => Effect.gen(function* () {
    let at = yield* startRun(program, dir, { saved });
    for (;;) {
      const q = (yield* openQuestions(dir)).find((x) => !x.lacks?.later && !x.lacks?.told);
      if (q === undefined) return at;
      const a = q.asks;
      asked.push(a.kind === "retry" ? `${q.activity}: ${a.why}` : a.record.id);
      // A run that is out of tries looks again once the person approved what waits. With nothing to approve it is left waiting.
      if (a.kind === "retry") {
        if (!(yield* Effect.promise(approve))) return at;
        saved = { answers: { ...walk.answers, ...walk.answersThen } };
      }
      if (asked.length > 20) throw new Error(`the run goes round: ${asked.slice(-3).join(" | ")}`);
      at = yield* startRun(program, dir, { saved, answer: answerTo(q, a.kind === "retry" ? "retry" : said(a.record, a.text, a.fill), PERSON) });
    }
  })));
  const reads: Left["reads"] = (place) => runPromise(signedIn((dir) => Effect.flatMap(Keeper, (keeper) => keeper(dir).read(place, askedOf(program)[place]))));
  const stop = () => signOut().finally(pg.stop);

  const newest = await owner<{ type: string; id: string; n: number; value: Row }>("select distinct on (type, id) type, id, n, value from version order by type, id, n desc");
  const shape = shapeOfRecords().tables, tables: Record<string, number> = {}, differ: string[] = [], shown: string[] = [];
  for (const t of shape) {
    const rows = (await owner<{ row: Row }>(`select to_jsonb(t) as row from ${t.name} t`)).map((r) => r.row), live = newest.filter((v) => v.type === t.type);
    if (rows.length) {
      tables[t.name] = rows.length;
      shown.push(`${t.name}: ${rows.length}`, ...rows.slice(0, 2).map((r) => `  ${JSON.stringify(filledIn(t, r))}`));
    }
    for (const v of live) {
      const row = rows.find((r) => r["id"] === v.id);
      const apart = row === undefined ? ["it has no row"] : row["n"] !== v.n ? [`the row is at version ${String(row["n"])} and the record at ${v.n}`] : fieldsApart(t, v.value, row);
      differ.push(...apart.map((why) => `${t.name} ${v.id}: ${why}`));
    }
    if (rows.length > live.length) differ.push(`${t.name} holds ${rows.length - live.length} more than there are records`);
  }
  differ.push(...newest.filter((v) => !shape.some((t) => t.type === v.type)).map((v) => `${v.type} ${v.id}: no table of its own`));

  console.log(`${program.id} ${program.title ?? ""}: its records landed in these tables, with the filled columns of the first two rows of each\n${shown.join("\n")}`);

  const lines = ran.kind === "ran" ? ran.trace.lines : [];
  return {
    ended: ran.kind === "ran" ? `${ran.trace.outcome}: ${ran.trace.why}` : ran.why, asked,
    met: [...new Set(lines.filter((l) => l.state === "met").map((l) => l.activity))], tables, differ, ask, reads, tamper: owner, stop,
  };
};
