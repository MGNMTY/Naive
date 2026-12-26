// The record types and fields Supply Chain's documents wait for, held to their specification (new-record-types.ts).
//   node packages/naive/src/functions/supply-chain/new-record-types-test.ts
// The first part tests the specification and passes. The second says what is true once it is built, and fails today.
// Every record in it is a test value.
import { readFileSync } from "node:fs";
import { definesPath, splitField, type Register } from "../../checks/check-document-contents.ts";
import { schemaHasPath } from "../../core/field-path.ts";
import { readDataModel } from "../../records/index.ts";
import { catalogProblems, schemaOf, type Shapes } from "../../records/record-catalog.ts";
import { type Json, registryOf, type Schema, Validator } from "../../records/validate.ts";
import { elements } from "./elements.ts";
import { NEW_TYPES } from "./new-record-type-shapes.ts";
import { AGREED_BY, CLOSES, FIELDS, HANDED, VERDICTS, WRITERS } from "./new-record-types.ts";

const read = (at: string): unknown => JSON.parse(readFileSync(new URL(at, import.meta.url), "utf8"));
const catalog = NEW_TYPES;
const register = read("./document-contents.json") as Register;
const shapes = (read("../../records/lifecycle-shapes.json") as { shapes: Shapes }).shapes;
const model = readDataModel().records;
const byId = new Map(model.map((r) => [r.id, r]));
const types = catalog.types;

let pass = 0, fail = 0;
const ok = (holds: boolean, says: string, saw = ""): void => {
  if (holds) { pass += 1; console.log(`pass  ${says}`); } else { fail += 1; console.log(`FAIL  ${says}${saw ? `\n      ${saw}` : ""}`); }
};

// The specification.
const problems = catalogProblems(catalog, shapes, new Set(byId.keys()), (folder) => folder.startsWith("supply-chain/") ? "supply-chain" : null);
ok(problems.length === 0, `the ${types.length} new types pass the rules every record type passes`, problems.join("; "));

const reg = registryOf();
for (const t of types) reg.set(`${t.id}.schema.json`, schemaOf(t, shapes) as Schema);
const at = (schema: Record<string, unknown>, path: string): Record<string, unknown> => path.split(".").filter(Boolean).reduce((s, step) => {
  const next = (s["properties"] as Record<string, Record<string, unknown>>)[step.replace("[]", "")];
  if (!next) throw new Error(`no ${path}`);
  return step.endsWith("[]") ? next["items"] as Record<string, unknown> : next;
}, schema);
for (const f of FIELDS) {
  const s = structuredClone(reg.get(`${f.type}.schema.json`)) as Record<string, unknown>;
  (at(s, f.at)["properties"] as Record<string, unknown>)[f.name] ??= f.schema;
  reg.set(`${f.type}.schema.json`, s as Schema);
}
const proposed = (field: string): boolean => { const f = splitField(field); return f !== null && schemaHasPath(reg.get(`${f.type}.schema.json`), f.path); };
const nowhere = CLOSES.flatMap(([a, , fields]) => fields.filter((f) => !proposed(f)).map((f) => `${a} ${f}`));
ok(nowhere.length === 0, "every field said to hold a content is one the specification or a schema defines", nowhere.join(", "));

const items = register.rows.flatMap((r) => r.contents.map((i) => ({ activity: r.activity, writes: r.writes, ...i })));
const find = (activity: string, content: string) => items.find((i) => i.activity === activity && i.item === content);
const strange = CLOSES.filter(([a, c]) => !find(a, c)).map(([a, c]) => `${a} ${c}`);
ok(strange.length === 0, `each of the ${CLOSES.length} contents is one the register names, in its words`, strange.join("; "));
const closed = new Set(CLOSES.map(([a, c]) => `${a} ${c}`));
const left = items.filter((i) => i.state !== "held" && i.fix !== "drop" && (i.holder ?? null) === null && !closed.has(`${i.activity} ${i.item}`));
const loose = left.filter((i) => !Object.values(HANDED).flat().includes(i.activity)).map((i) => `${i.activity} ${i.item}`);
ok(loose.length === 0, "every other content with no holder waits for a type named in HANDED", loose.join("; "));

const unwritten = types.filter((t) => !WRITERS.some((w) => w.writes === t.id)).map((t) => t.id);
const unasked = types.filter((t) => !CLOSES.some(([, , fields]) => fields.some((f) => f.startsWith(`${t.id}.`)))).map((t) => t.id);
ok(unwritten.length === 0 && unasked.length === 0, "every new type has an activity of Supply Chain that writes it and a document that asks for it", [...unwritten, ...unasked].join(", "));
const unjudged = types.filter((t) => !VERDICTS.some((v) => v.draft === t.id && (v.becomes === "type" || v.becomes === "a person chooses"))).map((t) => t.id);
ok(unjudged.length === 0, "every new type has a verdict that makes it one", unjudged.join(", "));

/** One record each new type must take, and what it must refuse with the field at fault. */
const RECORDS: Readonly<Record<string, { readonly takes: Json; readonly refuses: readonly (readonly [says: string, change: Record<string, Json>])[] }>> = {
  "production-strategy": { takes: { name: "Test line", products: ["test-product"], priorities: [{ measure: "quality" }, { measure: "cost" }], fulfilment: [{ product: "test-product", made: "in-house", made_to: "order", stock_held_by: "no-one", delivered_by: "carrier" }], capacities: [{ product: "test-product", amount: 40, per: "week", basis: "estimate", assumes: { good_share: 0.9 } }], network: [{ place: "Test place A", role: "make", sends_to: [{ place: "Test place B", what: "finished units" }] }], routes: [{ product: "test-product", steps: [{ name: "Assemble", minutes: 12 }] }], resourcing: { most_in_progress: 10 } }, refuses: [["a share above one", { capacities: [{ product: "test-product", amount: 40, per: "week", basis: "estimate", assumes: { good_share: 90 } }] }], ["goals of its own", { goals: [] }], ["a floor plan", { workplace: [] }]] },
  "quality-standard": { takes: { name: "Test standard", product: "test-product", targets: [{ id: "seam", says: "The seam holds", measure: "Pull strength", unit: "N", at_least: 50, severity: "major", test: { steps: ["Pull until it gives"], accept: "At least 50 N", sample: { plan: "fixed-number", size: 5, picked: "random" } } }], storage: { warmest_c: 25 } }, refuses: [["no target at all", { targets: [] }], ["a severity it does not know", { targets: [{ id: "seam", says: "The seam holds", measure: "Pull strength", severity: "bad" }] }]] },
  "distribution-limit": { takes: { kind: "storage", limits: "floor-load", place: "Test place A", at_most: 500, unit: "kg/m2", source: "measured" }, refuses: [["a figure worked out from other records", { source: "computed" }], ["how long an item keeps", { limits: "shelf-life" }]] },
  "plant-event": { takes: { kind: "stop", asset: "press", began_at: "2026-01-15T09:00:00Z", ended_at: "2026-01-15T09:40:00Z", what: "The press jammed", loss: "breakdown", units_lost: 3 }, refuses: [["a changed setting", { kind: "setting-change" }], ["a loss below zero", { units_lost: -1 }]] },
  "plant-alarm": { takes: { name: "Press hot", asset: "press", warns_of: "The press seizes", says: "Press too hot", operator_does: "Stop the press", minutes_to_act: 5, priority: "high" }, refuses: [["a priority it does not know", { priority: "urgent" }], ["one silenced with no end", { silenced: { by: "test-person", since: "2026-01-15T09:00:00Z", reason: "Test" } }]] },
  "request-for-quotation": { takes: { title: "Test boxes", lines: [{ description: "A box", quantity: 100 }], suppliers: [{ supplier: "test-supplier", why: "The only one near" }], answer_by: "2026-02-01T12:00:00Z", judged_on: [{ measure: "Price", weight: 1 }] }, refuses: [["nobody asked", { suppliers: [] }], ["no way to judge the answers", { judged_on: [] }]] },
  "supplier-capacity": { takes: { supplier: "test-supplier", what: "Boxes", unit: "each", per: "week", highest: 900, taken_by_others: 300, held_back_by: { kind: "tooling", what: "One die" }, known_from: "supplier-said", stated_on: "2026-01-15" }, refuses: [["a figure with nothing behind it", { known_from: "guess" }], ["a period it does not know", { per: "shift" }]] },
};
const validator = new Validator(reg);
const wrong = (id: string, value: Json): string[] => validator.validate(value, reg.get(`${id}.schema.json`) as Schema, `${id}.schema.json`).map((f) => `${f.path}: ${f.message}`);
for (const t of types) {
  const r = RECORDS[t.id];
  if (!r) { ok(false, `${t.id} has a record to try`); continue; }
  const base = { id: "test", ...(t.lifecycle ? { status: shapes[t.lifecycle]?.start } : {}), ...r.takes as object } as Record<string, Json>;
  const faults = wrong(t.id, base);
  const let_in = r.refuses.filter(([, change]) => wrong(t.id, { ...base, ...change }).length === 0).map(([says]) => says);
  ok(faults.length === 0 && let_in.length === 0, `${t.id} takes a good record and refuses ${r.refuses.map(([says]) => says).join(", and ")}`, [...faults, ...let_in.map((s) => `took ${s}`)].join("; "));
}

// What is true once it is built.
ok(/^EE-\d+$/.test(AGREED_BY), "a person has agreed it", AGREED_BY);
for (const t of types) {
  const real = byId.get(t.id);
  ok(real !== undefined && real.data === t.data && real.function === "supply-chain", `${t.id} is a ${t.data} record type of Supply Chain`, real ? `it is ${real.data} and belongs to ${real.function ?? "nobody"}` : "no such record type");
}
for (const w of WRITERS) {
  const e = elements.find((x) => x.id === w.activity);
  const out = (e?.outputs as { value?: readonly { record: { id: string; owed?: string }; type: string }[] } | undefined)?.value ?? [];
  const mine = out.find((o) => o.record.id === w.writes);
  ok(mine !== undefined && mine.record.owed === undefined && mine.type === "stored", `${w.activity} stores ${w.writes}`, mine ? "it names a type that is owed, not one that exists" : `it writes ${out.map((o) => o.record.id).join(", ") || "nothing"}`);
}
for (const f of FIELDS) { const path = [f.at, f.name].filter(Boolean).join("."); ok(definesPath(f.type, path), `${f.type}.${path} is a field`, "no such field"); }
const open = CLOSES.filter(([a, c, fields]) => {
  const i = find(a, c);
  if (!i) return true;
  const from = fields.map((f) => splitField(f)?.type ?? "");
  if (!fields.every((f) => definesPath(splitField(f)?.type ?? "", splitField(f)?.path ?? ""))) return true;
  return from.every((x) => i.writes.includes(x)) ? i.state !== "held" : !from.includes(i.holder ?? "") && i.state !== "held";
});
ok(open.length === 0, `the ${CLOSES.length} contents are held, or name the record another activity writes that holds them`, `${open.length} are not, the first ${open[0]?.[0]} "${open[0]?.[1]}"`);

console.log(`${pass} pass, ${fail} fail`);
process.exitCode = fail ? 1 : 0;
