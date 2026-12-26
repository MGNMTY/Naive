// Whether the acceptance tests of what IT's activities write (./run-writing-for-tests.ts) can tell a right build from a wrong one.
//   node packages/naive/src/functions/it/run-writing-test.ts                  every activity
//   node packages/naive/src/functions/it/run-writing-test.ts 8.3              the activities under 8.3
//
// Each activity is built from its own specification and run. The build to the letter has to be accepted. Then it is built
// again with each of the nine faults of ./built-to-writing-for-tests.ts, one at a time, and every one has to be refused. A fault an
// activity can't have, such as making up a person's field where a person says nothing, is counted and not run.
import { lacks } from "./accept-writing.ts";
import { builtFrom, canDo, elementFor, type Fault, WRONG } from "./built-to-writing-for-tests.ts";
import { wrongsOf } from "./run-writing-for-tests.ts";
import { WRITING } from "./what-it-writes.ts";

const under = process.argv[2];
const specs = WRITING.flatMap((p) => p.writes).filter((s) => under === undefined || s.activity === under || s.activity.startsWith(`${under}.`));
const bad: string[] = [];
if (specs.length === 0) bad.push(`no activity under ${under ?? "IT"} is specified`);

for (const s of specs) {
  const wrong = await wrongsOf(s, builtFrom(s));
  if (wrong.length) bad.push(`${s.activity}: an activity built to the letter is refused: ${wrong.join("; ")}`);
}
const counts: string[] = [];
for (const fault of Object.keys(WRONG) as Fault[]) {
  const can = specs.filter((s) => canDo(fault, s));
  let ran = 0, guard = 0;
  for (const s of can) {
    const a = builtFrom(s, fault);
    if ((await wrongsOf(s, a, false)).length) ran++;
    // One that finds nothing to work on leaves nothing wrong behind, and its entry guard is still wrong.
    else if (lacks(s, elementFor(s), a).length) guard++;
    else bad.push(`${s.activity}: a build is accepted though ${WRONG[fault]}`);
  }
  counts.push(`      ${fault}: ${ran + guard} of ${can.length} refused${guard ? `, ${guard} by the entry guard alone` : ""}${can.length < specs.length ? `; ${specs.length - can.length} can't do it` : ""}`);
}

for (const b of bad) console.log(`FAIL  ${b}`);
console.log(`${bad.length ? "FAIL" : "pass"}  ${specs.length} IT activities built to their specification are accepted, and refused with any one of ${counts.length} faults`);
for (const c of counts) console.log(c);
if (bad.length) process.exitCode = 1;
