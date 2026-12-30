// The four record types a person agreed on December 26: service-system, service-run, customer-requirement and
// service-solution. This is what they have to take, refuse and point at, written from the agreed shapes and never from
// the built ones, so a type that has the right field names and the wrong shape fails.
//   node packages/naive/src/functions/service-delivery/record-types-test.ts
//
// The last test of each type breaks its schema in every way it can be broken, one at a time, and asks that each broken
// schema is caught. It is what says these tests are strict enough.
//
// Every record here is practice text made to test a shape. It stands for no business and no person.
import { readDataModel } from "../../records/index.ts";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { registryOf, Validator, type Json as Value, type Schema } from "../../records/validate.ts";
import { elements as sales } from "../marketing-and-sales/elements.ts";
import { elements as delivery } from "./elements.ts";

let pass = 0, fail = 0;
const ok = (what: string, cond: boolean, saw?: unknown) => {
  if (cond) { pass++; console.log(`ok ${pass + fail} - ${what}`); }
  else { fail++; console.log(`not ok ${pass + fail} - ${what}`); if (saw !== undefined) console.log(`  saw: ${JSON.stringify(saw)}`); }
};
type Json = Record<string, unknown>;
type Rec = Readonly<Json>;
const isObj = (v: unknown): v is Json => typeof v === "object" && v !== null && !Array.isArray(v);
const copy = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;
const words = (s: string): readonly string[] => s.split(/\s+/).filter(Boolean);

/** What a type has to be. Every path is written as `parts[].id`. */
interface Agreed {
  readonly data: "master" | "transactional";
  readonly folder: string;
  /** The fields a record cannot leave out. */
  readonly needs: readonly string[];
  /** The fields that take an id and nothing else. */
  readonly ids: readonly string[];
  /** The free text that may be empty. Every other text refuses an empty one. */
  readonly mayBeEmpty: readonly string[];
  /** The fields that take one of these words. */
  readonly oneOf: Readonly<Record<string, readonly string[]>>;
  /** The figures with no lowest value. Every other refuses one below its lowest. */
  readonly anyFigure?: readonly string[];
  /** The figures with a highest value. */
  readonly atMost?: Readonly<Record<string, number>>;
  /** The figures that are whole numbers. */
  readonly whole?: readonly string[];
  /** The lists that cannot be empty. */
  readonly someOf?: readonly string[];
  readonly refs: Readonly<Record<string, string>>;
  /** The activities whose elements name it as an output. */
  readonly writers: readonly string[];
  /** Its moves, as `from event to`, by who may fire them: Naive's own code or a person, or only a person. */
  readonly codeOrPerson: readonly string[];
  readonly person: readonly string[];
  /** One full practice record, with every field the type has. */
  readonly full: Rec;
}

/** The moves of a document only a person makes, whatever the type. */
const DOCUMENT = ["in-review revise draft", "in-review approve approved", "approved supersede superseded", "approved retire retired", "draft retire retired"];
const AGREED: Readonly<Record<string, Agreed>> = {
  "service-system": {
    data: "master", folder: "service-delivery/service-systems", writers: ["5.3.1", "5.3.2"],
    needs: words("name offer parts parts[].id parts[].needed_for parts[].kind parts[].check.passed parts[].check.on capacity.amount capacity.unit capacity.per trial.on trial.tried trial.passed"),
    ids: ["parts[].id"],
    mayBeEmpty: words("offer parts[].connection parts[].fixed_asset parts[].lease parts[].supplier parts[].role parts[].other parts[].owner parts[].check.evidence capacity.limited_by gap trial.evidence trial.failed_part held_because replaces owner"),
    oneOf: { "parts[].kind": words("connection fixed-asset lease supplier role other"), "capacity.per": words("day week month") },
    someOf: ["parts", "parts[].needed_for"],
    refs: { offer: "service-offer", "parts[].connection": "connection", "parts[].fixed_asset": "fixed-asset", "parts[].lease": "lease", "parts[].supplier": "supplier", replaces: "service-system" },
    codeOrPerson: ["absent create draft", "turned-down revise draft", "planned revise draft", "planned start starting", "starting hold held", "live hold held", "held restart starting"],
    person: ["draft agree planned", "draft turn-down turned-down", "starting go-live live", ...words("planned draft turned-down starting live held").map((s) => `${s} retire retired`)],
    full: { name: "Practice review desk", offer: "practice-review", owner: "practice-person", capacity: { amount: 8, unit: "reviews", per: "week", limited_by: "writer" },
      parts: [{ id: "writer", kind: "role", role: "writer", needed_for: ["One report"], owner: "practice-person", ready_by: "2026-11-01", check: { passed: true, on: "2026-11-02", evidence: "The writer answered" } },
        { id: "laptop", kind: "fixed-asset", fixed_asset: "practice-laptop", needed_for: ["One report"] }, { id: "mail", kind: "connection", connection: "practice-mail", needed_for: ["One report"] },
        { id: "proof", kind: "supplier", supplier: "practice-reader", needed_for: ["One report"] }, { id: "room", kind: "lease", lease: "practice-room", needed_for: ["One report"] }, { id: "lamp", kind: "other", other: "A lamp", needed_for: ["One report"] }],
      considered: ["connection/practice-mail"], turned_down: "One reader is too few", changed: "A second reader was added", gap: "No reader in August",
      trial: { on: "2026-11-20", tried: "A review of a practice page, which should give one report", passed: true, evidence: "One report came out", failed_part: "mail" },
      held_because: "The mail stopped", live_since: "2026-11-21", replaces: "practice-old-desk" } },
  "service-run": {
    data: "transactional", folder: "service-delivery/service-runs", writers: ["5.3.3", "5.3.4"],
    needs: words("offer system customer due moved[].from moved[].on moved[].asked_by interruptions[].at interruptions[].what shortfall.what shortfall.caused_by steps_done[].step steps_done[].done"),
    ids: ["confirmed_by"],
    mayBeEmpty: words("offer system customer sales_order moved[].why place performers[] supplier shortfall.cause shortfall.service_level shortfall.target evidence note"),
    oneOf: { "moved[].asked_by": words("customer business supplier"), "shortfall.caused_by": words("business customer supplier other") },
    refs: { offer: "service-offer", system: "service-system", customer: "customer", sales_order: "sales-order", supplier: "supplier", "shortfall.service_level": "service-level", confirmed_by: "party" },
    codeOrPerson: ["absent create due", "due finish done", "due miss missed", "due interrupt interrupted", "interrupted finish done", "interrupted miss missed"], person: [],
    full: { offer: "practice-review", system: "practice-review-desk", customer: "practice-customer", sales_order: "practice-order", supplier: "practice-supplier", due: "2026-12-01T09:00:00Z", due_end: "2026-12-01T10:00:00Z", place: "The practice room",
      moved: [{ from: "2026-11-30T09:00:00Z", on: "2026-11-28", asked_by: "customer", why: "The reader was away" }], interruptions: [{ at: "2026-12-01T09:20:00Z", until: "2026-12-01T09:30:00Z", what: "The line dropped" }],
      started_at: "2026-12-01T09:05:00Z", ended_at: "2026-12-01T10:00:00Z", performers: ["practice-person"], steps_done: [{ step: "write-the-report", done: false, note: "The page was empty" }],
      confirmed_by: "practice-reader", confirmed_on: "2026-12-01", evidence: "practice-evidence", note: "Ring twice", shortfall: { what: "No report", caused_by: "customer", cause: "There was nothing to read", service_level: "practice-promise", target: "on-time" } } },
  "customer-requirement": {
    data: "transactional", folder: "business/customer-requirements", writers: ["3.5.3.2", "5.4.1.2", "5.4.2.1"],
    needs: words("statement party strength origin source.from delivers.includes delivers.includes[].what qualities[].what steps[].what steps[].due judged_by.how questions[].question rewordings[].was rewordings[].on agreed.on budget.value budget.currency worth.statement worth.amount.value worth.amount.currency"),
    ids: words("voice opportunity engagement source.interaction source.document questions[].interaction agreed.by agreed.interaction replaces party objective budget.currency worth.amount.currency"),
    mayBeEmpty: [],
    oneOf: { kind: words("what-it-does how-well with-what rule"), strength: ["must", "wish"], origin: words("stated unsaid law"), "delivers.type": words("goods service both"), "qualities[].line": words("at-least at-most exactly") },
    anyFigure: ["qualities[].figure"], atMost: { "judged_by.weight_percent": 100 },
    refs: { voice: "party", opportunity: "opportunity", engagement: "service-engagement", "source.interaction": "interaction", "source.document": "artifact", "questions[].interaction": "interaction", "agreed.by": "party", "agreed.interaction": "interaction", replaces: "customer-requirement", party: "party" },
    codeOrPerson: ["absent create draft", "draft submit in-review"], person: DOCUMENT,
    full: { statement: "Say which pages to fix first", party: "practice-customer", voice: "practice-reader", kind: "what-it-does", strength: "must", origin: "stated", source: { from: "The reader, at the kick-off", interaction: "kick-off", document: "practice-request", number: "4.2.1", on: "2026-10-01" }, opportunity: "practice-deal",
      delivers: { type: "service", includes: [{ what: "Report", quantity: 1, unit: "report" }], leaves_out: ["The fixing"] }, qualities: [{ what: "Length", figure: 2, unit: "pages", line: "at-most" }], starts: "2026-10-01", due: "2026-11-01", steps: [{ what: "A first list", due: "2026-10-15" }],
      judged_by: { how: "How clear the order is", weight_percent: 40 }, questions: [{ question: "Which site?", asked_on: "2026-10-01", answer: "The public one", answered_on: "2026-10-02", interaction: "kick-off" }], rewordings: [{ was: "Fix the pages", on: "2026-10-02", why: "Fixing is not part of it" }],
      budget: { value: 1000, currency: "USD" }, terms: ["Read on the customer's own machine"], worth: { statement: "Two hours a day lost", amount: { value: 50, currency: "USD" } }, met_when: "The reader names the first page to fix", objective: "faster", engagement: "practice-job",
      agreed: { on: "2026-10-02", by: "practice-reader", interaction: "kick-off" }, replaces: "practice-old-need" } },
  "service-solution": {
    data: "transactional", folder: "business/service-solutions", writers: ["3.5.3.7", "5.4.2.1", "5.4.2.2", "5.4.2.3", "5.4.2.6", "5.4.2.7"],
    needs: words("title version does meets[].requirement setting[].kind setting[].what parts[].id parts[].name parts[].got approach.how approach.suits hands_over[].id hands_over[].what hands_over[].approves steps[].id steps[].what takes.cost.value takes.cost.currency takes.people[].role takes.people[].count takes.people[].spread[].starts takes.people[].spread[].per takes.people[].spread[].hours takes.agreed[].by takes.agreed[].on assumptions[].what previews[].kind previews[].what shortfalls[].id shortfalls[].short scenarios[].id scenarios[].when scenarios[].goes rests_on[].kind rests_on[].shows"),
    ids: words("replaces opportunity engagement meets[].requirement meets[].deliverable meets[].capability setting[].obligation parts[].id parts[].process parts[].configuration_item parts[].deliverable parts[].requisition parts[].handoff hands_over[].id steps[].id steps[].role steps[].person steps[].skill steps[].after[] steps[].deliverable takes.cost.currency takes.people[].role takes.people[].skill takes.suppliers[] takes.agreed[].by assumptions[].owner assumptions[].objective previews[].artifact shortfalls[].id shortfalls[].evidence shortfalls[].owner shortfalls[].decision party scenarios[].id rests_on[].artifact"),
    mayBeEmpty: [],
    oneOf: { "meets[].met": words("yes partly no"), "setting[].kind": words("place people system rule"), "parts[].kind": words("process software equipment document people other"), "parts[].got": words("built bought in-hand"), "takes.people[].spread[].per": ["week", "month"],
      "previews[].kind": words("name sample written-promise demonstration"), "shortfalls[].touches": words("people skills policy technology market solution"), "scenarios[].when": ["normal", "failure"], "rests_on[].kind": words("calculation prototype trial experience") },
    anyFigure: ["takes.cost.value"], whole: ["version", "takes.days", "shortfalls[].rank"],
    refs: { replaces: "service-solution", opportunity: "opportunity", engagement: "service-engagement", "meets[].requirement": "customer-requirement", "meets[].capability": "product-capability", "setting[].obligation": "obligation", "parts[].process": "process", "parts[].configuration_item": "configuration-item", "steps[].role": "role", "steps[].person": "people", "steps[].skill": "skill", "takes.people[].role": "role", "takes.agreed[].by": "people", "takes.suppliers[]": "supplier", "assumptions[].owner": "people", "previews[].artifact": "artifact", "shortfalls[].evidence": "evidence", "shortfalls[].owner": "people", "shortfalls[].decision": "decision-record", party: "party", "parts[].requisition": "requisition", "parts[].handoff": "handoff", "rests_on[].artifact": "artifact", "takes.people[].skill": "skill" },
    codeOrPerson: ["absent create draft"], person: ["draft submit in-review", ...DOCUMENT],
    full: { title: "Practice review", version: 1, replaces: "practice-first-try", opportunity: "practice-deal", party: "practice-customer", engagement: "practice-job", today: "Pages are fixed as they are noticed", does: ["Reads each page"], does_not: ["Fixes nothing"],
      approach: { how: "Read every page, then rank them", suits: "The customer wants an order and not a rewrite" }, hands_over: [{ id: "report", what: "One report", approves: true }], meets: [{ requirement: "practice-need", how: "The report ranks the pages", deliverable: "report", met: "partly", missing: "A price for each fix", passage: "Practice request, section 2", capability: "practice-ranking" }],
      setting: [{ kind: "system", what: "The customer's site", passes: "Its public pages, read only", obligation: "practice-rule" }],
      parts: [{ id: "reader", name: "Page reader", kind: "software", got: "bought", does: "Reads a page", joins: "Hands its text to the writer", why: "It costs less than making one", requisition: "practice-requisition", handoff: "practice-handoff", deliverable: "report", needed_by: "2026-10-04", started_on: "2026-10-03", ready_on: "2026-10-05", process: "practice-steps", configuration_item: "practice-item" }],
      steps: [{ id: "write", what: "Write the report", role: "writer", person: "practice-person", skill: "writing", due: "2026-10-20", done_on: "2026-10-19", days: 5, deliverable: "report", after: ["read"] }],
      takes: { cost: { value: 400, currency: "USD" }, people: [{ role: "writer", count: 1, days: 5, skill: "writing", hours: 30, spread: [{ starts: "2026-10-05", per: "week", hours: 30 }] }], tools: ["A page reader"], suppliers: ["practice-supplier"], days: 20, agreed: [{ by: "practice-person", on: "2026-10-01" }] },
      assumptions: [{ what: "The site stays up", sign: "A page does not load", owner: "practice-person", if_wrong: "The dates move", objective: "faster" }], previews: [{ kind: "sample", what: "One page read", artifact: "practice-page" }],
      scenarios: [{ id: "ordinary", when: "normal", goes: "Every page is read and ranked" }], rests_on: [{ kind: "trial", shows: "Ten pages were ranked in an hour", artifact: "practice-trial" }],
      shortfalls: [{ id: "slow", short: "Long pages are slow", evidence: "practice-evidence", touches: "technology", from: "A minute a page", to: "Ten seconds a page", rank: 1, why_then: "After the first list", owner: "practice-person", decision: "practice-choice", answer: "They are read last", closed_on: "2026-10-20" }] } },
};

type Step = string | 0;
const stepsOf = (path: string): readonly Step[] => path.split(".").flatMap((p): readonly Step[] => p.endsWith("[]") ? [p.slice(0, -2), 0] : [p]);
/** The record with the value at a path taken out, or put in when one is given. Null when the practice record has nothing there. */
const changed = (record: Rec, path: string, ...put: readonly unknown[]): Json | null => {
  const out = copy(record) as Json, steps = stepsOf(path), last = steps.at(-1)!;
  let at: unknown = out;
  for (const [n, s] of steps.slice(0, -1).entries()) {
    const next = steps[n + 1];
    // Of a list, the first line that holds what is asked for.
    at = s === 0 ? (at as unknown[]).find((x) => !isObj(x) || String(next) in x) : (at as Json | undefined)?.[s];
    if (at === undefined) return null;
  }
  const box = at as Record<string | number, unknown>;
  if (!(last in box)) return null;
  if (put.length) box[last] = put[0]; else if (last === 0) return null; else delete box[last];
  return out;
};
/** Every path of a record, lists and groups and single values alike, with the value there. */
const pathsOf = (v: unknown, at = ""): readonly (readonly [string, unknown])[] => [
  ...(at ? [[at, v] as const] : []),
  ...(Array.isArray(v) ? v.flatMap((x) => pathsOf(x, `${at}[]`)) : isObj(v) ? Object.entries(v).flatMap(([k, x]) => pathsOf(x, at ? `${at}.${k}` : k)) : []),
];
const validator = new Validator(registryOf());
const takes = (schema: Json, record: Json): boolean => validator.validate(copy(record) as Value, schema as Schema, "practice.schema.json").length === 0;
/** The schema of one path of a type. */
const nodeAt = (schema: Json, path: string): Json => stepsOf(path).reduce<Json>((n, s) => (s === 0 ? n["items"] : (n["properties"] as Json | undefined)?.[s]) as Json ?? {}, schema);

/** Everything a schema takes that it should refuse, or refuses that it should take. Empty for the agreed shape. */
const wrongIn = (schema: Json, a: Agreed): readonly string[] => {
  const out: string[] = [], full: Json = { id: "practice", ...copy(a.full) };
  const refuses = (what: string, record: Json | null) => { if (record && takes(schema, record)) out.push(`it takes ${what}`); };
  if (!takes(schema, full)) out.push("it refuses the full practice record");
  const paths = new Map(pathsOf(a.full));
  for (const [path, v] of paths) {
    refuses(`something else than ${Array.isArray(v) ? "a list" : isObj(v) ? "a group" : `a ${typeof v}`} as ${path}`, changed(full, path, Array.isArray(v) ? { x: 1 } : typeof v === "string" ? 7 : ["x"]));
    if (isObj(v)) refuses(`a field nobody named in ${path}`, changed(full, path, { ...v, unheard_of: 1 }));
    if (!path.endsWith("[]")) {
      const without = changed(full, path);
      if (a.needs.includes(path)) refuses(`a record without ${path}`, without);
      else if (without && !takes(schema, without)) out.push(`it refuses a record without ${path}`);
    }
    if (Array.isArray(v)) { const none = changed(full, path, []); if (a.someOf?.includes(path)) refuses(`an empty ${path}`, none); else if (none && !takes(schema, none)) out.push(`it refuses an empty ${path}`); }
    if (typeof v === "number") {
      if (a.anyFigure?.includes(path) ? !takes(schema, changed(full, path, -1)!) : takes(schema, changed(full, path, -1)!)) out.push(`a figure below nothing as ${path} is judged the wrong way`);
      if (a.whole?.includes(path)) { refuses(`half of one as ${path}`, changed(full, path, 1.5)); } else if (!takes(schema, changed(full, path, 1.5)!)) out.push(`it refuses half of one as ${path}`);
      const most = a.atMost?.[path];
      if (most !== undefined) refuses(`more than ${most} as ${path}`, changed(full, path, most + 1));
    }
    if (typeof v !== "string") continue;
    const allowed = a.oneOf[path];
    if (allowed) {
      refuses(`a word not on the list as ${path}`, changed(full, path, "unheard-of"));
      if (JSON.stringify(nodeAt(schema, path)["enum"]) !== JSON.stringify(allowed)) out.push(`the words of ${path} are not the agreed ones`);
    } else if (/^\d{4}-\d\d-\d\d/.test(v)) { refuses(`a word as the day ${path}`, changed(full, path, "soon")); if (v.includes("T")) refuses(`a day with no time as ${path}`, changed(full, path, v.slice(0, 10))); else refuses(`a day with a time as ${path}`, changed(full, path, `${v}T09:00:00Z`)); }
    else if (a.ids.includes(path)) refuses(`a sentence as the id ${path}`, changed(full, path, "Not an id!"));
    else if (!takes(schema, changed(full, path, "A plain sentence, with a comma.")!)) out.push(`it refuses a plain sentence as ${path}`);
    else if (a.mayBeEmpty.includes(path) === !takes(schema, changed(full, path, "")!)) out.push(`an empty ${path} is judged the wrong way`);
  }
  refuses("a field nobody named", { ...full, unheard_of: 1 });
  // A field the type has and the practice record leaves out is one these tests say nothing about.
  const fields = (n: Json, at = ""): readonly string[] => isObj(n["properties"]) ? Object.entries(n["properties"]).flatMap(([k, x]) => fields(x as Json, at ? `${at}.${k}` : k)) : isObj(n["items"]) ? fields(n["items"], `${at}[]`) : [at];
  for (const f of fields(schema)) if (!["venture", "id", "status", "updated"].includes(f) && !paths.has(f)) out.push(`${f} was not agreed`);
  return out;
};

/** Every way a schema can be broken by one change that says less than was agreed, or something else. The door reads no `date-time` format, so a moment is held by its pattern. */
const broken = (schema: Json): readonly (readonly [string, Json])[] => {
  const out: (readonly [string, Json])[] = [];
  const at = (path: readonly string[], edit: (n: Json, box: Json, key: string) => void, what: string) => {
    const s = copy(schema); let box: Json = { root: s }, key = "root";
    for (const p of path) { box = box[key] as Json; key = p; }
    edit(box[key] as Json, box, key); out.push([`${path.filter((p) => p !== "properties").join(".") || "the record"}: ${what}`, s]);
  };
  const walk = (n: Json, path: readonly string[]) => {
    if (path.length) at(path, (_n, box, key) => { box[key] = {}; }, "takes anything");
    for (const k of ["pattern", "minLength", "minimum", "maximum", "minItems", "format", "additionalProperties"]) if (k in n && n[k] !== "date-time") at(path, (x) => { delete x[k]; }, `lost its ${k}`);
    if (Array.isArray(n["enum"])) at(path, (x) => { (x["enum"] as unknown[]).push("one-more"); }, "takes one more word");
    for (const r of (n["required"] as string[] | undefined) ?? []) if (path.length || r !== "id") at(path, (x) => { x["required"] = (x["required"] as string[]).filter((y) => y !== r); }, `can leave out ${r}`);
    if (isObj(n["properties"])) for (const [k, v] of Object.entries(n["properties"])) {
      if (!path.length && ["venture", "id", "status", "updated"].includes(k)) continue;
      at([...path, "properties"], (x) => { delete x[k]; }, `lost ${k}`);
      if (!((n["required"] as string[] | undefined) ?? []).includes(k)) at(path, (x) => { x["required"] = [...((x["required"] as string[] | undefined) ?? []), k]; }, `cannot leave out ${k}`);
      walk(v as Json, [...path, "properties", k]);
    }
    if (isObj(n["items"])) walk(n["items"], [...path, "items"]);
  };
  walk(schema, []);
  return out;
};

const model = readDataModel().records;
interface Block { readonly events: Record<string, { by: string; agent: string }>; readonly moves: { from: string; on: string; to: string }[] }
for (const [id, a] of Object.entries(AGREED)) {
  const file = join(import.meta.dirname, "../../records", `${id}.schema.json`), entry = model.find((r) => r.id === id);
  if (!existsSync(file) || !entry) { ok(`${id} is a record type`, false); continue; }
  const schema = JSON.parse(readFileSync(file, "utf8")) as Json & { transitions?: Block[] };
  ok(`${id} is a ${a.data} record kept in ${a.folder}`, entry.data === a.data && entry.route === a.folder, entry);
  const wrong = wrongIn(schema, a);
  ok(`${id} takes what was agreed and refuses the rest`, wrong.length === 0, wrong);
  const order = (o: readonly (readonly [string, string])[]) => JSON.stringify(o.toSorted(([x], [y]) => x < y ? -1 : 1));
  ok(`${id} points at the records it was agreed to point at`, order((entry.refs ?? []).map((r) => [r.field, r.to] as const)) === order(Object.entries(a.refs)), entry.refs);
  const block = schema.transitions?.[0], moved = (by: string) => (block?.moves ?? []).filter((m) => block?.events[m.on]?.by === by).map((m) => `${m.from} ${m.on} ${m.to}`).toSorted();
  ok(`${id} is moved by Naive's code or a person, and by a person alone where only one may`, JSON.stringify(moved("code-or-person")) === JSON.stringify(a.codeOrPerson.toSorted()) && JSON.stringify(moved("person")) === JSON.stringify(a.person.toSorted())
    && block?.moves.length === a.codeOrPerson.length + a.person.length, { code_or_person: moved("code-or-person"), person: moved("person") });
  ok(`an agent's own try to move a ${id} waits for a person`, block !== undefined && Object.values(block.events).every((e) => e.agent === "hold"));
  const names = (w: string) => { type Named = readonly { readonly record?: { readonly id?: string } }[]; const slot = [...delivery, ...sales].find((e) => e.id === w)?.outputs as Named | { value?: Named } | undefined, o = slot && "value" in slot ? slot.value : slot; return Array.isArray(o) && o.some((x) => x.record?.id === id && !("owed" in x.record)); };
  const silent = a.writers.filter((w) => !names(w));
  ok(`${id} is an output of ${a.writers.join(", ")}`, silent.length === 0, { do_not_name_it: silent });
  // Caught is a fault the schema as it stands does not have, so one that is wrong already hides nothing.
  const all = broken(schema), missed = all.filter(([, s]) => wrongIn(s, a).every((w) => wrong.includes(w))).map(([what]) => what);
  ok(`each of the ${all.length} ways to break ${id} is caught`, all.length > 40 && missed.length === 0, missed);
}
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
