// What a business holds: every record it has, and what its documents can be made of.
//   NAIVE_DATABASE_URL=... NAIVE_KEY=... node packages/naive/src/interfaces/what-it-holds.ts [--json]
//
// A founder cannot see a database. This answers three questions in one table, asked of the business's own records
// through the door, so it shows what this person may see and nothing else:
//
//   how many records of each type it holds, the newest first by type name;
//   for each document of the register, how many of its contents a record now fills;
//   which of its documents can be made at all, and which are empty.
//
// It writes nothing. The contents and their bindings come from the register
// (packages/naive/src/functions/strategy/document-contents.json), checked against the schemas by
// packages/naive/src/checks/check-document-contents.ts, so a document cannot be reported as filled by a field that
// does not exist. A content item no record can hold is counted apart from one no record has filled yet: the first is
// our gap and the second is the founder's work still to do.

import { join } from "node:path";
import { Effect, Layer, Redacted } from "effect";
import { PgClient } from "@effect/sql-pg";
import { NodeFs, readJson } from "../core/effect/fs.ts";
import { runMain } from "../core/effect/run.ts";
import { Refused } from "../core/effect/errors.ts";
import { Records, RecordsLive, type Session } from "../store/postgres/records.ts";
import { splitField, type Register, type Row } from "../checks/check-document-contents.ts";
import { readDataModel } from "../records/index.ts";

const root = new URL("../../../..", import.meta.url).pathname;
const REGISTER = "packages/naive/src/functions/strategy/document-contents.json";

/** One document of the register, and how much of it the business can show today. */
export type Standing = {
  readonly activity: string;
  readonly document: string;
  /** Contents a record now holds a value for. */
  readonly filled: number;
  /** Contents a field could hold and no record has yet. */
  readonly empty: number;
  /** Contents no record of ours can hold at all. */
  readonly impossible: number;
  readonly of: number;
};

/** Every record type the business holds, with how many records of it, read through the door. */
export const held = Effect.fn("held")(function* (who: Session, types: Iterable<string>) {
  const records = yield* Records;
  const out = new Map<string, number>();
  for (const type of new Set(types)) {
    const some = yield* records.list(who, type).pipe(Effect.catchTag("Refused", (e) =>
      e.rule === "no-right" || e.rule === "no-table" ? Effect.succeed([] as const) : Effect.fail(e)));
    if (some.length) out.set(type, some.length);
  }
  return out;
});

/** How much of each document the business can show, counted from the records it holds. */
export const standing = (rows: readonly Row[], have: ReadonlyMap<string, number>): Standing[] =>
  rows.map((r) => {
    let filled = 0, empty = 0, impossible = 0;
    for (const i of r.contents) {
      if (!i.fields.length) { impossible++; continue; }
      const types = i.fields.flatMap((f) => { const s = splitField(f); return s ? [s.type] : []; });
      if (types.some((t) => (have.get(t) ?? 0) > 0)) filled++;
      else empty++;
    }
    return { activity: r.activity, document: r.document, filled, empty, impossible, of: r.contents.length };
  });

const bar = (s: Standing): string => "#".repeat(s.filled) + "-".repeat(s.empty) + ".".repeat(s.impossible);

if (import.meta.url === `file://${process.argv[1]}`) {
  const url = process.env["NAIVE_DATABASE_URL"], key = process.env["NAIVE_KEY"];
  const r = await runMain(Effect.gen(function* () {
    if (!url || !key) return yield* new Refused({ rule: "no-connection", message: "NAIVE_DATABASE_URL and NAIVE_KEY say which business to ask and as whom" });
    const rows = ((yield* readJson(join(root, REGISTER))) as Register).rows;
    const types = rows.flatMap((x) => x.contents.flatMap((i) => i.fields.flatMap((f) => { const s = splitField(f); return s ? [s.type] : []; })));
    return yield* Effect.gen(function* () {
      const records = yield* Records;
      const who = yield* records.connect(key);
      const name = yield* records.called(who);
      // Every record type of the data model, not only the ones the register names, or a record the register
      // has no binding for would not be counted and the business would look emptier than it is.
      const have = yield* records.as(who, held(who, [...types, ...readDataModel().records.map((x) => x.id)]));
      return { name, have, standing: standing(rows, have) };
    }).pipe(Effect.provide(RecordsLive.pipe(Layer.provideMerge(PgClient.layer({ url: Redacted.make(url) })))));
  }).pipe(Effect.provide(NodeFs)) as never);
  if (r) {
    const { name, have, standing: docs } = r as { name: string; have: Map<string, number>; standing: Standing[] };
    if (process.argv.includes("--json")) console.log(JSON.stringify({ name, have: [...have], standing: docs }, null, 1));
    else {
      console.log(`\n${name} holds ${[...have.values()].reduce((a, b) => a + b, 0)} records of ${have.size} kinds.\n`);
      for (const [type, n] of [...have].sort()) console.log(`  ${String(n).padStart(4)}  ${type}`);
      const can = docs.filter((d) => d.filled > 0);
      console.log(`\n${can.length} of its ${docs.length} documents have something in them. # a record fills it, - a record could and none does, . no record of ours can hold it.\n`);
      for (const d of docs.filter((x) => x.filled > 0).sort((a, b) => b.filled - a.filled)) {
        console.log(`  ${d.activity.padEnd(9)} ${String(`${d.filled}/${d.of}`).padStart(6)}  ${bar(d).padEnd(8)}  ${d.document}`);
      }
      const dead = docs.filter((d) => d.filled + d.empty === 0).length;
      console.log(`\n  ${dead} documents cannot be made at all: no content of theirs has a record behind it.\n`);
    }
  }
  process.exit(r ? 0 : 1);
}
