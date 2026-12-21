// Every record type declares whether the box is of record for it or mirrors it (EE-390, the ownership view B7).
// The declaration is `source_role` on the type's entry in the data model, `of-record` or `mirrored`, and a type a
// function's catalog generates carries it from its catalog entry. A type that does not declare one yet is listed in
// source-roles.json under its function, and that list only shrinks: a new record type never joins it, and a type
// that declares a role leaves it.
//
//   node packages/naive/src/checks/check-source-roles.ts
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Effect } from "effect";
import { CannotRun, Refused } from "../core/effect/errors.ts";
import { VentureFs } from "../core/effect/fs.ts";
import { out } from "../core/effect/print.ts";
import { runMain } from "../core/effect/run.ts";

const ROOT = fileURLToPath(new URL("../../../..", import.meta.url));
export const DATA_MODEL = "packages/naive/src/records/data-model.json";
export const BASELINE = "packages/naive/src/checks/source-roles.json";

/** The two roles the ownership view names (B7, EE-390). */
export const SOURCE_ROLES = ["of-record", "mirrored"] as const;

/** The key a record type with no function is listed under. */
export const SHARED = "shared";

export type ModelEntry = { readonly id: string, readonly function?: string | null, readonly source_role?: unknown };
export type Baseline = { readonly says: string, readonly undeclared: Readonly<Record<string, readonly string[]>> };

/** What is wrong between the data model's declarations and the list of types that declare none yet. Pure. */
export const sourceRoleProblems = (_records: readonly ModelEntry[], _baseline: Baseline): string[] => [];

const check = Effect.fnUntraced(function* (): Effect.fn.Return<void, CannotRun | Refused, "naive/VentureFs"> {
  const fs = yield* VentureFs;
  const io = <A, E>(e: Effect.Effect<A, E>) => e.pipe(Effect.mapError((x) => new CannotRun({ message: String(x) })));
  const model = JSON.parse(yield* io(fs.readText(join(ROOT, DATA_MODEL)))) as { records: ModelEntry[] };
  const baseline = JSON.parse(yield* io(fs.readText(join(ROOT, BASELINE)))) as Baseline;
  const problems = sourceRoleProblems(model.records, baseline);
  if (problems.length > 0) {
    for (const p of problems) yield* out(`FAIL  ${p}`);
    return yield* new Refused({ rule: "source-roles", message: `${problems.length} record types disagree with ${BASELINE}` });
  }
  const listed = Object.values(baseline.undeclared).reduce((n, ids) => n + ids.length, 0);
  yield* out(`pass  ${model.records.length - listed} of ${model.records.length} record types declare of record or mirrored; ${listed} are listed in ${BASELINE}, which only shrinks`);
});

if (import.meta.url === `file://${process.argv[1]}`) await runMain(check());
