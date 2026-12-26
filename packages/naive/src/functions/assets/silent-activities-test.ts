// What each silent Assets activity should write (./silent-activities.ts), held to the element and the program that
// perform it. The cases named "specification" pass today: they show that the specification names real types, fields and
// values. Each case named by an activity fails today, because no activity it names is written.
// TEST ONLY records. No model, no network and no database: an entry guard and an exit check are pure.
//   node packages/naive/src/functions/assets/silent-activities-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { isProposed, isVerified } from "../metamodel/element.ts";
import { schemaHasPath, parseFieldPath } from "../../core/field-path.ts";
import type { Facts, Rec } from "../../engine/program/program.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import { readSchema } from "../../records/index.ts";
import { type Json, validateValue } from "../../records/validate.ts";
import { elements } from "./elements.ts";
import { programs } from "./programs.ts";
import { LEFT, SPECIFIED, type Input, type Specified, type Write } from "./silent-activities.ts";
import { TAKEN_BACK_WITH, TEST_INPUTS } from "./silent-activities-inputs.ts";
import register from "./document-contents.json" with { type: "json" };
import { placeOf } from "../../engine/program/acts.ts";

type Value = Readonly<Record<string, Json>>;
const TODAY = "2026-12-26";
const idOf = (v: Value, type: string): string => (typeof v["id"] === "string" ? v["id"] : type);
/** A record with fields changed. `null` leaves a field out, as a record without it is stored. */
const withFields = (v: Value, fields: Value): Value => Object.fromEntries(Object.entries({ ...v, ...fields }).filter(([, x]) => x !== null));
const good = (r: RecordHandle): Value => withFields(TEST_INPUTS[r.id] ?? {}, {});
const takenBack = (r: RecordHandle, status: string): Value => withFields(good(r), { ...TAKEN_BACK_WITH[r.id], status });
const facts = (records: ReadonlyMap<RecordHandle, readonly Value[]>): Facts => ({
  today: TODAY, met: new Set(), verdicts: new Map(),
  records: new Map([...records].map(([r, vs]): [string, readonly Rec[]] => [placeOf(r), vs.map((value) => ({ id: idOf(value, r.id), value }))])),
});
/** The records an activity reads, with one of them changed or taken away. */
const read = (s: Specified, but?: { readonly input: Input; readonly as: Value | null }): Map<RecordHandle, readonly Value[]> =>
  new Map(s.inputs.map((i) => [i.record, i !== but?.input ? [good(i.record)] : but.as === null ? [] : [but.as]]));

const person = { drafted_by: { kind: "agent", id: "test-assets-agent" }, approved_by: "Test Person", approved_at: "2026-12-26T09:00:00Z", phase: "beachhead" };
/** The record an activity should leave behind, filled in as the specification says. */
const written = (s: Specified, w: Write, answer: string): Value => {
  const from = s.inputs.filter((i) => i.missing === "waits").map((i) => `${i.record.id}/${idOf(good(i.record), i.record.id)}`);
  if (w.record.id === "request") return {
    id: "test-request", wants: (w.fields["wants"] ?? "").replace("always ", ""), about: "TEST what is asked for", from: s.activity, basis: from, raised: TODAY, status: "requested",
  };
  if (w.record.id === "decision-record") return {
    id: "test-choice", question: "TEST which way", status: "decided", answer, decided_by: "Test Person", due: "2027-03-01", class: (w.fields["class"] ?? "").replace("always ", ""), provenance: person,
    candidates: [answer, "none-of-these"].map((id) => ({ id, label: `TEST ${id}`, why: "TEST what it gains and risks", proposed_by: { kind: "agent", id: "test-assets-agent" } })),
    reasons: from.map((ref) => ({ claim: "TEST what the record shows", kind: "context", citations: [{ ref }] })),
  };
  if (w.record.id === "work-order") return { id: "test-look", kind: "inspection", summary: "TEST look at the TEST solvent", site: "TEST cabinet", reason: "TEST rule 1", due: TODAY, status: "draft" };
  return good(w.record);
};
/** What the business holds once the activity is done, with one written record changed or left out. */
const after = (s: Specified, change?: { readonly write: Write; readonly as: (v: Value) => Value | null }, answer = s.writes.find((w) => w.onlyIf)?.onlyIf?.answer ?? "first-way"): Facts => {
  const held = read(s);
  for (const w of s.writes) {
    if (w.onlyIf && w.onlyIf.answer !== answer) continue;
    const v = written(s, w, answer), kept = change?.write === w ? change.as(v) : v;
    const beside = (held.get(w.record) ?? []).filter((x) => w.act === "create" || idOf(x, "") !== idOf(v, ""));
    held.set(w.record, kept === null ? beside : [...beside, kept]);
  }
  return facts(held);
};
/** A record without the value at a field path, `a[].b` being `b` of every line of `a`. */
const without = (v: Value, path: string): Value => {
  const [head = "", ...rest] = path.split("."), key = head.replace("[]", ""), at = v[key];
  if (rest.length === 0 || at === undefined) return withFields(v, { [key]: null });
  const inner = (x: Json): Json => without(x as Value, rest.join("."));
  return { ...v, [key]: Array.isArray(at) ? at.map(inner) : inner(at) };
};
/** The fields a finished record cannot do without. A line may leave out how it is paid for and what it replaces, and a decision may have no date. */
const MAY_BE_EMPTY = new Set(["capital_lines[].funding", "capital_lines[].replaces", "due", "provenance.approved_by"]);
const accepted = (type: string, v: Value): string | null => { const r = validateValue(`${type}.schema.json`, v); return r.status === 0 ? null : r.stdout; };
const slot = (x: unknown): readonly { readonly record: { readonly id: string } }[] => (isProposed(x) || isVerified(x) ? x.value as never : []);

const silent = register.rows.filter((r) => r.writes.length === 0 && r.activity.split(".").length >= 3).map((r) => r.activity);
test("specification: each activity the register says writes nothing is specified or left with a reason, once", () => {
  assert.deepEqual([...SPECIFIED, ...LEFT].map((s) => s.activity).sort(), [...silent].sort());
});
test("specification: every field it names is one the record type defines", () => {
  const wrong = SPECIFIED.flatMap((s) => [
    ...s.writes.flatMap((w) => Object.keys(w.fields).map((f) => ({ type: w.record.id, f }))),
    ...s.inputs.flatMap((i) => [...i.restarts, ...Object.keys(i.poor.fields)].map((f) => ({ type: i.record.id, f }))),
  ].filter(({ type, f }) => !schemaHasPath(readSchema(type) as never, parseFieldPath(f) ?? [])).map(({ type, f }) => `${s.activity}: ${type}.${f}`));
  assert.deepEqual(wrong, []);
});
test("specification: every record in it, good, poor, taken back or written, is one the validator takes", () => {
  const wrong = SPECIFIED.flatMap((s) => [
    ...s.inputs.flatMap((i) => [good(i.record), withFields(good(i.record), i.poor.fields), ...(i.takenBack ? [takenBack(i.record, i.takenBack)] : [])].map((v) => [i.record.id, v] as const)),
    ...s.writes.map((w) => [w.record.id, written(s, w, w.onlyIf?.answer ?? "first-way")] as const),
    ...(s.nothingWhen ? [[s.nothingWhen.record.id, withFields(good(s.nothingWhen.record), s.nothingWhen.fields)] as const] : []),
  ].flatMap(([type, v]) => { const no = accepted(type, v); return no === null ? [] : [`${s.activity} ${type}: ${no}`]; }));
  assert.deepEqual(wrong, []);
});
test("specification: an activity writes only a record Assets owns, a decision or a request", () => {
  assert.deepEqual(SPECIFIED.flatMap((s) => s.writes.filter((w) => w.record.function !== "assets" && !["request", "decision-record"].includes(w.record.id)).map((w) => `${s.activity} ${w.record.id}`)), []);
});

for (const s of SPECIFIED) test(`${s.activity}: ${s.inOneSentence}`, () => {
  const wrong: string[] = [], no = (is: boolean, why: string): void => { if (!is) wrong.push(why); };
  const element = elements.find((e) => e.id === s.activity), program = programs.find((p) => p.id === s.process);
  assert.ok(element, "the element exists"); assert.ok(program, "its process has a program");
  const activity = program.activities[s.activity];
  for (const w of s.writes) no(slot(element.outputs).some((o) => o.record.id === w.record.id), `the element does not list ${w.record.id} as an output`);
  for (const i of s.inputs) no(slot(element.inputs).some((x) => x.record.id === i.record.id), `the element does not list ${i.record.id} as an input`);
  for (const i of s.inputs) no((program.triggers ?? []).some((t) => t.kind === "record-state" && t.type.id === i.record.id), `a change to ${i.record.id} does not start the process again`);
  if (!activity) { no(false, "the process has no such activity"); assert.deepEqual(wrong, []); return; }

  const opens = (but?: Parameters<typeof read>[1]): boolean => activity.entry.holds(facts(read(s, but)));
  no(opens(), "it does not begin with every input there and good");
  for (const i of s.inputs) {
    no(opens({ input: i, as: null }) === (i.missing === "goes on"), `with no ${i.record.id} it should be: ${i.missing}`);
    no(opens({ input: i, as: withFields(good(i.record), i.poor.fields) }) === (i.poor.does === "goes on"), `with a ${i.record.id} where ${i.poor.when} it should be: ${i.poor.does}`);
    if (i.takenBack) no(opens({ input: i, as: takenBack(i.record, i.takenBack) }) === (i.missing === "goes on"), `with a ${i.record.id} that was taken back it should be: ${i.missing}`);
  }

  const done = (f: Facts): boolean => activity.exit.check(f).ok;
  no(done(after(s)), "it is not done once every record it should write is there");
  for (const w of s.writes) {
    no(!done(after(s, { write: w, as: (v) => (w.act === "create" ? null : without(v, (Object.keys(w.fields)[0] ?? "").split("[]")[0] ?? "")) })), `it is done with no ${w.record.id} written`);
    // A field the schema itself demands is the door's to refuse, so the exit check answers only for the others.
    const mine = Object.keys(w.fields).filter((f) => !MAY_BE_EMPTY.has(f) && accepted(w.record.id, without(written(s, w, "first-way"), f)) === null);
    for (const f of mine) no(!done(after(s, { write: w, as: (v) => without(v, f) })), `it is done though ${w.record.id}.${f} is empty`);
    if (w.record.id === "request") {
      no(!done(after(s, { write: w, as: (v) => ({ ...v, from: "1.1.1.1" }) })), "it takes another activity's request for its own");
      no(!done(after(s, { write: w, as: (v) => ({ ...v, basis: ["goal/test-no-such-record"] }) })), "it takes a request that rests on a record nobody holds");
    }
    if (w.record.id === "decision-record") {
      no(!done(after(s, { write: w, as: (v) => ({ ...without(v, "answer"), status: "open" }) })), "it is done while the decision is still open");
      no(!done(after(s, { write: w, as: (v) => without(v, "provenance.approved_by") })), "it takes a decision that names no person");
    }
    if (w.onlyIf) no(done(after(s, undefined, w.onlyIf.otherwise)), `it waits for a ${w.record.id} though the answer is ${w.onlyIf.otherwise}`);
  }
  if (s.nothingWhen) {
    const { record, fields } = s.nothingWhen, input = s.inputs.find((i) => i.record === record);
    no(done(facts(read(s, input && { input, as: withFields(good(record), fields) }))), `it is not done with nothing written when ${s.nothingWhen.says}`);
  }
  assert.deepEqual(wrong, []);
});
