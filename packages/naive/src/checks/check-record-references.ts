// Checks that a reference in a business's records names a record the business holds (EE-483).
//
//   node packages/naive/src/checks/check-record-references.ts <business folder>
//
// The data model says which fields of a record type name another record (`refs`). This reads them from the records
// themselves, whatever the types are, so a new type needs no check of its own: it is listed in REFERENCES_HELD
// (packages/naive/src/records/record-catalog.ts), and its references then name this file as the check that resolves them.
// It reads through the `Records` service, so it holds a folder and a database the same way.
//
// It fails when a reference names no record, or holds something that is not an id. A field left out names nothing and
// is right. Findings exit 1; records that cannot be read exit 2.

import { Effect, Layer } from "effect";
import { CannotRun, Refused } from "../core/effect/errors.ts";
import { NodeFs } from "../core/effect/fs.ts";
import { out } from "../core/effect/print.ts";
import { runMain } from "../core/effect/run.ts";
import { valuesAt } from "../core/field-path.ts";
import { readDataModel } from "../records/index.ts";
import { type KeptType, Records } from "../store/records.ts";
import { FolderRecords } from "../store/records-folder.ts";

export const CHECK = "packages/naive/src/checks/check-record-references.ts";

type Ref = { readonly field: string; readonly to: string; readonly checked_by?: string | null };
/** A record type as this check reads it: where it is kept, and the fields that name another record. */
export type Referring = KeptType & { readonly refs?: readonly Ref[] };

/** What one record's references get wrong, given the ids each type holds. Pure. */
export const unresolved = (type: string, id: string, value: unknown, refs: readonly Ref[], ids: ReadonlyMap<string, ReadonlySet<string>>): readonly string[] =>
  refs.flatMap((ref) => valuesAt(value, ref.field)
    .filter((named) => named !== undefined && named !== null && !(typeof named === "string" && ids.get(ref.to)?.has(named)))
    .map((named) => `${type}/${id}: ${ref.field} names ${typeof named === "string" ? named : JSON.stringify(named)}, which is no ${ref.to} of this business`));

/** Every reference this check is named for, resolved against the records the business holds. */
export const recordReferences = Effect.fn("recordReferences")(function* (types: readonly Referring[]) {
  const records = yield* Records;
  const byId = new Map(types.map((t) => [t.id, t]));
  const held = types.map((type) => ({ type, refs: (type.refs ?? []).filter((r) => r.checked_by === CHECK) })).filter((t) => t.refs.length > 0);
  const found = yield* Effect.forEach(held, ({ type, refs }) => Effect.map(records.list(type), (list) => ({ type, refs, list })));
  const targets = [...new Set(found.flatMap(({ refs, list }) => refs.filter((r) => list.some((x) => x._tag === "Live" && valuesAt(x.value, r.field).length > 0)).map((r) => r.to)))];
  const ids = new Map(yield* Effect.forEach(targets, (to) => Effect.map(
    records.list(byId.get(to) ?? { id: to, paths: [] }), (list) => [to, new Set(list.filter((x) => x._tag === "Live").map((x) => x.id))] as const)));
  return {
    records: found.reduce((n, t) => n + t.list.length, 0),
    problems: found.flatMap(({ type, refs, list }) => list.flatMap((x) => x._tag === "Live" ? unresolved(type.id, x.id, x.value, refs, ids) : [])),
  };
});

if (import.meta.url === `file://${process.argv[1]}`) {
  const [dir] = process.argv.slice(2);
  await runMain(Effect.gen(function* () {
    if (!dir) return yield* new CannotRun({ message: `usage: node ${CHECK} <business folder>` });
    const read = yield* recordReferences(readDataModel().records).pipe(
      Effect.mapError((e) => new CannotRun({ message: e.message })), Effect.provide(FolderRecords(dir).pipe(Layer.provide(NodeFs))));
    for (const p of read.problems) yield* out(`FAIL  ${p}`);
    if (read.problems.length > 0) return yield* new Refused({ rule: "record-references", message: `${read.problems.length} references name no record` });
    yield* out(`pass  every reference of ${read.records} records names a record the business holds`);
  }));
}
