// The new record types this function's documents need (new-types.ts, new-types.json), held to the register, the data model
// and the schemas, and the acceptance check held to builds made up here. It passes today, and has to.
//   node packages/naive/src/functions/external-relationships/new-types-test.ts
//
// A right build passes the check, and each wrong one is caught, for every type. Every record below is a test value.

import { definesPath } from "../../checks/check-document-contents.ts";
import { schemaHasPath } from "../../core/field-path.ts";
import { PACKAGE_FUNCTION } from "../../core/venture-paths.ts";
import { readDataModel } from "../../records/index.ts";
import { catalogProblems, dataModelEntryOf, schemaOf, type CatalogEntry } from "../../records/record-catalog.ts";
import { Validator, registryOf, type Json as Value, type Schema } from "../../records/validate.ts";
import { contentOf, entries, entryOf, expect, finish, missing, register, shapes, type Build } from "./new-types-for-tests.ts";
import { LATER, ELSEWHERE, NEW_TYPES, NOT_A_TYPE, type NewType } from "./new-types.ts";

type Json = Readonly<Record<string, unknown>>;
const usd = (value: number): Json => ({ value, currency: "USD" });

/** One right record of each type, every required field in it, with a value for each field a content below is closed by. */
const EXAMPLES: Readonly<Record<string, Json>> = {
  "relationship-assessment": { id: "assessment-1", relationship: "relationship-1", assessed_on: "2027-03-01", assessed_by: "person-a", influence: "high", can_help: "Test help", can_harm: "Test harm", standing: "weak", shown_by: ["operations/meetings/meeting-1"], meets_purpose: "partly", works: ["Test strength"], gaps: ["Test gap"], signs: [{ sign: "Test sign", seen: false }], takes: { people: "person-a", hours: 4, cost: usd(100) } },
  "engagement-program": { id: "program-1", replaces: "program-0", status: "draft", relationship: "relationship-1", purpose: "Test purpose", signs: ["Test sign"], opening: { by: "person-a", through: "party-1" }, steps: [{ id: "first", means: "meeting", purpose: "Test contact", by: "person-a", planned_for: "2027-04-01", prepare: ["Test paper"], answer: "Test answer", answer_by: "2027-04-15" }], spacing: { wait: "P30D", set_by: "person-a" }, most_contacts: { count: 3, set_by: "person-a" } },
  "advice-given": { id: "advice-1", status: "open", question: "Test question?", relationship: "relationship-1", advisor: "person-b", knows: "Test knowledge", told: "Test facts", keep_private: "Test secret", stake: "Nothing to gain", said: "Test advice", differs: [{ advice: "advice-2", how: "Test difference" }], heard_on: "2027-03-01", heard_in: "operations/meetings/meeting-1", ask_again_on: "2027-06-01", done: "Test use" },
  "interest-declaration": { id: "interest-1", status: "open", person: "party-1", capacity: "outside-counsel", matter: "relationships/matters/matter-1", interest: "Test interest", whose: "another-client", declared_on: "2027-03-01", handled_by: "consent-in-writing", reason: "Test reason", answered_by: "person-a" },
  "matter-budget": { id: "matter-1-v1", replaces: "matter-1-v0", status: "draft", matter: "matter-1", from: "party-1", version: 1, sent_on: "2027-03-01", plan: "Test plan", expected_result: "Test result", stages: [{ name: "Test stage", task_code: "L110", hours: 10, cost: usd(3000), expenses: [{ what: "Test expert", amount: usd(500) }], by: "2027-05-01" }], rates: [{ who: "Test partner", rate: usd(300) }], assumptions: ["Test guess"], finance_found: "Test finding", serves: [{ function: "finance", backs: true }], questions: ["Test question?"], change_rule: "Test rule", document: "artifact-1" },
  "counsel-work": { id: "work-1", status: "open", matter: "matter-1", from: "party-1", kind: "status-report", asked: "Test request", asked_on: "2027-03-01", due: "2027-03-15", received_on: "2027-03-14", stands: "Test standing", next: "Test next step", choices: [{ choice: "Test choice", by: "2027-04-01" }], likely_end: "Test end", could_cost: usd(9000), unbilled: usd(700), next_cost: usd(1200), check_found: "Test finding", document: "artifact-1", readers: ["person-a"] },
  "ip-use": { id: "use-1", status: "open", right: "mark-1", used_by: "Test user", party: "party-1", where: "Test place", since: "2027-01-01", found_on: "2027-03-01", found_by: "person-a", searched: "Test register", allowed: "not-allowed", licence: "licence-1", terms_kept: "unknown", done: "Test step", matter: "matter-1" },
};


const without = (value: Json, field: string): Json => Object.fromEntries(Object.entries(value).filter(([k]) => k !== field));
const onMain = new Set(readDataModel().records.map((r) => r.id));

// ---- The specification, held to the register, the data model and the schemas.
const decided = [...NEW_TYPES.map((t) => t.id), ...Object.keys(NOT_A_TYPE), ...Object.keys(LATER), ...Object.keys(ELSEWHERE)];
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
  ...c.fields.filter((f) => !schemaHasPath(schemaOf(entryOf(t.id), shapes), f)).map((f) => `${t.id} has no ${f}`),
])));
const all: Readonly<Record<string, Schema>> = Object.fromEntries(entries.map((e) => [e.id, schemaOf(e, shapes) as Schema]));
const validator = new Validator(new Map([...registryOf(), ...Object.values(all).map((s) => [(s as { readonly $id: string }).$id, s] as const)]));
const refused = (id: string, value: unknown): readonly string[] => validator.validate(value as Value, all[id]!, `${id}.schema.json`).map((f) => `${f.path} ${f.message}`);
/** Every way to break a record by one step: a field left out, one of another type, one nobody defined, and the same inside each object and list. */
const broken = (v: Json, at = ""): readonly (readonly [string, Json])[] => [
  [`${at}not_a_field added`, { ...v, not_a_field: "x" }],
  ...Object.entries(v).flatMap(([k, x]): readonly (readonly [string, Json])[] => [
    [`${at}${k} as another type`, { ...v, [k]: typeof x === "string" ? 7 : "seven" }],
    ...(Array.isArray(x) ? (typeof x[0] === "object" ? broken(x[0] as Json, `${at}${k}[].`).map(([n, y]) => [n, { ...v, [k]: [y] }] as const) : [[`${at}${k}[] as another type`, { ...v, [k]: [7] }] as const])
      : typeof x === "object" && x !== null ? broken(x as Json, `${at}${k}.`).map(([n, y]) => [n, { ...v, [k]: y }] as const) : []),
  ]),
];
expect("every type passes the catalog's own rules, and is on this page", [
  ...NEW_TYPES.flatMap((t) => catalogProblems({ function: t.owner ?? "shared", types: [entryOf(t.id)] }, shapes, new Set([...onMain, ...entries.map((e) => e.id)]), (folder) => PACKAGE_FUNCTION[folder.split("/")[0] ?? ""] ?? null)),
  ...entries.filter((e) => !NEW_TYPES.some((t) => t.id === e.id)).map((e) => `${e.id} is in new-types.json and not on this page`),
]);
expect("a right record fills every field and is taken, and the same record broken by one step is refused", entries.flatMap((e) => {
  const example = EXAMPLES[e.id]!;
  return [
    ...refused(e.id, example).map((p) => `${e.id} refuses a right record: ${p}`),
    ...Object.keys(e.properties).filter((f) => !(f in example)).map((f) => `the record of ${e.id} has no ${f}`),
    ...e.required!.filter((f) => !refused(e.id, without(example, f)).length).map((f) => `${e.id} takes a record with no ${f}`),
    ...broken(example).filter(([, v]) => !refused(e.id, v).length).map(([n]) => `${e.id} takes ${n}`),
  ];
}));
expect("every field said to be added, and every field that refers to a record, is in the type", NEW_TYPES.flatMap((t) => [...t.added, ...(entryOf(t.id).refs ?? []).map((r) => r.field)].filter((f) => !schemaHasPath(schemaOf(entryOf(t.id), shapes), f)).map((f) => `${t.id} has no ${f}`)));
expect("every type said to come near one is on main, and still lacks what it is said to lack", NEW_TYPES.flatMap((t) => Object.entries(t.near).flatMap(([id, n]) => [
  ...(onMain.has(id) ? [] : [`${id} is not on main`]),
  ...(definesPath(id, n.lacks) ? [`${id} has ${n.lacks} now, so ${t.id} may not be needed`] : []),
])));
expect("every part of a draft that is no type is held by a field that exists", Object.entries(NOT_A_TYPE).flatMap(([id, n]) => Object.entries(n.heldBy).filter(([, f]) => !definesPath(f.slice(0, f.indexOf(".")), f.slice(f.indexOf(".") + 1))).map(([part, f]) => `${id}: ${part} is not held by ${f}`)));
expect("no draft that fails the rule or waits on a person is on main already", [...Object.keys(NOT_A_TYPE), ...Object.keys(LATER)].filter((d) => onMain.has(d)).map((d) => `${d} is on main, so this page is out of date`));


// ---- The acceptance check itself: a right build passes it, and each wrong one is caught, for every type.
const built = (t: NewType, e: CatalogEntry = entryOf(t.id)): Build => ({
  model: () => dataModelEntryOf(e, t.owner, "function"),
  schema: () => schemaOf(e, shapes),
  writes: (a) => t.writers.includes(a) ? [t.id] : [],
  content: (activity, item) => {
    const c = t.closes.find((x) => x.activity === activity && x.item === item);
    if (!c) return undefined;
    return c.as === "named" ? { item, state: "absent", fields: [], fix: "other-record", holder: t.id, note: "" } : { item, state: c.as, fields: c.fields.map((f) => `${t.id}.${f}`), fix: c.as === "held" ? null : "add-field", note: "" };
  },
});
expect("a right build passes, for every type", NEW_TYPES.flatMap((t) => missing(t, built(t)).map((m) => `${t.id}: ${m}`)));

type Entry = { -readonly [K in keyof CatalogEntry]: CatalogEntry[K] };
/** A build of a changed copy of the agreed type. */
const changed = (change: (_e: Entry) => void) => (t: NewType): Build => { const e = structuredClone(entryOf(t.id)) as Entry; change(e); return built(t, e); };
const described = (v: unknown): string => String((v as { readonly description?: string }).description);
const WRONG: readonly (readonly [string, (_t: NewType) => Build])[] = [
  ["whose fields take anything", changed((e) => { e.properties = Object.fromEntries(Object.entries(e.properties).map(([k, v]) => [k, { description: described(v) }])); })],
  ["whose lists of choices are open words", changed((e) => { e.properties = JSON.parse(JSON.stringify(e.properties).replaceAll(/"enum":\[[^\]]*\]/g, '"type":"string"')); if (!JSON.stringify(entryOf(e.id).properties).includes('"enum"')) e.required = []; })],
  ["that no longer requires one field", changed((e) => { e.required = e.required!.slice(0, -1); })],
  ["with one field left out", changed((e) => { e.properties = Object.fromEntries(Object.entries(e.properties).slice(0, -1)); })],
  ["with one field nobody agreed", changed((e) => { e.properties = { ...e.properties, extra: { type: "string" } }; })],
  ["in another class", changed((e) => { e.data = e.data === "master" ? "transactional" : "master"; })],
  ["with another lifecycle", changed((e) => { e.lifecycle = "register"; })],
  ["with one reference too many", changed((e) => { e.refs = [...e.refs ?? [], { field: Object.keys(e.properties)[0]!, to: "party" }]; })],
  ["kept in another folder", changed((e) => { e.folder = "elsewhere"; })],
  ["owned by another function", (t) => ({ ...built(t), model: () => dataModelEntryOf(entryOf(t.id), "finance", "function") })],
  ["that one of its writers does not write", (t) => ({ ...built(t), writes: (a) => a === t.writers.at(-1) ? [] : built(t).writes(a) })],
  ["whose last content the register still calls absent, with no holder", (t) => ({ ...built(t), content: (a, i) => i === t.closes.at(-1)!.item ? { item: i, state: "absent", fields: [], fix: "other-record", holder: null, note: "" } : built(t).content(a, i) })],
];
for (const [name, wrong] of WRONG) expect(`a build ${name} is caught`, NEW_TYPES.filter((t) => !missing(t, wrong(t)).length).map((t) => `not caught for ${t.id}`));
expect("a build without one of its references is caught", NEW_TYPES.filter((t) => entryOf(t.id).refs?.length && !missing(t, changed((e) => { e.refs = e.refs!.slice(1); })(t)).length).map((t) => `not caught for ${t.id}`));
finish();
