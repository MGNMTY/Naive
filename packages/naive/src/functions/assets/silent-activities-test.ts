// What each silent Assets activity should write (./silent-activities.ts), held to the real element and the real program.
// Each activity is run by itself on a test business, its tasks writing through the door, and every record it leaves is
// compared field by field with ./silent-activities-runs.ts: with every input good, missing, not good enough, taken back
// or changed, and after a person has answered.
// Torian agreed the specification on 2026-12-26. silent-activities-run-test.ts proves that this test finds a wrong build.
// TEST ONLY records. No model, no network and no database.
//   node packages/naive/src/functions/assets/silent-activities-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { isProposed, isVerified } from "../metamodel/element.ts";
import { elements } from "./elements.ts";
import { programs } from "./programs.ts";
import { problemsOf } from "./run-silent-activity-for-tests.ts";
import { SPECIFIED } from "./silent-activities.ts";

const slot = (x: unknown): readonly { readonly record: { readonly id: string } }[] => (isProposed(x) || isVerified(x) ? x.value as never : []);

for (const s of SPECIFIED) test(`${s.activity}: ${s.inOneSentence}`, async () => {
  const wrong: string[] = [], no = (is: boolean, why: string): void => { if (!is) wrong.push(why); };
  const element = elements.find((e) => e.id === s.activity), program = programs.find((p) => p.id === s.process);
  assert.ok(element, "the element exists"); assert.ok(program, "its process has a program");
  for (const w of s.writes) no(slot(element.outputs).some((o) => o.record.id === w.record.id), `the element does not list ${w.record.id} as an output`);
  for (const i of s.inputs) no(slot(element.inputs).some((x) => x.record.id === i.record.id), `the element does not list ${i.record.id} as an input`);
  for (const i of s.inputs) for (const field of i.restarts) no((program.triggers ?? []).some((t) => t.kind === "record-state" && t.type.id === i.record.id && (t.fields ? t.fields.includes(field) : field === "status")), `a change to ${i.record.id}.${field} does not start the process again`);
  // A process with no activity under it numbers its one activity N1.
  if (program.activities[s.activity === s.process ? `${s.activity}.N1` : s.activity]) wrong.push(...await problemsOf(s, program)); else no(false, "the process has no such activity");
  assert.deepEqual(wrong, []);
});
