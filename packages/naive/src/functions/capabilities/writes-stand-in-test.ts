// Proves that ./writes-acceptance-test.ts can be passed, and that a wrong build fails it. For each specified activity a
// program is made from its specification (./writes-stand-in-for-tests.ts) and really run: the right one passes every run,
// but for the two things below, and each one with a fault put in is found.
//   node packages/naive/src/functions/capabilities/writes-stand-in-test.ts [--all | <element id>...] [--part <i>/<n>]
//
// Running all of them is slow, so with nothing named it takes the first activity of each process, and
// says so. Name an activity when its specification changes. With --part it takes every nth of them, which is how CI splits them.
//
// Two things the stand-in does not do are counted here and never passed over: ask a person for a field that a new record
// cannot be without, before there is such a record, and take back a new record that is live once a person says no to it.
// The programs of the activities do both, and ./writes-acceptance-test.ts holds them to it.

import { filesOf } from "../../engine/program/acts.ts";
import type { Specification } from "./specified.ts";
import { casesOf, idOf, problemsOf } from "./writes-run-for-tests.ts";
import { askedFirst, FAULTS, type Fault, standIn } from "./writes-stand-in-for-tests.ts";
import { writes } from "./writes.ts";

/** What the stand-in does wrong even for a right build, in the words of ./writes-run-for-tests.ts. */
const beyondTheStandIn = (s: Specification): ReadonlySet<string> => new Set([
  ...s.writes.flatMap((w) => askedFirst(w).map((f) => `when nobody answers: ${f} of ${w.record.id} ${idOf(s, w)} was filled in, and only a person can say it`)),
  ...casesOf(s).flatMap((c) => {
    const w = typeof c.person === "object" ? s.writes[c.person.no] : undefined;
    return w?.act === "create" ? [`${c.when}: ${(filesOf(w.record)[0] ?? "").replace("*", idOf(s, w))} was written too`] : [];
  }),
]);
/** Whether a fault can show in this activity at all: nobody can make up a person's words where no person is asked. */
const canShow = (s: Specification, f: Fault): boolean => {
  const cases = casesOf(s), fields = s.writes.flatMap((w) => Object.values(w.fields));
  switch (f) {
    case "makes up what a person must say": return cases.some((c) => c.person === "silent");
    case "writes what is not due": return cases.some((c) => c.holds === undefined && c.person === "answers" && c.leaves.some((v) => v === null));
    case "always writes the example": return fields.some((x) => "copied" in x || "computed" in x);
    case "leaves to the model what code settles": return s.writes.some((w) => Object.values(w.fields).some((x) => "written" in x) && Object.entries(w.fields).some(([k, x]) => k !== "id" && !("written" in x) && !("asked" in x)));
    case "goes on from anything": return cases.some((c) => c.holds !== undefined);
    case "shows the model nothing": return fields.some((x) => "written" in x);
    default: return true;
  }
};

const args = process.argv.slice(2), partAt = args.indexOf("--part");
const [part = 0, parts = 0] = partAt >= 0 ? (args[partAt + 1] ?? "").split("/").map(Number) : [1, 1];
if (!(Number.isInteger(part) && Number.isInteger(parts) && part >= 1 && part <= parts)) { console.error("--part takes <i>/<n>, for example --part 2/3"); process.exit(2); }
const named = partAt >= 0 ? args.toSpliced(partAt, 2) : args, all = Object.keys(writes);
const processOf = (id: string): string => id.split(".").slice(0, 3).join(".");
const only = (named.includes("--all") ? all : named.length ? named : all.filter((id, at) => all.findIndex((o) => processOf(o) === processOf(id)) === at)).filter((_, at) => at % parts === part - 1);
let pass = 0, fail = 0, waiting = 0;
for (const [id, s] of Object.entries(writes)) {
  if (!only.includes(id)) continue;
  const known = beyondTheStandIn(s), wrong = await problemsOf(id, s, () => standIn(id, s)), left = wrong.filter((w) => !known.has(w));
  if (left.length < wrong.length) waiting++;
  const through: string[] = [];
  for (const f of FAULTS.filter((x) => canShow(s, x))) if ((await problemsOf(id, s, () => standIn(id, s, f), (w) => !known.has(w))).every((w) => known.has(w))) through.push(f);
  if (!left.length && !through.length) { pass++; continue; }
  fail++;
  console.log(`not ok - ${id}`);
  for (const l of left) console.log(`  a right build is refused: ${l}`);
  for (const f of through) console.log(`  a build that ${f} is let through`);
}
console.log(`${only.length} of ${all.length} tried: ${pass} passed, ${fail} failed. ${waiting} of them ask a person for something the stand-in does not ask for first`);
process.exit(fail ? 1 : 0);
