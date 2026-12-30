// The runs of ./writes-acceptance-test.ts, made on a real Postgres instead of the business's files
// (./writes-run-on-postgres-for-tests.ts).
//   node packages/naive/src/functions/capabilities/writes-on-postgres-test.ts [<element id>...]
// The id of a process or a group stands for every activity under it.

import { programs } from "./programs.ts";
import { problemsOf } from "./writes-run-for-tests.ts";
import { onItsOwnPostgres } from "./writes-run-on-postgres-for-tests.ts";
import { writes } from "./writes.ts";

const only = process.argv.slice(2);
const SHOWN = 12;
const { runner, stop } = await onItsOwnPostgres();
let pass = 0, fail = 0;
for (const [id, spec] of Object.entries(writes)) {
  if (only.length && !only.some((o) => id === o || id.startsWith(`${o}.`))) continue;
  const program = programs.find((p) => id === p.element.id || id.startsWith(`${p.element.id}.`));
  const left = program ? await problemsOf(id, spec, () => program, undefined, runner).catch((e: unknown) => [`the run stopped: ${e instanceof Error ? e.message : String(e)}`]) : ["no program does this activity"];
  if (left.length) { fail++; console.log(`not ok - ${id} ${spec.leaves}`); for (const l of left.slice(0, SHOWN)) console.log(`  ${l}`); if (left.length > SHOWN) console.log(`  and ${left.length - SHOWN} more`); }
  else { pass++; console.log(`ok - ${id}`); }
}
await stop();
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail || !pass ? 1 : 0);
