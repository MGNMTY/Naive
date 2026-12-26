// The records Supply Chain's new types and fields must take, and those they must refuse with the field at fault, and the
// schemas `new-record-types.ts` specifies. `new-record-types-spec-test.ts` tries them on the specified schemas, and
// `new-record-types-test.ts` on the built ones. Every record is a test value.
import { readFileSync } from "node:fs";
import { schemaOf, type SchemaFragment, type Shapes } from "../../records/record-catalog.ts";
import { type Json, registryOf, type Schema, Validator } from "../../records/validate.ts";
import { NEW_TYPES } from "./new-record-type-shapes.ts";
import { FIELDS } from "./new-record-types.ts";

type Case = { readonly takes: Record<string, Json>; readonly refuses: readonly (readonly [says: string, change: Record<string, Json>])[] };
type Field = (typeof FIELDS)[number];
type SchemaRegistry = ReturnType<typeof registryOf>;

export const SHAPES = (JSON.parse(readFileSync(new URL("../../records/lifecycle-shapes.json", import.meta.url), "utf8")) as { shapes: Shapes }).shapes;

/** One record each new type must take, and what it must refuse with the field at fault. */
export const RECORDS: Readonly<Record<string, Case>> = {
  "production-strategy": { takes: { name: "Test line", products: ["test-product"], priorities: [{ measure: "quality" }, { measure: "cost" }], fulfilment: [{ product: "test-product", made: "in-house", made_to: "order", stock_held_by: "no-one", delivered_by: "carrier" }], capacities: [{ product: "test-product", amount: 40, per: "week", basis: "estimate", assumes: { good_share: 0.9 } }], network: [{ place: "Test place A", role: "make", sends_to: [{ place: "Test place B", what: "finished units" }] }], routes: [{ product: "test-product", steps: [{ name: "Assemble", minutes: 12 }] }], resourcing: { most_in_progress: 10 } }, refuses: [["a share above one", { capacities: [{ product: "test-product", amount: 40, per: "week", basis: "estimate", assumes: { good_share: 90 } }] }], ["goals of its own", { goals: [] }], ["a floor plan", { workplace: [] }]] },
  "quality-standard": { takes: { name: "Test standard", product: "test-product", targets: [{ id: "seam", says: "The seam holds", measure: "Pull strength", unit: "N", at_least: 50, severity: "major", test: { steps: ["Pull until it gives"], accept: "At least 50 N", sample: { plan: "fixed-number", size: 5, picked: "random" } } }], storage: { warmest_c: 25 } }, refuses: [["no target at all", { targets: [] }], ["a severity it does not know", { targets: [{ id: "seam", says: "The seam holds", measure: "Pull strength", severity: "bad" }] }]] },
  "distribution-limit": { takes: { kind: "storage", limits: "floor-load", place: "Test place A", at_most: 500, unit: "kg/m2", source: "measured" }, refuses: [["a figure worked out from other records", { source: "computed" }], ["how long an item keeps", { limits: "shelf-life" }]] },
  "plant-event": { takes: { kind: "stop", asset: "press", began_at: "2026-01-15T09:00:00Z", ended_at: "2026-01-15T09:40:00Z", what: "The press jammed", loss: "breakdown", units_lost: 3 }, refuses: [["a changed setting", { kind: "setting-change" }], ["a loss below zero", { units_lost: -1 }]] },
  "plant-alarm": { takes: { name: "Press hot", asset: "press", warns_of: "The press seizes", says: "Press too hot", operator_does: "Stop the press", minutes_to_act: 5, priority: "high" }, refuses: [["a priority it does not know", { priority: "urgent" }], ["one silenced with no end", { silenced: { by: "test-person", since: "2026-01-15T09:00:00Z", reason: "Test" } }]] },
  "request-for-quotation": { takes: { title: "Test boxes", lines: [{ description: "A box", quantity: 100 }], suppliers: [{ supplier: "test-supplier", why: "The only one near" }], answer_by: "2026-02-01T12:00:00Z", judged_on: [{ measure: "Price", weight: 1 }] }, refuses: [["nobody asked", { suppliers: [] }], ["no way to judge the answers", { judged_on: [] }]] },
  "supplier-capacity": { takes: { supplier: "test-supplier", what: "Boxes", unit: "each", per: "week", highest: 900, taken_by_others: 300, held_back_by: { kind: "tooling", what: "One die" }, known_from: "supplier-said", stated_on: "2026-01-15" }, refuses: [["a figure with nothing behind it", { known_from: "guess" }], ["a period it does not know", { per: "shift" }]] },
};

/** The path of a specified field inside its record. */
export const pathOf = (f: Field): string => [f.at, f.name].filter(Boolean).join(".");

const PAPER = { kind: "insurance", name: "Test cover", issued_by: "Test insurer", expires_on: "2026-12-31" };
const STOCK = (replenishment: Record<string, Json>): Record<string, Json> => ({ locations: [{ place: "Test place A", quantity: 40, replenishment: { reorder_point: 10, ...replenishment } }] });
const SUPPLIER = { id: "test", name: "Test supplier", supplies: ["Boxes"], status: "candidate" };
const SHIPMENT = { id: "test", status: "planned", direction: "outbound", lines: [{ item: "test-item", quantity: 1 }] };
const INSPECTION = { id: "test", kind: "incoming", inspected_at: "2026-01-15T09:00:00Z", verdict: "accept" };
const ITEM = { id: "test", status: "proposed", name: "Test item", kind: "part", unit: "each" };

/** For each new field on a type that exists: a record as it is today, the change that uses the field, and what it refuses. */
export const FIELD_RECORDS: Readonly<Record<string, { readonly today: Record<string, Json> } & Case>> = {
  "supplier.papers": { today: SUPPLIER, takes: { papers: [PAPER] }, refuses: [["a paper of no kind", { papers: [{ name: "Test cover" }] }], ["a kind it does not know", { papers: [{ ...PAPER, kind: "letter" }] }], ["a day that is none", { papers: [{ ...PAPER, expires_on: "soon" }] }]] },
  "shipment.papers": { today: SHIPMENT, takes: { papers: [{ kind: "waybill", number: "T-1", came_on: "2026-01-15", file: "test-file" }] }, refuses: [["a paper of no kind", { papers: [{ number: "T-1" }] }], ["a field it does not name", { papers: [{ kind: "waybill", text: "Test" }] }]] },
  "shipment.handed_over": { today: SHIPMENT, takes: { handed_over: { at: "2026-01-15T12:00:00Z", by: "Test person", proof: "test-file", remarks: "One box dented" } }, refuses: [["a handing over at no time", { handed_over: { by: "Test person" } }], ["words in place of the facts", { handed_over: "Test person took it" }]] },
  "inspection.quality_standard": { today: INSPECTION, takes: { quality_standard: "test-standard" }, refuses: [["a name in place of an id", { quality_standard: "Test standard" }]] },
  "inspection.sample": { today: INSPECTION, takes: { sample: { drawn_at: "2026-01-15T08:30:00Z", drawn_by: "Test person", picked: "random", place: "Test place A", mark: "T-1", condition: "Dry", kept_at: "Test shelf", keep_until: "2026-06-30" } }, refuses: [["a sample that does not say how it was picked", { sample: { drawn_at: "2026-01-15T08:30:00Z" } }], ["a way of picking it does not know", { sample: { drawn_at: "2026-01-15T08:30:00Z", picked: "best" } }]] },
  "inventory-item.locations[].replenishment.safety_stock": { today: ITEM, takes: STOCK({ safety_stock: 5 }), refuses: [["less than none", STOCK({ safety_stock: -1 })], ["words", STOCK({ safety_stock: "five" })]] },
};

const under = (schema: SchemaFragment | undefined, step: string): SchemaFragment | undefined => {
  const next = (schema?.["properties"] as Record<string, SchemaFragment> | undefined)?.[step.replace("[]", "")];
  return step.endsWith("[]") ? next?.["items"] as SchemaFragment | undefined : next;
};
/** The object inside a schema that holds a field: `locations[].replenishment` of an inventory item. */
export const holderOf = (schema: Schema | SchemaFragment | undefined, at: string): SchemaFragment | undefined => at.split(".").filter(Boolean).reduce(under, schema as SchemaFragment | undefined);

/** The schemas as specified: every one that exists, the new types, and the new fields where a schema has none yet. */
export const specified = (): SchemaRegistry => {
  const reg = registryOf();
  for (const t of NEW_TYPES.types) reg.set(`${t.id}.schema.json`, schemaOf(t, SHAPES) as Schema);
  for (const f of FIELDS) {
    const s = structuredClone(reg.get(`${f.type}.schema.json`)) as SchemaFragment, holder = holderOf(s, f.at);
    if (holder) holder["properties"] = { ...holder["properties"] as object, [f.name]: f.schema };
    reg.set(`${f.type}.schema.json`, s as Schema);
  }
  return reg;
};

/** What a set of schemas gets wrong about the records above: a good one refused, a bad one taken, or no schema at all. */
export const wrongAbout = (reg: SchemaRegistry, id: string, c: Case | undefined, base: Record<string, Json>): string[] => {
  const schema = reg.get(`${id}.schema.json`), validator = new Validator(reg);
  if (!schema || !c) return [schema ? "there is no record to try" : "it has no schema"];
  const faults = (value: Json): string[] => validator.validate(value, schema, `${id}.schema.json`).map((f) => `${f.path}: ${f.message}`);
  return [...faults({ ...base, ...c.takes }).map((f) => `refused a good record, ${f}`), ...c.refuses.filter(([, change]) => faults({ ...base, ...c.takes, ...change }).length === 0).map(([says]) => `took ${says}`)];
};
/** The fields every new record starts with. */
export const startOf = (t: (typeof NEW_TYPES.types)[number]): Record<string, Json> => ({ id: "test", ...(t.lifecycle ? { status: SHAPES[t.lifecycle]?.start ?? null } : {}) });
