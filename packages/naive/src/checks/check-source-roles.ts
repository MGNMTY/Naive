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
import { handOver } from "../../../effect-base/src/run.ts";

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
export const sourceRoleProblems = (records: readonly ModelEntry[], baseline: Baseline): string[] => {
  const problems: string[] = [];
  const keyOf = new Map(records.map((r) => [r.id, r.function ?? SHARED] as const));
  const listedUnder = new Map<string, string[]>();
  for (const [key, ids] of Object.entries(baseline.undeclared)) {
    for (const id of ids) listedUnder.set(id, [...(listedUnder.get(id) ?? []), key]);
  }
  for (const r of records) {
    const listed = listedUnder.has(r.id);
    if (r.source_role === undefined) {
      if (!listed) problems.push(`${r.id} declares no source_role and is not in ${BASELINE}: a new record type declares of-record or mirrored and never joins the list`);
    } else if (!(SOURCE_ROLES as readonly unknown[]).includes(r.source_role)) {
      problems.push(`${r.id} declares source_role ${JSON.stringify(r.source_role)}, which is neither ${SOURCE_ROLES.join(" nor ")}`);
    } else if (listed) {
      problems.push(`${r.id} declares source_role ${String(r.source_role)} but is still listed in ${BASELINE}: take it off the list`);
    }
  }
  for (const [id, keys] of listedUnder) {
    if (keys.length > 1) problems.push(`${id} is listed ${keys.length} times in ${BASELINE}`);
    const key = keyOf.get(id);
    if (key === undefined) problems.push(`${id} is listed in ${BASELINE} but is no record type in ${DATA_MODEL}: take it off the list`);
    else if (keys.some((k) => k !== key)) problems.push(`${id} is listed under ${keys.filter((k) => k !== key).join(", ")} in ${BASELINE}, but its function is ${key}`);
  }
  return problems;
};

const check = Effect.fnUntraced(function* (): Effect.fn.Return<void, CannotRun | Refused, "kernel/Files"> {
  const fs = yield* VentureFs;
  const io = <A, E>(e: Effect.Effect<A, E>) => e.pipe(Effect.mapError((x) => new CannotRun({ message: String(x) })));
  const model = JSON.parse(yield* io(fs.readText(join(ROOT, DATA_MODEL)))) as { records: ModelEntry[] };
  const baseline = JSON.parse(yield* io(fs.readText(join(ROOT, BASELINE)))) as Baseline;
  const problems = sourceRoleProblems(model.records, baseline);
  if (handOver(problems, `${model.records.length} record types`)) return;
  if (problems.length > 0) {
    for (const p of problems) yield* out(`FAIL  ${p}`);
    return yield* new Refused({ rule: "source-roles", message: `${problems.length} record types disagree with ${BASELINE}` });
  }
  const listed = Object.values(baseline.undeclared).reduce((n, ids) => n + ids.length, 0);
  yield* out(`pass  ${model.records.length - listed} of ${model.records.length} record types declare of record or mirrored; ${listed} are listed in ${BASELINE}, which only shrinks`);
});

if (import.meta.url === `file://${process.argv[1]}`) await runMain(check());
