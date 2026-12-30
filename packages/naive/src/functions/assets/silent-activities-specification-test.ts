// Whether the specification of the silent activities (./silent-activities.ts and ./silent-activities-runs.ts) fits what is
// here: each activity is in it once, and every type, field and value it names is one the record schemas take. It passes
// today and says nothing of whether an activity is built, which ./silent-activities-test.ts does.
//   node packages/naive/src/functions/assets/silent-activities-specification-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseFieldPath, schemaHasPath } from "../../core/field-path.ts";
import { readSchema } from "../../records/index.ts";
import { validateValue } from "../../records/validate.ts";
import register from "./document-contents.json" with { type: "json" };
import { everyRecord } from "./run-silent-activity-for-tests.ts";
import { RUNS } from "./silent-activities-runs.ts";
import { NEEDED } from "./needed-types.ts";
import { LEFT, SPECIFIED } from "./silent-activities.ts";

const has = (type: string, path: string): boolean => schemaHasPath(readSchema(type) as never, parseFieldPath(path) ?? []);

test("each activity the register says writes nothing is specified or left with a reason, and the register names what the specified ones write", () => {
  const named = [...SPECIFIED, ...LEFT].map((s) => s.activity), writes = (activity: string): readonly string[] => register.rows.find((r) => r.activity === activity)?.writes ?? [];
  assert.deepEqual([...new Set(named)], named);
  assert.deepEqual(register.rows.filter((r) => r.writes.length === 0 && !named.includes(r.activity)).map((r) => r.activity), []);
  assert.deepEqual(SPECIFIED.flatMap((s) => s.writes.filter((w) => !writes(s.activity).includes(w.record.id)).map((w) => `${s.activity} writes a ${w.record.id}`)), []);
  assert.deepEqual(LEFT.filter((s) => NEEDED.filter((t) => t.writers.includes(s.activity)).map((t) => t.type).sort().join() !== [...writes(s.activity)].sort().join()).map((s) => s.activity), []);
});
test("each specified activity says what a run leaves, and what it leaves is what it is said to write", () => {
  assert.deepEqual(RUNS.map((r) => r.activity), SPECIFIED.map((s) => s.activity));
  const wrong = SPECIFIED.flatMap((s) => {
    const types = new Set(everyRecord(s).filter(([t]) => !s.inputs.some((i) => i.record.id === t)).map(([t]) => t)), said = new Set<string>(s.writes.map((w) => w.record.id).filter((t) => !s.inputs.some((i) => i.record.id === t)));
    return [...types].filter((t) => !said.has(t)).map((t) => `${s.activity} leaves a ${t} it is not said to write`).concat([...said].filter((t) => !types.has(t)).map((t) => `${s.activity} never leaves the ${t} it is said to write`));
  });
  assert.deepEqual(wrong, []);
});
test("every input an activity reads is changed in a run, in a field whose change starts it again", () => {
  const wrong = SPECIFIED.flatMap((s) => s.inputs.flatMap((i) => {
    const to = Object.keys(RUNS.find((r) => r.activity === s.activity)?.changed[i.record.id] ?? {});
    return to.length === 0 ? [`${s.activity}: ${i.record.id} is never changed`] : to.some((f) => i.restarts.includes(f)) ? [] : [`${s.activity}: no change to ${i.record.id} (${to.join(", ")}) starts it again`];
  }));
  assert.deepEqual(wrong, []);
});
test("every field it names is one the record type defines", () => {
  const wrong = SPECIFIED.flatMap((s) => [
    ...s.writes.flatMap((w) => Object.keys(w.fields).map((f) => [w.record.id, f] as const)),
    ...s.inputs.flatMap((i) => [...i.restarts, ...Object.keys(i.poor.fields)].map((f) => [i.record.id, f] as const)),
    ...(RUNS.find((r) => r.activity === s.activity)?.shown ?? []).map((p) => { const [type = "", ...f] = p.split("."); return [type, f.join(".")] as const; }),
  ].filter(([type, f]) => !has(type, f)).map(([type, f]) => `${s.activity}: ${type}.${f}`));
  assert.deepEqual(wrong, []);
});
test("every record in it, good, poor, changed, taken back or left by a run, is one the validator takes", () => {
  const wrong = SPECIFIED.flatMap((s) => everyRecord(s).flatMap(([type, v]) => { const r = validateValue(`${type}.schema.json`, v); return r.status === 0 ? [] : [`${s.activity} ${type}: ${r.stdout}`]; }));
  assert.deepEqual([...new Set(wrong)], []);
});
test("an activity writes only a record Assets owns, a decision or a request", () => {
  assert.deepEqual(SPECIFIED.flatMap((s) => s.writes.filter((w) => w.record.function !== "assets" && !["request", "decision-record"].includes(w.record.id)).map((w) => `${s.activity} ${w.record.id}`)), []);
});
