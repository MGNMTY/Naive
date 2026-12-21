// Checks the storage needs of every record type module (EE-486): a type that names another under together is named
// back (SN-8), and the types that state no need are exactly the ones on storage-needs-unstated.json, a list that may
// only shrink (SN-2).
//
//   node packages/naive/src/records/check-storage-needs.ts
//
// Test: node packages/naive/src/records/storage-needs-test.ts
import { join } from "node:path";
import { Effect } from "effect";
import { CannotRun } from "../core/effect/errors.ts";
import { VentureFs } from "../core/effect/fs.ts";
import { out } from "../core/effect/print.ts";
import { runMain } from "../core/effect/run.ts";
import { isRecordRef } from "./record-type.ts";
import { togetherProblems, unstatedProblems, type NeedsOf } from "./storage-needs.ts";

const isHandle = (u: unknown): u is NeedsOf => isRecordRef(u) && "data" in u;
const HERE = new URL(".", import.meta.url).pathname;
export const UNSTATED_LIST = "packages/naive/src/records/storage-needs-unstated.json";

const check = Effect.fnUntraced(function* (): Effect.fn.Return<void, CannotRun, "naive/VentureFs"> {
  const fs = yield* VentureFs;
  const failed = (e: unknown) => new CannotRun({ message: String(e) });
  const files = (yield* fs.list(join(HERE, "types")).pipe(Effect.mapError(failed))).filter((f) => f.endsWith(".record.ts"));
  const types: NeedsOf[] = [];
  for (const f of files) {
    const mod = (yield* Effect.tryPromise({ try: () => import(join(HERE, "types", f)) as Promise<Record<string, unknown>>, catch: failed }));
    types.push(...Object.values(mod).filter(isHandle));
  }
  const text = yield* fs.readText(join(HERE, "storage-needs-unstated.json")).pipe(Effect.mapError(failed));
  const listed = yield* Effect.try({ try: () => (JSON.parse(text) as { types: string[] }).types, catch: () => new CannotRun({ message: `${UNSTATED_LIST}: not JSON` }) });
  const problems = [...togetherProblems(types), ...unstatedProblems(types, listed)];
  if (problems.length > 0) {
    for (const p of problems) yield* out(`FAIL  ${p}`);
    return yield* new CannotRun({ message: `${problems.length} storage need problems` });
  }
  yield* out(`pass  ${types.length} record types: every together is named back, and the ${listed.length} that state no need are the ones listed in ${UNSTATED_LIST}`);
});

if (import.meta.url === `file://${process.argv[1]}`) {
  await runMain(check());
}
