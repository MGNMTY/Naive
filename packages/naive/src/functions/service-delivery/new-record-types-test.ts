// The record types Service Delivery asks for (new-record-types.ts, new-record-type-shapes.ts), which no person has agreed yet.
//   node packages/naive/src/functions/service-delivery/new-record-types-test.ts            is the specification whole and true to what exists
//   node packages/naive/src/functions/service-delivery/new-record-types-test.ts --accept   are the types built (every line fails until they are)
//
// Every record here is practice text made to test a shape. It stands for no business and no person.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parseFieldPath, schemaHasPath, valuesAt } from "../../core/field-path.ts";
import { registryOf, Validator } from "../../records/validate.ts";
import { elements } from "./elements.ts";
import { SHAPES as shapes, type Shape as Entry } from "./new-record-type-shapes.ts";
import { CHOICES, NEW_TYPES, STILL_OPEN } from "./new-record-types.ts";

let pass = 0, fail = 0;
const ok = (what: string, cond: boolean, saw?: unknown) => {
  if (cond) { pass++; console.log(`ok ${pass + fail} - ${what}`); }
  else { fail++; console.log(`not ok ${pass + fail} - ${what}`); if (saw !== undefined) console.log(`  saw: ${JSON.stringify(saw)}`); }
};
type Rec = Readonly<Record<string, unknown>>;
interface Item { readonly item: string; readonly state: string; readonly fields: readonly string[]; readonly holder?: string | null }
const json = <T>(rel: string): T => JSON.parse(readFileSync(join(import.meta.dirname, rel), "utf8")) as T;
const built = json<{ types: Entry[] }>("record-types.json").types;
const register = json<{ rows: { activity: string; contents: Item[] }[] }>("document-contents.json").rows;
const model = json<{ records: { id: string }[] }>("../../records/data-model.json").records.map((r) => r.id);
const lifecycles = Object.keys(json<{ shapes: Rec }>("../../records/lifecycle-shapes.json").shapes);
const contentOf = (activity: string, item: string) => register.find((r) => r.activity === activity)?.contents.find((c) => c.item === item);
const schemaOf = (t: Entry) => ({ type: "object", required: [...t.required], additionalProperties: false, properties: t.properties });
/** What the validator that guards every write says is wrong with a record of this shape. */
const validator = new Validator(registryOf());
const wrongWith = (record: Rec, t: Entry) => validator.validate(JSON.parse(JSON.stringify(record)), JSON.parse(JSON.stringify(schemaOf(t))), `${t.id}.schema.json`);
const holds = (t: Entry, field: string) => { const at = parseFieldPath(field); return at !== null && schemaHasPath(schemaOf(t), at); };

// One full practice record of each type, and one the schema has to refuse.
const PRACTICE: Readonly<Record<string, { readonly good: Rec; readonly bad: Rec; readonly badWhy: string }>> = {
  "service-system": {
    good: { name: "Practice review desk", offer: "practice-review", owner: "practice-person", capacity: { amount: 8, unit: "reviews", per: "week", limited_by: "writer" },
      parts: [{ id: "writer", kind: "role", role: "writer", needed_for: ["One report"], owner: "practice-person" }, { id: "laptop", kind: "fixed-asset", fixed_asset: "practice-laptop", needed_for: ["One report"] },
        { id: "mail", kind: "connection", connection: "practice-mail", needed_for: ["One report"] }, { id: "proof", kind: "supplier", supplier: "practice-reader", needed_for: ["One report"] }, { id: "room", kind: "lease", lease: "practice-room", needed_for: ["One report"] }],
      trial: { on: "2026-11-20", tried: "A review of a practice page, which should give one report", passed: true, evidence: "One report came out" } },
    bad: { name: "Practice review desk", offer: "practice-review", parts: [{ id: "writer", kind: "role", role: "writer", needed_for: ["One report"] }], trial: { on: "2026-11-20", passed: true } }, badWhy: "a trial that does not say what was tried" },
  "service-run": {
    good: { offer: "practice-review", system: "practice-review-desk", customer: "practice-customer", sales_order: "practice-order", supplier: "practice-supplier", due: "2026-12-01T09:00:00Z", due_end: "2026-12-01T10:00:00Z", interruptions: [{ at: "2026-12-01T09:20:00Z", until: "2026-12-01T09:30:00Z", what: "The line dropped" }], started_at: "2026-12-01T09:05:00Z", ended_at: "2026-12-01T10:00:00Z", performers: ["practice-person"],
      steps_done: [{ step: "read-the-page", done: true }, { step: "write-the-report", done: false, note: "The page was empty" }], confirmed_by: "practice-reader", confirmed_on: "2026-12-01",
      shortfall: { what: "No report", caused_by: "customer", cause: "There was nothing to read", service_level: "practice-promise", target: "on-time" } },
    bad: { offer: "practice-review", system: "practice-review-desk", customer: "practice-customer", due: "2026-12-01T09:00:00Z", shortfall: { what: "No report" } }, badWhy: "a shortfall that does not say who the cause lies with" },
  "customer-requirement": {
    good: { statement: "Say which pages to fix first", party: "practice-customer", voice: "practice-reader", strength: "must", origin: "stated", source: { from: "The reader, at the kick-off", interaction: "kick-off", document: "practice-request", number: "4.2.1", on: "2026-10-01" }, opportunity: "practice-deal",
      delivers: { includes: [{ what: "Report", quantity: 1, unit: "report" }], leaves_out: ["The fixing"] }, starts: "2026-10-01", due: "2026-11-01", budget: { value: 1000, currency: "USD" }, terms: ["Read on the customer's own machine"],
      worth: { statement: "Two hours a day lost", amount: { value: 50, currency: "USD" } }, met_when: "The reader names the first page to fix", objective: "faster", engagement: "practice-job", agreed: { on: "2026-10-02", by: "practice-reader", interaction: "kick-off" } },
    bad: { statement: "Say which pages to fix first", strength: "must", origin: "stated" }, badWhy: "a need that names no customer" },
  "service-solution": {
    good: { title: "Practice review", version: 1, party: "practice-customer", engagement: "practice-job", today: "Pages are fixed as they are noticed", does: ["Reads each page"], does_not: ["Fixes nothing"],
      approach: { how: "Read every page, then rank them", suits: "The customer wants an order and not a rewrite" }, hands_over: [{ id: "report", what: "One report", approves: true }],
      meets: [{ requirement: "practice-need", how: "The report ranks the pages", deliverable: "report", met: "yes" }],
      setting: [{ kind: "system", what: "The customer's site", passes: "Its public pages, read only" }],
      parts: [{ id: "reader", name: "Page reader", kind: "software", got: "bought", does: "Reads a page", joins: "Hands its text to the writer", why: "It costs less than making one", requisition: "practice-requisition", handoff: "practice-handoff", deliverable: "report", started_on: "2026-10-03", ready_on: "2026-10-05" }],
      steps: [{ id: "read", what: "Read the pages", days: 5, person: "practice-person", due: "2026-10-10", deliverable: "report" }, { id: "write", what: "Write the report", person: "practice-person", due: "2026-10-20", deliverable: "report", after: ["read"] }],
      takes: { cost: { value: 400, currency: "USD" }, people: [{ role: "writer", count: 1, skill: "writing", hours: 30, spread: [{ starts: "2026-10-05", per: "week", hours: 30 }] }], days: 20, agreed: [{ by: "practice-person", on: "2026-10-01" }] },
      assumptions: [{ what: "The site stays up", sign: "A page does not load", if_wrong: "The dates move", objective: "faster" }],
      scenarios: [{ id: "ordinary", when: "normal", goes: "Every page is read and ranked" }, { id: "down", when: "failure", goes: "The page is listed as not read" }],
      rests_on: [{ kind: "trial", shows: "Ten pages were ranked in an hour" }],
      shortfalls: [{ id: "slow", short: "Long pages are slow", answer: "They are read last", closed_on: "2026-10-20" }] },
    bad: { title: "Practice review", version: 1, does: ["Reads each page"], meets: [{ requirement: "practice-need", how: "Ranked", met: "perhaps" }] }, badWhy: "an answer other than yes, partly or no" },
};

if (process.argv.includes("--accept")) {
  for (const t of NEW_TYPES) {
    const entry = built.find((x) => x.id === t.id);
    ok(`${t.id} has a definition in record-types.json, of class ${t.class}`, entry?.data === t.class, entry?.data ?? "no definition");
    const spec = shapes.find((x) => x.id === t.id)!;
    ok(`${t.id} is registered in the data model, and its lifecycle in the shapes`, model.includes(t.id) && lifecycles.includes(spec.lifecycle), { model: model.includes(t.id), lifecycle: lifecycles.includes(spec.lifecycle) });
    const good = PRACTICE[t.id]!.good;
    ok(`${t.id} as built takes the practice record`, entry !== undefined && wrongWith(good, entry).length === 0);
    // An owed name is not a writer: the element has to name the type itself.
    const names = (id: string) => { const o = (elements.find((e) => e.id === id)?.outputs as { value?: readonly { readonly record?: { readonly id?: string } }[] } | undefined)?.value; return Array.isArray(o) && o.some((x) => x.record?.id === t.id && !("owed" in x.record)); };
    const silent = t.writers.filter((w) => !names(w));
    ok(`${t.id} is written by ${t.writers.join(", ")}`, silent.length === 0, { do_not_write_it: silent });
    const open = t.closes.filter((c) => {
      const got = contentOf(c.activity, c.item), wrote = c.fields.every((f) => got?.fields.includes(`${t.id}.${f}`));
      return !(wrote && (t.writers.includes(c.activity) ? got?.state === "held" : got?.holder === t.id || got?.state === "held"));
    });
    ok(`the ${t.closes.length} contents ${t.id} closes name its fields in the register`, open.length === 0, { open: open.length, first: open[0]?.item });
  }
} else {
  ok("each type has one shape and one reason, in the same order", JSON.stringify(shapes.map((s) => s.id)) === JSON.stringify(NEW_TYPES.map((t) => t.id)));
  ok("the class is the same in both, and none is worked out from other records", NEW_TYPES.every((t) => shapes.find((s) => s.id === t.id)?.data === t.class));
  const taken = NEW_TYPES.filter((t) => model.includes(t.id) || built.some((b) => b.id === t.id));
  ok("none is a record type already", taken.length === 0, taken.map((t) => t.id));
  const strangers = shapes.flatMap((s) => s.refs.filter((r) => !model.includes(r.to) && !shapes.some((x) => x.id === r.to)).map((r) => `${s.id}.${r.field} to ${r.to}`));
  ok("every record one points at is a type today, or one of these", strangers.length === 0, strangers);
  const loose = shapes.flatMap((s) => s.refs.filter((r) => !holds(s, r.field)).map((r) => `${s.id}.${r.field}`));
  ok("every pointer is a field of its shape", loose.length === 0, loose);
  const noWriter = NEW_TYPES.flatMap((t) => t.writers.filter((w) => !elements.some((e) => e.id === w)).map((w) => `${t.id} ${w}`));
  ok("every writer is an activity of this function", NEW_TYPES.every((t) => t.writers.length > 0) && noWriter.length === 0, noWriter);
  const lost = [...NEW_TYPES.flatMap((t) => t.closes), ...STILL_OPEN].filter((c) => { const got = contentOf(c.activity, c.item); return !got || got.state === "held"; });
  ok("every content one closes is in the register and open today", lost.length === 0, lost.map((c) => `${c.activity} ${c.item}`));
  const unheld = NEW_TYPES.flatMap((t) => [...t.closes, ...(t.asked_for ?? [])].flatMap((c) => c.fields.filter((f) => !holds(shapes.find((s) => s.id === t.id)!, f)).map((f) => `${t.id}.${f}`)));
  ok("every field said to close a content, or to answer another function, is a field of the shape", unheld.length === 0, unheld);
  const unshaped = shapes.filter((s) => !lifecycles.includes(s.lifecycle) && !NEW_TYPES.find((t) => t.id === s.id)?.shared.some((x) => x.includes(`\`${s.lifecycle}\``)));
  ok("a lifecycle that does not exist yet is named as owed", unshaped.length === 0, unshaped.map((s) => s.id));
  for (const s of shapes) {
    const { good, bad, badWhy } = PRACTICE[s.id]!, wrong = wrongWith(good, s);
    ok(`${s.id} takes a full practice record`, wrong.length === 0, wrong);
    ok(`${s.id} refuses ${badWhy}`, wrongWith(bad, s).length > 0);
    const empty = NEW_TYPES.find((t) => t.id === s.id)!.closes.flatMap((c) => c.fields).concat((NEW_TYPES.find((t) => t.id === s.id)!.asked_for ?? []).flatMap((c) => c.fields)).filter((f) => { const steps = parseFieldPath(f); return !steps || valuesAt(good, steps).length === 0; });
    ok(`the practice ${s.id} fills the fields its contents rest on`, empty.length === 0, empty);
  }
  ok("each choice for a person has options, and one we would take", CHOICES.every((c) => c.options.length > 1 && c.options.includes(c.recommended)));
}
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
