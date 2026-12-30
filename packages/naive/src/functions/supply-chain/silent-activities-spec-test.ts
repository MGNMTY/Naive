// What Supply Chain's silent activities should write, held to itself: it covers every silent activity once, names only
// fields that exist, and tries every record it reads in every state. It passes today, and has a step of its own so that
// one that breaks is seen. ./silent-activities-test.ts runs the activities.
//   node packages/naive/src/functions/supply-chain/silent-activities-spec-test.ts
import { readFileSync } from "node:fs";
import { definesPath, type Register } from "../../checks/check-document-contents.ts";
import { CASES, good, STATES, TRIALS } from "./silent-activities-cases.ts";
import { SILENT, WAITING, WORKED_OUT } from "./silent-activities.ts";

let pass = 0, fail = 0;
const ok = (holds: boolean, says: string, saw = ""): void => {
  if (holds) { pass += 1; console.log(`pass  ${says}`); } else { fail += 1; console.log(`FAIL  ${says}${saw ? `\n      ${saw}` : ""}`); }
};

// The specification itself: it covers every silent activity once, and names only fields that exist.
const register = JSON.parse(readFileSync(new URL("./document-contents.json", import.meta.url), "utf8")) as Register;
const silent = register.rows.filter((r) => r.writes.every((w) => SILENT.some((x) => x.activity === r.activity && x.writes.id === w))).map((r) => r.activity).toSorted();
const said = [...SILENT.map((s) => s.activity), ...Object.values(WAITING).flat(), ...WORKED_OUT].toSorted();
ok(JSON.stringify(said) === JSON.stringify(silent), `the ${silent.length} activities the register says write nothing but what is said here are each here once`, `not the same: ${[...said.filter((a) => !silent.includes(a)), ...silent.filter((a) => !said.includes(a))].join(", ") || "one is here twice"}`);
const unknown = SILENT.flatMap((s) => [...s.reads.flatMap((r) => r.fields.map((f) => [r.record.id, f] as const)), ...Object.keys(s.holds).map((f) => [s.writes.id, f] as const)].filter(([t, f]) => !definesPath(t, f)).map(([t, f]) => `${s.activity} ${t}.${f}`));
ok(unknown.length === 0, "every field it reads or writes is one its record type defines", unknown.join(", "));
const bare = SILENT.filter((s) => { const mine = CASES.filter((c) => c.activity === s.activity); return !mine.some((c) => c.leaves.length > 0) || !mine.some((c) => c.leaves.length === 0); });
ok(bare.length === 0, "every one of the 18 has a case that writes and a case that must write nothing", bare.map((s) => s.activity).join(", "));
const untried = [
  ...SILENT.flatMap((s) => s.reads.filter((r) => !STATES[s.activity]?.[r.record.id]).map((r) => `${s.activity} ${r.record.id}`)),
  ...Object.entries(STATES).flatMap(([a, reads]) => Object.keys(reads).filter((t) => !SILENT.some((s) => s.activity === a && s.reads.some((r) => r.record.id === t))).map((t) => `${a} does not read ${t}`)),
];
ok(untried.length === 0, `each of the ${TRIALS.length / 4} records read is tried missing, not good enough, changed and taken back`, untried.join(", "));
const still = TRIALS.filter((c) => c.then === undefined && JSON.stringify(c.given) === JSON.stringify(good(c.activity).given) && JSON.stringify(c.leaves) !== JSON.stringify(good(c.activity).leaves)).map((c) => `${c.activity} ${c.says}`);
ok(still.length === 0, "no trial expects something else from the records of the good case", still.join(", "));
const misnamed = SILENT.filter((s) => s.wants && !s.id.split(", or ").every((id) => s.wants?.some((w) => id.startsWith(`wants-${w.id}--`)))).map((s) => `${s.activity} ${s.id}`);
ok(misnamed.length === 0, "every request is named after the record wanted and what it is about, never after who asks", misnamed.join("; "));
const shapes = SILENT.flatMap((s) => s.id.split(", or ").map((id) => ({ activity: s.activity, shape: id.replace(/<[^>]+>/g, "<>") })));
const shared = shapes.filter((x) => shapes.some((y) => y.activity !== x.activity && y.shape === x.shape)).map((x) => `${x.activity} ${x.shape}`);
ok(shared.length === 0, "no two activities can give one name to different wants", shared.join("; "));
console.log(`${pass} pass, ${fail} fail`);
if (fail > 0) process.exitCode = 1;
