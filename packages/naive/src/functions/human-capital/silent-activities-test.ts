// Holds the specification in silent-activities.ts to itself: every activity is in one list, every record and field it names
// exists, and the records the acceptance tests use are valid. It says nothing about whether an activity is built, so it
// passes today. silent-activities-acceptance-test.ts holds the programs to the specification.
//   node packages/naive/src/functions/human-capital/silent-activities-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { definesPath } from "../../checks/check-document-contents.ts";
import { readDataModel } from "../../records/index.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import { type Json, registryOf, type Schema, Validator } from "../../records/validate.ts";
import { FIRST, type Row, answered, changed, expected, seedOf, valuesAt } from "./run-one-activity-for-tests.ts";
import { NEXT, SILENT, WAITING, WORKED_OUT } from "./silent-activities.ts";

const registry = registryOf(), validator = new Validator(registry);
const schemaOf = (type: RecordHandle): Schema => {
  const schema = registry.get(type.schema.replace(/^.*\//, ""));
  assert.ok(schema, `${type.id} has no schema`);
  return schema;
};
const problemsOf = (type: RecordHandle, value: Row): readonly string[] => validator.validate(value as Json, schemaOf(type), type.schema.replace(/^.*\//, "")).map((w) => `${w.path}: ${w.message}`);

test("every silent activity of the register is in one list, and in one list only", () => {
  const register = JSON.parse(readFileSync(new URL("./document-contents.json", import.meta.url), "utf8")) as { readonly rows: readonly { readonly activity: string; readonly writes: readonly string[] }[] };
  const silent = register.rows.filter((r) => r.writes.length === 0).map((r) => r.activity);
  const listed = [...SILENT.map((s) => String(s.activity)), ...Object.keys(WORKED_OUT), ...Object.keys(NEXT), ...Object.keys(WAITING)];
  assert.equal(new Set(listed).size, listed.length, "an activity is listed twice");
  assert.deepEqual(silent.filter((a) => !listed.includes(a)), [], "a silent activity is in no list");
  assert.deepEqual(Object.keys(WORKED_OUT).filter((a) => !silent.includes(a)), [], "an activity that writes a record is listed as right to write nothing");
});

test("an activity comes next once every type it writes is built, and waits while one is not", () => {
  const built = new Set(readDataModel().records.map((r) => r.id));
  for (const [a, types] of Object.entries(NEXT)) assert.deepEqual(types.filter((t) => !built.has(t)), [], `${a} is next`);
  for (const [a, types] of Object.entries(WAITING)) assert.ok(types.some((t) => !built.has(t)), `${a} waits for nothing`);
});

test("an activity writes only a record of Human Capital or of no function, and asks for every other", () => {
  for (const { activity, writes: { record, wants } } of SILENT) {
    if (wants) assert.ok(wants.function !== null && wants.function !== "human-capital", `${activity} asks for ${wants.id}, which it may write itself`);
    else assert.ok(record.function === null || record.function === "human-capital", `${activity} writes ${record.id}, which belongs to ${record.function}`);
  }
});

test("every field an activity writes exists, every field the record needs is given, and a worker's words come from its inputs", () => {
  for (const s of SILENT) {
    const fields = s.writes.fields(s.activity), { required = [] } = schemaOf(s.writes.record) as { readonly required?: readonly string[] };
    assert.deepEqual(Object.keys(fields).filter((f) => !definesPath(s.writes.record.id, f)), [], `${s.activity} fills a field ${s.writes.record.id} does not have`);
    assert.deepEqual(required.filter((f) => !(f in fields)), [], `${s.activity} leaves out a field ${s.writes.record.id} cannot be without`);
    for (const [name, f] of Object.entries(fields)) if (f.by === "worker" && f.from !== "every input") for (const t of f.from) assert.ok(s.from.some((i) => i.reads.id === t.id), `${s.activity} words ${name} from ${t.id}, which it does not read`);
  }
});

test("every input tells the activity something its record type holds, and a change to it changes what is written", () => {
  for (const s of SILENT) for (const i of s.from) {
    const good = s.from.map((input) => ({ input, value: seedOf(input.reads).good })), after = good.map((g) => (g.input === i ? { ...g, value: changed(i) } : g));
    assert.ok(definesPath(i.reads.id, i.tells), `${i.reads.id} has no ${i.tells}`);
    assert.equal(valuesAt(seedOf(i.reads).good, i.tells).length, 1, `the test ${i.reads.id} says nothing at ${i.tells}`);
    assert.notDeepEqual(expected(s, after, FIRST, FIRST).all, expected(s, good, FIRST, FIRST).all, `${s.activity} writes the same whatever ${i.reads.id} says`);
  }
});

test("two activities never write one record", () => {
  const ids = SILENT.map((s) => `${s.writes.record.id}/${expected(s, s.from.map((input) => ({ input, value: seedOf(input.reads).good })), FIRST, FIRST).all["id"]}`);
  assert.deepEqual(ids.filter((id, n) => ids.indexOf(id) !== n), []);
});

test("the records of the tests are valid, so a refusal is never about them", () => {
  for (const s of SILENT) {
    const { all } = expected(s, s.from.map((input) => ({ input, value: seedOf(input.reads).good })), FIRST, FIRST), { record } = s.writes;
    assert.deepEqual(problemsOf(record, all), [], `${s.activity} is to write`);
    assert.deepEqual(problemsOf(record, answered(record, all)), [], `${s.activity}, once a person answered`);
    for (const i of s.from) {
      const { good, poor, back } = seedOf(i.reads);
      for (const [as, r] of Object.entries({ good, poor, back, changed: changed(i) })) if (r) assert.deepEqual(problemsOf(i.reads, r), [], `${i.reads.id}, ${as}`);
    }
  }
});
