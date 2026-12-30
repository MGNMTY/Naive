// The acceptance test of each activity that wrote no record before EE-679: its element, its program and its check do what its
// specification says (./specified.ts). It fails until the activity is written, and names what is left.
//   node packages/naive/src/functions/capabilities/writes-acceptance-test.ts [<element id>...]
//
// Each activity is really run, once with everything in order, once for each input that is missing or not good enough, and
// on other inputs, and, where a person is asked, with nobody answering and with a no (./writes-run-for-tests.ts). ./writes-stand-in-test.ts shows that a right build
// passes this and that a wrong one does not.
//
// What it does not prove: that a model writes good words, and that an input that changes after the activity is met is
// noticed. The runner has no answer for that yet, so a specification states it and nothing here runs it.

import { valueOf } from "../metamodel/element.ts";
import { elements } from "./elements.ts";
import { programs } from "./programs.ts";
import { activityOf, problemsOf } from "./writes-run-for-tests.ts";
import { heldTo, placesWritten } from "./writes-held.ts";
import { writes } from "./writes.ts";

const only = process.argv.slice(2);
const SHOWN = 12;
let pass = 0, fail = 0;
for (const [id, spec] of Object.entries(writes)) {
  if (only.length && !only.includes(id)) continue;
  const program = programs.find((p) => id === p.element.id || id.startsWith(`${p.element.id}.`)), activity = program?.activities[activityOf(program, id)];
  const element = elements.find((e) => e.id === id);
  const outputs = (element ? valueOf(element.outputs) ?? [] : []).map((o) => o.record);
  const left = [...heldTo(id, spec, { outputs, activity, places: placesWritten(activity) }), ...(program && activity ? await problemsOf(id, spec, () => program) : [])];
  if (left.length) { fail++; console.log(`not ok - ${id} ${spec.leaves}`); for (const l of left.slice(0, SHOWN)) console.log(`  ${l}`); if (left.length > SHOWN) console.log(`  and ${left.length - SHOWN} more`); }
  else { pass++; console.log(`ok - ${id}`); }
}
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
