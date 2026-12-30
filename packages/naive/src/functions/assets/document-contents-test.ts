// Assets' register against filled records: every field the register says holds something takes a real value on a record the
// validator accepts, and every field of the twenty-three types refuses a value of the wrong shape.
//   node packages/naive/src/functions/assets/document-contents-test.ts
import { readFileSync } from "node:fs";
import { splitField, type Register } from "../../checks/check-document-contents.ts";
import { readSchema } from "../../records/index.ts";
import { type Json, validateValue } from "../../records/validate.ts";
import { everyRecord } from "./run-silent-activity-for-tests.ts";
import { SPECIFIED } from "./silent-activities.ts";
import { TEST_RECORDS } from "./test-records.ts";

type Shape = { readonly properties?: Readonly<Record<string, Shape>>; readonly items?: Shape; readonly type?: string | readonly string[] };
type Step = string | number;

const register = JSON.parse(readFileSync(new URL("./document-contents.json", import.meta.url), "utf8")) as Register;
const shapeOf = (type: string) => readSchema(type) as Shape;
/** The bookkeeping every record carries, which no document is made of. */
const BOOKKEEPING = new Set(["venture", "$schema"]);

let pass = 0, fail = 0;
const ok = (what: string, wrong: readonly string[]) => {
  if (wrong.length === 0) { pass++; console.log(`ok ${pass + fail} - ${what}`); }
  else { fail++; console.log(`not ok ${pass + fail} - ${what}`); for (const w of wrong) console.log(`  ${w}`); }
};

/** Every place in the schema, as steps into the test record: a list is entered at its first line. */
const placesIn = (shape: Shape, at: readonly Step[] = []): (readonly Step[])[] =>
  Object.entries(shape.properties ?? {}).filter(([k]) => at.length > 0 || !BOOKKEEPING.has(k)).flatMap(([k, s]) => {
    const here = [...at, k];
    return s.items ? [here, ...placesIn(s.items, [...here, 0])] : [here, ...placesIn(s, here)];
  });
const valueAt = (value: Json, steps: readonly Step[]): Json | undefined =>
  steps.reduce<Json | undefined>((v, s) => (v !== null && typeof v === "object" ? (v as Readonly<Record<Step, Json>>)[s] : undefined), value);
/** A copy of the record with one place changed. */
const changed = (value: Json, steps: readonly Step[], to: Json): Json => {
  const [first, ...rest] = steps;
  if (first === undefined) return to;
  if (Array.isArray(value)) return value.map((v, i) => (i === first ? changed(v, rest, to) : v));
  const from = value as { readonly [k: string]: Json };
  return { ...from, [first]: changed(from[first] ?? null, rest, to) };
};
const verdict = (type: string, value: Json) => validateValue(`${type}.schema.json`, value);
const accepted = (type: string, value: Json) => verdict(type, value).status === 0;
/** A field path of the register as steps, `a[].b` being the `b` of the first line of `a`. */
const stepsOf = (path: string): Step[] => path.split(".").flatMap((p): Step[] => (p.endsWith("[]") ? [p.slice(0, -2), 0] : [p]));

const types = Object.keys(TEST_RECORDS);
ok("each filled record is accepted by the validator", types.filter((t) => !accepted(t, TEST_RECORDS[t] ?? {})).map((t) => `${t}: ${verdict(t, TEST_RECORDS[t] ?? {}).stdout}`));
ok("the filled records use every field of the twenty-three types", types.flatMap((t) =>
  placesIn(shapeOf(t)).filter((p) => valueAt(TEST_RECORDS[t] ?? {}, p) === undefined).map((p) => `${t}.${p.join(".")} has no value`)));

// A number where words or an object belong, and an object everywhere else: no field of these types takes both.
const wrongFor = (value: Json | undefined): Json => (typeof value === "object" ? 7 : { wrong: true });
ok("every field refuses a value of the wrong shape", types.flatMap((t) =>
  placesIn(shapeOf(t)).filter((p) => accepted(t, changed(TEST_RECORDS[t] ?? {}, p, wrongFor(valueAt(TEST_RECORDS[t] ?? {}, p))))).map((p) => `${t}.${p.join(".")} took it`)));
ok("no record and no line inside one takes a field its schema does not name", types.flatMap((t) => {
  const inside = placesIn(shapeOf(t)).map((p) => (Array.isArray(valueAt(TEST_RECORDS[t] ?? {}, p)) ? [...p, 0] : p));
  return [[], ...inside].filter((p) => { const v = valueAt(TEST_RECORDS[t] ?? {}, p); return v !== null && typeof v === "object" && !Array.isArray(v); })
    .filter((p) => accepted(t, changed(TEST_RECORDS[t] ?? {}, [...p, "not_a_field"], "TEST"))).map((p) => `${t}.${p.join(".")} took not_a_field`);
}));

const named = register.rows.flatMap((r) => r.contents.flatMap((c) => c.fields.map((f) => ({ f, at: `${r.activity} ${c.item}`, held: c.state === "held" }))));
ok("every field the register names on a record Assets owns has a value there", named.flatMap(({ f, at }) => {
  const s = splitField(f), record = s && TEST_RECORDS[s.type];
  return s && record && valueAt(record, stepsOf(s.path)) === undefined ? [`${at}: ${f} is empty`] : [];
}));
/** A decision the activity's own run leaves, once a person has answered it. No function owns a decision, so it is no record of Assets. */
const answered = (activity: string): readonly Json[] => { const s = SPECIFIED.find((x) => x.activity === activity); return s ? everyRecord(s).filter(([t, v]) => t === "decision-record" && v["status"] === "decided").map(([, v]) => v as Json) : []; };
ok("every item the register calls held is held on a record Assets owns, or on a decision a run of that activity leaves", named.filter((n) => {
  const s = splitField(n.f);
  return n.held && !TEST_RECORDS[s?.type ?? ""] && !(s?.type === "decision-record" && answered(n.at.split(" ")[0] ?? "").some((v) => valueAt(v, stepsOf(s.path)) !== undefined));
}).map((n) => `${n.at}: ${n.f}`));

console.log(`${pass} pass, ${fail} fail; ${named.length} fields named by ${register.rows.length} documents`);
if (fail > 0) process.exitCode = 1;
