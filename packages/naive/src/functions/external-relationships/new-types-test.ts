// The new record types this function's documents need (new-types.ts), as acceptance tests.
//   node packages/naive/src/functions/external-relationships/new-types-test.ts
//
// The first part holds the specification to the register, the data model and the schemas, and it passes. The second runs
// the acceptance check on a world made from the specification itself, right and then broken one way at a time, so it is
// known that a right build passes and a wrong one is caught. The third runs it on the repository as it is, and fails for
// each new type until a person has agreed it and it is built.
//
// Real: the schemas, the data model, the elements and the register. Every record below is a test value.

import { definesPath, type Item, type Register } from "../../checks/check-document-contents.ts";
import { readJson } from "../../core/effect/fs.ts";
import { runSync } from "../../core/effect/run.ts";
import { readDataModel, readSchema } from "../../records/index.ts";
import { validateValue } from "../../records/validate.ts";
import { elements as riskElements } from "../risk-and-compliance/elements.ts";
import { elements } from "./elements.ts";
import { CHOICES, ELSEWHERE, NEW_TYPES, NOT_A_TYPE, type NewType } from "./new-types.ts";

type Json = Readonly<Record<string, unknown>>;

/** What the acceptance check looks at: the repository, or a sample. */
type World = {
  /** The data category and the lifecycle the function's own record-types.json gives a type, or null when it has none. */
  readonly type: (_id: string) => { readonly data: string; readonly lifecycle: string | null; readonly required: readonly string[] } | null;
  readonly defines: (_id: string, _path: string) => boolean;
  /** What the schema says is wrong with a record. */
  readonly wrongIn: (_id: string, _value: Json) => readonly string[];
  /** The types an activity's element writes that exist, leaving out one it only names as owed. */
  readonly writes: (_activity: string) => readonly string[];
  readonly content: (_activity: string, _item: string) => Item | undefined;
};

const usd = (value: number): Json => ({ value, currency: "USD" });

/** One right record of each type, every required field in it, with a value for each field a content below is closed by. */
const EXAMPLES: Readonly<Record<string, Json>> = {
  "relationship-assessment": { id: "assessment-1", relationship: "relationship-1", assessed_on: "2027-03-01", assessed_by: "person-a", influence: "high", can_help: "Test help", can_harm: "Test harm", standing: "weak", shown_by: ["operations/meetings/meeting-1"], meets_purpose: "partly", works: ["Test strength"], gaps: ["Test gap"], signs: [{ sign: "Test sign", seen: false }], takes: { people: "person-a", hours: 4, cost: usd(100) } },
  "engagement-program": { id: "program-1", status: "draft", relationship: "relationship-1", purpose: "Test purpose", signs: ["Test sign"], opening: { by: "person-a", through: "party-1" }, steps: [{ id: "first", means: "meeting", purpose: "Test contact", by: "person-a", planned_for: "2027-04-01", prepare: ["Test paper"], answer: "Test answer", answer_by: "2027-04-15" }], spacing: { wait: "P30D", set_by: "person-a" }, most_contacts: { count: 3, set_by: "person-a" } },
  "advice-given": { id: "advice-1", status: "open", question: "Test question?", relationship: "relationship-1", advisor: "person-b", knows: "Test knowledge", told: "Test facts", keep_private: "Test secret", stake: "Nothing to gain", said: "Test advice", differs: [{ advice: "advice-2", how: "Test difference" }], heard_on: "2027-03-01", heard_in: "operations/meetings/meeting-1", ask_again_on: "2027-06-01", done: "Test use" },
  "interest-declaration": { id: "interest-1", status: "open", person: "party-1", capacity: "outside-counsel", matter: "relationships/matters/matter-1", interest: "Test interest", whose: "another-client", declared_on: "2027-03-01", handled_by: "consent-in-writing", reason: "Test reason", answered_by: "person-a" },
  "matter-budget": { id: "matter-1-v1", status: "draft", matter: "matter-1", from: "party-1", version: 1, sent_on: "2027-03-01", plan: "Test plan", expected_result: "Test result", stages: [{ name: "Test stage", task_code: "L110", hours: 10, cost: usd(3000), expenses: [{ what: "Test expert", amount: usd(500) }], by: "2027-05-01" }], rates: [{ who: "Test partner", rate: usd(300) }], assumptions: ["Test guess"], finance_found: "Test finding", serves: [{ function: "finance", backs: true }], questions: ["Test question?"], change_rule: "Test rule", document: "artifact-1" },
  "counsel-work": { id: "work-1", status: "open", matter: "matter-1", from: "party-1", kind: "status-report", asked: "Test request", asked_on: "2027-03-01", due: "2027-03-15", received_on: "2027-03-14", stands: "Test standing", next: "Test next step", choices: [{ choice: "Test choice", by: "2027-04-01" }], likely_end: "Test end", could_cost: usd(9000), unbilled: usd(700), next_cost: usd(1200), check_found: "Test finding", document: "artifact-1", readers: ["person-a"] },
  "ip-use": { id: "use-1", status: "open", right: "mark-1", used_by: "Test user", party: "party-1", where: "Test place", since: "2027-01-01", found_on: "2027-03-01", found_by: "person-a", searched: "Test register", allowed: "not-allowed", licence: "licence-1", terms_kept: "unknown", done: "Test step", matter: "matter-1" },
};

const without = (value: Json, field: string): Json => Object.fromEntries(Object.entries(value).filter(([k]) => k !== field));

/** What is missing before one new type is there and its contents are closed. Empty when it is done. */
const missing = (t: NewType, w: World): string[] => {
  const got = w.type(t.id);
  if (!got) return [`no record type ${t.id} exists`];
  const example = EXAMPLES[t.id]!, out: string[] = [];
  if (got.data !== t.data) out.push(`its class is ${got.data}, not ${t.data}`);
  if (got.lifecycle !== t.lifecycle) out.push(`its lifecycle is ${String(got.lifecycle)}, not ${String(t.lifecycle)}`);
  out.push(...t.required.filter((f) => !got.required.includes(f)).map((f) => `it does not require ${f}`));
  out.push(...Object.keys(t.fields).filter((f) => !w.defines(t.id, f)).map((f) => `its schema has no ${f}`));
  out.push(...w.wrongIn(t.id, example).map((p) => `it refuses a right record: ${p}`));
  out.push(...t.required.filter((f) => !w.wrongIn(t.id, without(example, f)).length).map((f) => `it takes a record with no ${f}`));
  if (!w.wrongIn(t.id, { ...example, not_a_field: "x" }).length) out.push("it takes a field nobody defined");
  out.push(...t.writers.filter((a) => !w.writes(a).includes(t.id)).map((a) => `${a} does not write it`));
  for (const c of t.closes) {
    const item = w.content(c.activity, c.item), at = `${c.activity} "${c.item}"`;
    if (c.as === "named") { if (item?.holder !== t.id) out.push(`${at} does not name it as its holder`); continue; }
    if (item?.state !== "held" && item?.state !== c.as) out.push(`${at} is ${item?.state ?? "not in the register"}, not ${c.as}`);
    out.push(...c.fields.filter((f) => !item?.fields.includes(`${t.id}.${f}`)).map((f) => `${at} is not held by ${f}`));
  }
  return out;
};

let failed = 0;
const expect = (name: string, wrong: readonly string[]): void => {
  console.log(`${wrong.length ? "FAIL" : "pass"}  ${name}${wrong.length ? `: ${wrong.slice(0, 4).join("; ")}${wrong.length > 4 ? `; and ${wrong.length - 4} more` : ""}` : ""}`);
  if (wrong.length) failed++;
};

const register = runSync(readJson(new URL("./document-contents.json", import.meta.url).pathname)) as Register;
const ownTypes = (runSync(readJson(new URL("./record-types.json", import.meta.url).pathname)) as { readonly types: readonly { readonly id: string; readonly data: string; readonly lifecycle: string | null; readonly required: readonly string[] }[] }).types;
const onMain = new Set(readDataModel().records.map((r) => r.id));
const contentOf = (activity: string, item: string): Item | undefined => register.rows.find((r) => r.activity === activity)?.contents.find((i) => i.item === item);

// ---- The specification, held to the register, the data model and the schemas.
const decided = [...NEW_TYPES.map((t) => t.id), ...Object.keys(NOT_A_TYPE), ...Object.keys(CHOICES), ...Object.keys(ELSEWHERE)];
const drafted = [...new Set(register.rows.flatMap((r) => r.contents.flatMap((i) => [...(i.note ?? "").matchAll(/([a-z]+(?:-[a-z]+)+)(?: of kind [a-z-]+)?, drafted/g)].map((m) => m[1]!))))].toSorted();
expect(`each of the ${drafted.length} drafted types the register names is judged, once`, [
  ...drafted.filter((d) => !decided.includes(d)).map((d) => `${d} is not judged`),
  ...decided.filter((d, i) => decided.indexOf(d) !== i).map((d) => `${d} is judged twice`),
]);
expect("every content a new type closes is in the register, word for word, and closed by one type", (() => {
  const all = NEW_TYPES.flatMap((t) => t.closes.map((c) => ({ ...c, type: t.id }))), keys = all.map((c) => `${c.activity} "${c.item}"`);
  return [
    ...all.filter((c) => !contentOf(c.activity, c.item)).map((c) => `${c.activity} "${c.item}" is not in the register`),
    ...keys.filter((k, i) => keys.indexOf(k) !== i).map((k) => `${k} is closed twice`),
  ];
})());
expect("a content is held only by a type its own activity writes, through a field the type has", NEW_TYPES.flatMap((t) => t.closes.flatMap((c) => [
  ...((c.as === "named") === t.writers.includes(c.activity) ? [`${t.id} ${c.as === "named" ? "is only named for" : "is held for"} ${c.activity}, which ${c.as === "named" ? "writes it" : "does not write it"}`] : []),
  ...c.fields.filter((f) => !(f in t.fields)).map((f) => `${t.id} has no ${f}`),
])));
expect("every required field is a field, and every new type has a record to try it on that fills every field", NEW_TYPES.flatMap((t) => {
  const has = (v: unknown, path: readonly string[]): boolean => path.length === 0 ? v !== undefined : typeof v === "object" && v !== null && (path[0]!.endsWith("[]")
    ? ((v as Json)[path[0]!.slice(0, -2)] as readonly unknown[] | undefined)?.some((x) => has(x, path.slice(1))) ?? false
    : has((v as Json)[path[0]!], path.slice(1)));
  return [
    ...t.required.filter((f) => !Object.keys(t.fields).some((k) => k.split(/[.[]/)[0] === f)).map((f) => `${t.id} requires ${f}, which is no field`),
    ...Object.keys(t.fields).filter((f) => !has(EXAMPLES[t.id], f.split("."))).map((f) => `the record of ${t.id} has no ${f}`),
  ];
}));
expect("every type said to come near one is on main, and still lacks what it is said to lack", NEW_TYPES.flatMap((t) => Object.entries(t.near).flatMap(([id, n]) => [
  ...(onMain.has(id) ? [] : [`${id} is not on main`]),
  ...(definesPath(id, n.lacks) ? [`${id} has ${n.lacks} now, so ${t.id} may not be needed`] : []),
])));
expect("every part of a draft that is no type is held by a field that exists", Object.entries(NOT_A_TYPE).flatMap(([id, n]) => Object.entries(n.heldBy).filter(([, f]) => !definesPath(f.slice(0, f.indexOf(".")), f.slice(f.indexOf(".") + 1))).map(([part, f]) => `${id}: ${part} is not held by ${f}`)));
expect("no type that waits on a person, on another function or on no need is on main already", [...Object.keys(NOT_A_TYPE), ...Object.keys(CHOICES), ...Object.keys(ELSEWHERE)].filter((d) => onMain.has(d)).map((d) => `${d} is on main, so this page is out of date`));

// ---- The acceptance check itself, on a world where every type is built right, and on that world broken one way at a time.
const right = (t: NewType): World => ({
  type: () => ({ data: t.data, lifecycle: t.lifecycle, required: t.required }),
  defines: (_, path) => path in t.fields,
  wrongIn: (_, v) => [...t.required.filter((f) => !(f in v)).map((f) => `no ${f}`), ...("not_a_field" in v ? ["not_a_field"] : [])],
  writes: (a) => t.writers.includes(a) ? [t.id] : [],
  content: (activity, item) => {
    const c = t.closes.find((x) => x.activity === activity && x.item === item);
    if (!c) return undefined;
    return c.as === "named" ? { item, state: "absent", fields: [], fix: "other-record", holder: t.id, note: "" } : { item, state: c.as, fields: c.fields.map((f) => `${t.id}.${f}`), fix: c.as === "held" ? null : "add-field", note: "" };
  },
});
expect("a build that does what the specification says passes, for every type", NEW_TYPES.flatMap((t) => missing(t, right(t)).map((m) => `${t.id}: ${m}`)));
const caught = (name: string, broken: (_t: NewType, _w: World) => World, words: RegExp): void =>
  expect(name, NEW_TYPES.filter((t) => !missing(t, broken(t, right(t))).some((m) => words.test(m))).map((t) => `not caught for ${t.id}`));
caught("a type in the wrong class is caught", (_, w) => ({ ...w, type: (id) => ({ ...w.type(id)!, data: "reference" }) }), /its class is reference/);
caught("a type with another lifecycle is caught", (_, w) => ({ ...w, type: (id) => ({ ...w.type(id)!, lifecycle: "register" }) }), /its lifecycle is register/);
caught("a schema that lacks one field is caught", (t, w) => ({ ...w, defines: (id, p) => p !== Object.keys(t.fields).at(-1) && w.defines(id, p) }), /its schema has no/);
caught("a schema that takes a record with a required field left out is caught", (_, w) => ({ ...w, wrongIn: () => [] }), /it takes a record with no/);
caught("a type one of its writers does not write is caught", (t, w) => ({ ...w, writes: (a) => a === t.writers.at(-1) ? [] : w.writes(a) }), /does not write it/);
caught("a content the register still calls absent, with no holder, is caught", (t, w) => ({ ...w, content: (a, i) => i === t.closes[0].item ? { item: i, state: "absent", fields: [], fix: "other-record", holder: null, note: "" } : w.content(a, i) }), /is absent, not|does not name it as its holder/);

// ---- The repository as it is. Each fails until the type is agreed and built.
const outputs = (activity: string): readonly string[] => {
  const e = [...elements, ...riskElements].find((x) => x.id === activity);
  if (!e || !("value" in e.outputs) || !Array.isArray(e.outputs.value)) return [];
  return (e.outputs.value as readonly { readonly record?: { readonly id: string; readonly owed?: string } }[]).flatMap((o) => o.record && o.record.owed === undefined ? [o.record.id] : []);
};
const repository: World = {
  type: (id) => ownTypes.find((t) => t.id === id) ?? null,
  defines: definesPath,
  wrongIn: (id, value) => {
    try { readSchema(id); } catch { return ["it has no schema"]; }
    const got = validateValue(`${id}.schema.json`, value);
    return got.status === 0 ? [] : [(got.stdout || got.stderr).trim()];
  },
  writes: outputs,
  content: contentOf,
};
for (const t of NEW_TYPES) expect(`${t.id} is a record type, written by ${t.writers.join(", ")}, and closes ${t.closes.length} content${t.closes.length === 1 ? "" : "s"}`, missing(t, repository));

process.exit(failed ? 1 : 0);
