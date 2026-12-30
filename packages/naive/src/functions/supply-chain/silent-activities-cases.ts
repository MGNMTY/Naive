// The cases Supply Chain's silent activities are held to (./silent-activities.ts). Every record is a test value and no
// fact about a business. `CASES` holds one good case for each activity and what must be left alone beside it, and
// `STATES` tries every record an activity reads in four states: missing, not good enough, changed and taken back.
export type Row = Readonly<Record<string, unknown>>;
/** One record an activity must leave. `figures` are the only numbers its words may hold, beside dates and names. `lines` are a forecast's: the month, the product and the units. */
export type Left = { readonly id: string; readonly wants?: string; readonly basis?: readonly string[]; readonly says: readonly RegExp[]; readonly figures?: readonly number[]; readonly options?: readonly string[]; readonly lines?: readonly (readonly [string, string, number])[] };
/** What happens between two runs: records written over, or one taken back. */
export type Then = { readonly change?: Readonly<Record<string, Row>>; readonly takeBack?: string; readonly leaves: readonly Left[] };
export type Case = { readonly activity: string; readonly says: string; readonly given: Readonly<Record<string, Row>>; readonly leaves: readonly Left[]; readonly then?: Then };

const usd = (value: number) => ({ value, currency: "USD" });
const sold = (month: string, quantity: number, over: Row = {}) => ({ status: "issued", issue_date: `${month}-10`, lines: [{ id: "a", description: "test units", product: "test-product", quantity }], ...over });
const three = { "sales-order/s1": sold("2025-10", 10), "sales-order/s2": sold("2025-11", 20), "sales-order/s3": sold("2025-12", 30) };
const BASELINE = "demand-of-test-product-2026-02-baseline", REVISED = "demand-revised-f1-2025-12";
const asked = (from: string, wants: string, about: string, over: Row = {}) => ({ from, wants, about, status: "requested", ...over });
const plan = (over: Row) => ({ kind: "distribution", status: "approved", name: "Test plan", approach: "test only", ...over });
const lane = { id: "north", flow: "outbound", from_place: "Test place A", to_place: "Test place B" };
const moved = (outcome: string) => ({ status: "completed", direction: "outbound", lines: [{ item: "test-item", quantity: 1 }], planned_in: { plan: "test-plan" }, from_place: "Test place A", to_place: "Test place B", outcome });
const item = (over: Row = {}) => ({ status: "active", name: "Test item", kind: "finished-good", unit: "each", ...over });
const supplier = (over: Row) => ({ name: "Test supplier", supplies: ["test parts"], status: "approved", ...over });
const asset = (over: Row) => ({ name: "Test machine", category: "production-equipment", holds_data: false, custodian: "test-person", acquired: "2025-01-01", cost: 1, currency: "USD", ownership: "owned", status: "in-use", ...over });
const forecast = (months: readonly string[], quantity: number, over: Row = {}) => ({ kind: "demand", status: "approved", scenario: "base", period_start: "2025-10-01", period_end: "2025-12-31", lines: months.map((period) => ({ period, measure: "units", product: "test-product", quantity })), ...over });
/** A draft of this process, as 4.1.2.1 leaves it. */
const drafted = (quantity: number, over: Row = {}) => ({ kind: "demand", status: "draft", scenario: "base", period_start: "2026-02-01", period_end: "2026-02-28", granularity: "month", lines: [{ period: "2026-02", measure: "units", product: "test-product", quantity }], assumptions: ["test only: past sales go on"], ...over });
/** An approved forecast of 20 units a month for two closed months, with a month still open and another product in it. */
const running = forecast(["2025-11", "2025-12", "2026-02"], 20, { period_end: "2026-02-28", lines: [["2025-11", "test-product", 20], ["2025-12", "test-product", 20], ["2026-02", "test-product", 20], ["2026-02", "test-other", 7]].map(([period, product, quantity]) => ({ period, measure: "units", product, quantity })) });
const open = (units: number) => [["2026-02", "test-product", units], ["2026-02", "test-other", 7]] as const;
const line = { "metric/demand-forecast-error": { status: "active", name: "Test measure", information_need: "test only", kind: "derived", attribute: "error", unit: "share", frequency: "monthly", bands: { breach: 0.2 } } };
const measure = (status: string) => ({ status, name: "Test measure", information_need: "test only", kind: "derived", attribute: "share", unit: "percent", frequency: "monthly" });
const invoice = (over: Row) => ({ direction: "received", status: "issued", invoice_number: "T-1", supplier: "test-supplier", issue_date: "2026-01-02", currency: "USD", lines: [{ description: "test only", line_amount: usd(5) }], payable_amount: usd(5), ...over });
const serviced = (over: Row = {}) => ({ kind: "preventive", summary: "test only", asset: "press", status: "fulfilled", performed: { next_due: "2026-02-01" }, ...over });
const kept = { "maintenance-plan/p": { status: "approved", name: "Test plan", scope: "test only", approach: [{ asset_class: "production-equipment", policy: "calendar", why: "test only" }] } };
const NETWORK = "distribution-network-test-plan-north";
const LANE = ["Keep it", "Change the carrier", "Stop using it"];
const METHODS = ["Keep the way it is done", "Use the same month last year", "A person gives the figure"];
const HOW = { "delivered-on-time": [/delivered on time/i, /share of deliveries/i, /promised/i], "delivered-in-full": [/delivered in full/i, /share of deliveries/i, /short/i], "transport-cost-per-unit": [/transport cost per unit/i, /units delivered/i] };
const measured = (m: keyof typeof HOW): Left => ({ id: `wants-metric--metric--${m}`, wants: "metric", basis: ["procurement-plan/test-plan"], says: HOW[m] });
const settled = (over: Row) => ({ question: "test only", status: "decided", options: LANE, answer: "Change the carrier", decided_by: "test-person", decided_at: "2026-01-10T09:00:00.000Z", ...over });

/** What 4.1.2.1 leaves from three closed months. */
const fromThree: readonly Left[] = [{ id: BASELINE, basis: ["sales-order/s1", "sales-order/s2", "sales-order/s3"], lines: [["2026-02", "test-product", 20]], says: [/\b20\b/, /2025-10/, /2025-11/, /2025-12/], figures: [20, 3] }];

export const CASES: readonly Case[] = [
  { activity: "4.1.1.8", says: "a product with an approved bill of materials gets one request, however often it runs", given: { "bill-of-materials/b1": { status: "approved", product: "test-product", lines: [{ item: "test-item", quantity: 1 }] } }, leaves: [{ id: "wants-process--product--test-product", wants: "process", basis: ["bill-of-materials/b1"], says: [/test-product/, /b1/] }] },
  { activity: "4.1.1.8", says: "a draft bill of materials asks for nothing", given: { "bill-of-materials/b1": { status: "draft", product: "test-product", lines: [{ item: "test-item", quantity: 1 }] } }, leaves: [] },

  { activity: "4.1.2.1", says: "three closed months give their mean for the next whole month, once", given: three, leaves: fromThree },
  { activity: "4.1.2.1", says: "no past sales gives no forecast, and nothing is made up", given: {}, leaves: [] },
  { activity: "4.1.2.1", says: "a draft order, a void one, the month still open and a line with no product are not counted, and the words say how many months there were", given: { ...three, "sales-order/s1": sold("2025-10", 900, { status: "draft" }), "sales-order/s4": sold("2025-12", 900, { status: "void" }), "sales-order/s5": sold("2026-01", 900), "sales-order/s6": sold("2025-12", 900, { lines: [{ id: "a", description: "test units", quantity: 900 }] }) }, leaves: [{ id: BASELINE, basis: ["sales-order/s2", "sales-order/s3"], lines: [["2026-02", "test-product", 25]], says: [/\b(2|two)\b[^.]*months/i, /2025-11/, /2025-12/, /^(?!.*2025-10)/s], figures: [25, 2] }] },
  { activity: "4.1.2.1", says: "a figure a person changed in the draft is left alone, and no second forecast appears beside it", given: three, leaves: fromThree, then: { change: { [`forecast/${BASELINE}`]: { ...drafted(28), assumptions: ["Demand goes on as 20 units a month, the mean of 3 closed months: 2025-10, 2025-11, 2025-12", "It rests on sales-order/s1, sales-order/s2, sales-order/s3"] } }, leaves: fromThree } },
  { activity: "4.1.2.1", says: "an order that came in later writes a second forecast that names the first, and the first stays as it was", given: { ...three, [`forecast/${BASELINE}`]: drafted(15) }, leaves: [{ id: BASELINE, says: [] }, { id: `${BASELINE}-2`, basis: [`forecast/${BASELINE}`, "sales-order/s1", "sales-order/s2", "sales-order/s3"], lines: [["2026-02", "test-product", 20]], says: [], figures: [20, 3] }] },

  { activity: "4.1.2.2", says: "a customer's words about an open opportunity are passed on as they said them", given: { "opportunity/o1": { title: "Test opportunity", pipeline_stage: "proposal", source: "inbound", created: "2026-01-02" }, "interaction/i1": { happened_at: "2026-01-05T09:00:00.000Z", kind: "email", direction: "inbound", about: "test only", opportunity: "o1", outcome: "We will need about forty in March" } }, leaves: [{ id: "wants-forecast--interaction--i1-customer", wants: "forecast", basis: ["interaction/i1", "opportunity/o1"], says: [/We will need about forty in March/] }] },
  { activity: "4.1.2.2", says: "our own message, and words about a lost opportunity, are not a customer's demand", given: { "opportunity/o1": { title: "Test opportunity", pipeline_stage: "lost", source: "inbound", created: "2026-01-02", outcome: { reason: "test only", from: "buyer" } }, "opportunity/o2": { title: "Test opportunity", pipeline_stage: "lead", source: "inbound", created: "2026-01-02" }, "interaction/i1": { happened_at: "2026-01-05T09:00:00.000Z", kind: "email", direction: "inbound", about: "test only", opportunity: "o1", outcome: "Forty" }, "interaction/i2": { happened_at: "2026-01-05T09:00:00.000Z", kind: "email", direction: "outbound", about: "test only", opportunity: "o2", outcome: "Forty" } }, leaves: [] },

  { activity: "4.1.2.3", says: "a drafted forecast becomes one open decision that shows what customers said beside it", given: { [`forecast/${BASELINE}`]: drafted(20), "request/wants-forecast--interaction--i1-customer": asked("4.1.2.2", "forecast", "test only: we need forty") }, leaves: [{ id: `agreed-${BASELINE}`, options: ["20 units of test-product in 2026-02", "another figure the person gives"], figures: [20], says: [/20 units/, /we need forty/, /past sales go on/, /test-product/, /2026-02/] }] },
  { activity: "4.1.2.3", says: "a forecast a person retired, and one this process did not draft, are not put to anyone", given: { [`forecast/${BASELINE}`]: drafted(20, { status: "retired" }), "forecast/delivery-hours-2026-02": drafted(20), "forecast/demand-for-test-service": drafted(20) }, leaves: [] },

  { activity: "4.1.2.5", says: "a closed month outside the line revises the months still open, and leaves the other product as it was", given: { ...line, "forecast/f1": running, "sales-order/s2": sold("2025-11", 20), "sales-order/s3": sold("2025-12", 40) }, leaves: [{ id: REVISED, basis: ["forecast/f1", "sales-order/s2", "sales-order/s3"], lines: open(30), says: [/test-product/, /2025-12/, /\b20\b/, /\b40\b/, /\b50\s?%/], figures: [20, 40, 50, 30, 2] }] },
  { activity: "4.1.2.5", says: "a forecast with no month still open has nothing left to revise", given: { ...line, "forecast/f1": forecast(["2025-11", "2025-12"], 20), "sales-order/s3": sold("2025-12", 40) }, leaves: [] },
  { activity: "4.1.2.5", says: "Service Delivery's hours are left alone, though they too are a demand forecast that names a product", given: { ...line, "forecast/delivery-hours-2025-12": { ...running, lines: running.lines.map((l) => ({ ...l, measure: "delivery hours a week" })) }, "sales-order/s3": sold("2025-12", 40) }, leaves: [] },
  { activity: "4.1.2.5", says: "with no line set by a person nothing is judged", given: { "forecast/f1": running, "sales-order/s3": sold("2025-12", 40) }, leaves: [] },

  { activity: "4.1.2.6", says: "a forecast that missed the line three months running puts the method to a person", given: { ...line, ...three, "forecast/f1": forecast(["2025-10", "2025-11", "2025-12"], 90) }, leaves: [{ id: "forecast-method-test-product", options: METHODS, figures: [90, 10, 20, 30], says: [/2025-10/, /2025-11/, /2025-12/, /\b90\b/, /\b10\b/, /\b20\b/, /\b30\b/] }] },
  { activity: "4.1.2.6", says: "a forecast of hours is not judged by the units ordered", given: { ...line, ...three, "forecast/delivery-hours-2025-12": { ...forecast(["2025-10", "2025-11", "2025-12"], 90), lines: ["2025-10", "2025-11", "2025-12"].map((period) => ({ period, measure: "delivery hours a week", product: "test-product", quantity: 90 })) } }, leaves: [] },
  { activity: "4.1.2.6", says: "two months are too few to judge a method by", given: { ...line, ...three, "forecast/f1": forecast(["2025-11", "2025-12"], 90) }, leaves: [] },

  { activity: "4.1.5.3", says: "the cases a place must hold and the room they fill are asked for, and an item with no size is named", given: { "procurement-plan/test-plan": plan({ demand: [{ item: "boxed", quantity: 95, place: "Test place A" }, { item: "loose", quantity: 5, place: "Test place A" }] }), "inventory-item/boxed": item({ packaging: [{ level: "case", units: 10, length_mm: 500, width_mm: 400, height_mm: 500 }] }), "inventory-item/loose": item({ name: "Loose test item" }) }, leaves: [{ id: "wants-lease--procurement-plan--test-plan-test-place-a", wants: "lease", basis: ["procurement-plan/test-plan", "inventory-item/boxed", "inventory-item/loose"], says: [/\b10 cases/, /\b1(\.0+)? (m3|cubic met)/, /Loose test item|\bloose\b/, /^(?!.*no size[^.]*boxed)/s], figures: [10, 1] }] },
  { activity: "4.1.5.3", says: "a plan nobody approved asks for no room", given: { "procurement-plan/test-plan": plan({ status: "draft", demand: [{ item: "boxed", quantity: 95, place: "Test place A" }] }), "inventory-item/boxed": item() }, leaves: [] },

  { activity: "4.1.7.1", says: "a lane where one delivery of two went wrong is put to a person, once", given: { "procurement-plan/test-plan": plan({ lanes: [lane, { ...lane, id: "south", to_place: "Test place C" }] }), "shipment/m1": moved("delivered-late"), "shipment/m2": moved("delivered") }, leaves: [{ id: NETWORK, options: LANE, figures: [1, 2], says: [/Test place A/, /Test place B/, /\b(1|one) of (2|two)\b/i] }] },
  { activity: "4.1.7.1", says: "a lane where everything arrived well is left alone", given: { "procurement-plan/test-plan": plan({ lanes: [lane] }), "shipment/m2": moved("delivered") }, leaves: [] },

  { activity: "4.1.7.2", says: "a decided change of carrier asks for a supplier", given: { "procurement-plan/test-plan": plan({ lanes: [lane] }), [`decision-record/${NETWORK}`]: settled({}) }, leaves: [{ id: "wants-supplier--procurement-plan--test-plan-lane-north", wants: "supplier", basis: [`decision-record/${NETWORK}`, "procurement-plan/test-plan"], says: [/Test place A/, /Test place B/, /2026-01-10/] }] },
  { activity: "4.1.7.2", says: "a decision to keep the lane asks for nobody", given: { "procurement-plan/test-plan": plan({ lanes: [lane] }), [`decision-record/${NETWORK}`]: settled({ answer: "Keep it" }) }, leaves: [] },

  { activity: "4.2.1.3", says: "an only source in use gets a request that names what comes from it", given: { "supplier/only": supplier({ single_source: true }), "supplier/other": supplier({ single_source: false, risk_class: "routine" }), "inventory-item/part": item({ name: "Test part", supplier: "only" }), "inventory-item/other-part": item({ name: "Other test part", supplier: "other" }) }, leaves: [{ id: "wants-continuity-plan--supplier--only", wants: "continuity-plan", basis: ["supplier/only", "inventory-item/part"], says: [/only source|single source/i, /Test part/, /^(?!.*Other test part)/s] }] },
  { activity: "4.2.1.3", says: "a supplier no longer used needs no plan", given: { "supplier/only": supplier({ single_source: true, status: "retired" }) }, leaves: [] },

  { activity: "4.3.1.5", says: "production equipment with no approved plan asks for one plan, not one for each machine", given: { "fixed-asset/press": asset({}), "fixed-asset/saw": asset({}) }, leaves: [{ id: "wants-maintenance-plan--maintenance-plan--production-equipment", wants: "maintenance-plan", basis: ["fixed-asset/press", "fixed-asset/saw"], says: [/press/, /saw/] }] },
  { activity: "4.3.1.5", says: "a machine under a plan asks for its next service on the day it is due", given: { ...kept, "fixed-asset/press": asset({}), "work-order/w1": serviced() }, leaves: [{ id: "wants-work-order--fixed-asset--press-2026-02-01", wants: "work-order", basis: ["fixed-asset/press", "work-order/w1"], says: [/press|Test machine/, /2026-02-01/] }] },
  { activity: "4.3.1.5", says: "a service that was never done gives no next day", given: { ...kept, "fixed-asset/press": asset({}), "work-order/w1": serviced({ status: "cancelled" }) }, leaves: [] },

  { activity: "4.3.1.6", says: "a machine in repair with nobody asked gets a request, once", given: { "fixed-asset/press": asset({ status: "in-repair" }) }, leaves: [{ id: "wants-work-order--fixed-asset--press-repair-2026-01-15", wants: "work-order", basis: ["fixed-asset/press"], says: [/press|Test machine/] }] },
  { activity: "4.3.1.6", says: "one whose repair is already ordered is not asked for again", given: { "fixed-asset/press": asset({ status: "in-repair" }), "work-order/w1": { kind: "corrective", summary: "test only", asset: "press", status: "approved" } }, leaves: [] },
  { activity: "4.3.1.6", says: "a request from an earlier day that still waits is joined", given: { "fixed-asset/press": asset({ status: "in-repair" }), "request/wants-work-order--fixed-asset--press-repair-2026-01-12": asked("4.3.1.6", "work-order", "test only", { basis: ["fixed-asset/press"] }) }, leaves: [{ id: "wants-work-order--fixed-asset--press-repair-2026-01-12", wants: "work-order", says: [] }] },

  { activity: "4.3.3.6", says: "a rejected lot asks for corrective action and says which characteristic failed", given: { "inspection/n1": { kind: "final", lot: "l1", inspected_at: "2026-01-12T09:00:00.000Z", verdict: "reject", readings: [{ characteristic: "Test width", units_failed: 4 }, { characteristic: "Test weight", units_failed: 0 }] } }, leaves: [{ id: "wants-corrective-action--inspection--n1", wants: "corrective-action", basis: ["inspection/n1", "lot/l1"], figures: [4], says: [/reject/, /Test width/, /\b4\b/, /^(?!.*Test weight)/s] }] },
  { activity: "4.3.3.6", says: "a lot accepted with a concession asks for nothing", given: { "inspection/n1": { kind: "final", inspected_at: "2026-01-12T09:00:00.000Z", verdict: "accept-with-concession" } }, leaves: [] },

  { activity: "4.3.4.1", says: "the first item traced by lot puts the numbering to a person, once for the business", given: { "inventory-item/a": item({ name: "First test item", traced_by: "lot" }), "inventory-item/b": item({ name: "Second test item", traced_by: "lot" }), "inventory-item/c": item({ name: "Third test item", traced_by: "serial" }) }, leaves: [{ id: "lot-numbering", options: ["The day and a count", "The product, the day and a count", "The supplier's own lot number and a count"], says: [/First test item/, /Second test item/, /^(?!.*Third test item)/s] }] },
  { activity: "4.3.4.1", says: "a business that traces nothing by lot is not asked", given: { "inventory-item/a": item({ traced_by: "serial" }), "inventory-item/b": item({ traced_by: "lot", status: "retired" }) }, leaves: [] },

  { activity: "4.4.1.3", says: "a requirement nobody was given asks for a supplier, and one somebody has does not", given: { "supplier/s": supplier({}), "procurement-plan/test-plan": plan({ requirements: [{ id: "cold", requirement: "Kept cold", promise: "Arrives fresh" }, { id: "fast", requirement: "Two days", promise: "Arrives soon", met_by: "s" }] }) }, leaves: [{ id: "wants-supplier--procurement-plan--test-plan-requirement-cold", wants: "supplier", basis: ["procurement-plan/test-plan"], says: [/Kept cold/, /Arrives fresh/, /^(?!.*Two days)/s] }] },
  { activity: "4.4.1.3", says: "a plan nobody approved asks for nobody", given: { "procurement-plan/test-plan": plan({ status: "draft", requirements: [{ id: "cold", requirement: "Kept cold", promise: "Arrives fresh" }] }) }, leaves: [] },

  { activity: "4.4.1.6", says: "each of the three measures that is missing or retired is asked for", given: { "procurement-plan/test-plan": plan({}), "metric/delivered-on-time": measure("active"), "metric/delivered-in-full": measure("retired") }, leaves: [measured("delivered-in-full"), measured("transport-cost-per-unit")] },
  { activity: "4.4.1.6", says: "with no approved distribution plan there is nothing to measure", given: {}, leaves: [] },

  { activity: "4.4.4.3", says: "a run whose vehicle is in repair, and one with none named, each ask for a vehicle, and a carrier's run does not", given: { "supplier/c": supplier({}), "fixed-asset/van": asset({ name: "Test van", category: "vehicle", status: "in-repair" }), "procurement-plan/test-plan": plan({ dispatches: [{ id: "r1", vehicle: "van", from_place: "Test place A", stops: [{ place: "Test place B" }] }, { id: "r2", from_place: "Test place A", stops: [{ place: "Test place B" }] }, { id: "r3", carrier: "c", from_place: "Test place A", stops: [{ place: "Test place B" }] }] }) }, leaves: [{ id: "wants-fixed-asset--procurement-plan--test-plan-r1", wants: "fixed-asset", basis: ["procurement-plan/test-plan", "fixed-asset/van"], says: [/\br1\b/, /Test place A/, /repair/] }, { id: "wants-fixed-asset--procurement-plan--test-plan-r2", wants: "fixed-asset", basis: ["procurement-plan/test-plan"], says: [/\br2\b/, /Test place A/] }] },
  { activity: "4.4.4.3", says: "a run whose vehicle can go asks for nothing", given: { "fixed-asset/van": asset({ category: "vehicle" }), "procurement-plan/test-plan": plan({ dispatches: [{ id: "r1", vehicle: "van", from_place: "Test place A", stops: [{ place: "Test place B" }] }] }) }, leaves: [] },

  { activity: "4.4.4.4", says: "the later of two invoices with one supplier's number is asked about", given: { "invoice/v1": invoice({}), "invoice/v2": invoice({ issue_date: "2026-01-09" }) }, leaves: [{ id: "wants-invoice--invoice--v2-billed-twice", wants: "invoice", basis: ["invoice/v1", "invoice/v2"], says: [/T-1/, /\bv1\b/, /\bv2\b/] }] },
  { activity: "4.4.4.4", says: "the same number from another supplier, and one that is void, are not billed twice", given: { "invoice/v1": invoice({}), "invoice/v2": invoice({ supplier: "other-supplier" }), "invoice/v3": invoice({ status: "void" }) }, leaves: [] },
];

/** The first case of an activity that must write, which is its good case. */
export const good = (activity: string): Case =>
  CASES.find((x) => x.activity === activity && x.leaves.length > 0) ?? { activity, says: "no good case", given: {}, leaves: [] };

type Trial = { readonly base?: Pick<Case, "given" | "leaves">; readonly put?: Readonly<Record<string, Row>>; readonly without?: readonly string[]; readonly leaves: readonly Left[] };
type Later = { readonly base?: Pick<Case, "given" | "leaves">; readonly change?: Readonly<Record<string, Row>>; readonly takeBack?: string; /** What is left beside what the first run left. */ readonly more: readonly Left[] };
export type States = { readonly missing: Trial; readonly notGoodEnough: Trial; readonly changed: Later; readonly takenBack: Later };

const G = (activity: string, key: string): Row => good(activity).given[key] ?? {};
const NONE: readonly Left[] = [];
/** The usual ones: without the record nothing is written, and what was written stands when it changes or is taken back. */
const usual = (key: string, bad: Row, moved_: Row): States => ({
  missing: { without: [key], leaves: NONE }, notGoodEnough: { put: { [key]: bad }, leaves: NONE },
  changed: { change: { [key]: moved_ }, more: NONE }, takenBack: { takeBack: key, more: NONE },
});
const first = (activity: string): Left => good(activity).leaves[0] ?? { id: `no good case for ${activity}`, says: [] };
const over = (activity: string, key: string, with_: Row): Row => ({ ...G(activity, key), ...with_ });
const less = (activity: string, key: string, field: string): Row => Object.fromEntries(Object.entries(G(activity, key)).filter(([k]) => k !== field));
const PLAN = "procurement-plan/test-plan";
const planned = (activity: string, moved_: Row): States => usual(PLAN, over(activity, PLAN, { status: "in-review" }), over(activity, PLAN, moved_));
/** The same request raised again, naming the first. */
const again = (of: Left, basis: readonly string[], says: readonly RegExp[], figures: readonly number[]): Left => ({ id: `${of.id}--for-changed-since`, ...(of.wants ? { wants: of.wants } : {}), basis: [`request/${of.id}`, ...basis], says, figures });

/** The same forecast written again as a new version, naming the first. */
const another = (of: Left, basis: readonly string[], lines: NonNullable<Left["lines"]>, says: readonly RegExp[], figures: readonly number[]): Left => ({ id: `${of.id}-2`, basis: [`forecast/${of.id}`, ...basis], lines, says, figures });
const WORDS = "request/wants-forecast--interaction--i1-customer", unsaid: Left = { ...first("4.1.2.3"), says: [/20 units/, /no customer/i] };

const base = first("4.1.2.1"), revise = first("4.1.2.5"), store = first("4.1.5.3"), service = good("4.3.1.5"), method = first("4.1.2.6");
const underPlan = { given: { ...kept, "fixed-asset/press": asset({}), "work-order/w1": serviced() }, leaves: [{ id: "wants-work-order--fixed-asset--press-2026-02-01", wants: "work-order", basis: ["fixed-asset/press", "work-order/w1"], says: [/press|Test machine/, /2026-02-01/] }] };
const onePlan: Left = { id: service.leaves[0]?.id ?? "", wants: "maintenance-plan", basis: ["fixed-asset/press"], says: [/press|Test machine/] };
const broken = { "fixed-asset/press": asset({ status: "in-repair" }) }, repair = first("4.3.1.6");
const repairing = { kind: "corrective", summary: "test only", asset: "press", status: "approved" }, EARLIER = "request/wants-work-order--fixed-asset--press-repair-2026-01-12";
const waits = asked("4.3.1.6", "work-order", "test only", { basis: ["fixed-asset/press"] });
const none = /nothing|none|no order|\b0\b/i;
const run = { id: "r1", vehicle: "van", from_place: "Test place A", stops: [{ place: "Test place B" }] };
const canGo = { given: { "fixed-asset/van": asset({ name: "Test van", category: "vehicle" }), [PLAN]: plan({ dispatches: [run] }) }, leaves: NONE };
const cannotGo = (basis: readonly string[], why: RegExp): Left => ({ id: "wants-fixed-asset--procurement-plan--test-plan-r1", wants: "fixed-asset", basis: [PLAN, ...basis], says: [/\br1\b/, /Test place A/, why] });
const noSize = (basis: readonly string[]): Left => ({ ...store, basis: [PLAN, ...basis], says: [/\bboxed\b/, /loose/i], figures: [0] });
const lineErr = "metric/demand-forecast-error";

/** By activity and the record type it reads: the record in each of the four states. */
export const STATES: Readonly<Record<string, Readonly<Record<string, States>>>> = {
  "4.1.1.8": { "bill-of-materials": usual("bill-of-materials/b1", over("4.1.1.8", "bill-of-materials/b1", { status: "in-review" }), over("4.1.1.8", "bill-of-materials/b1", { lines: [{ item: "test-item", quantity: 2 }] })) },
  "4.1.2.1": { "sales-order": {
    missing: { without: ["sales-order/s1", "sales-order/s2", "sales-order/s3"], leaves: NONE },
    notGoodEnough: { put: { "sales-order/s1": sold("2025-10", 10, { status: "void" }) }, leaves: [{ ...base, basis: ["sales-order/s2", "sales-order/s3"], lines: [["2026-02", "test-product", 25]], says: [/\b(2|two)\b[^.]*months/i], figures: [25, 2] }] },
    changed: { change: { "sales-order/s1": sold("2025-10", 40) }, more: [another(base, ["sales-order/s1", "sales-order/s2", "sales-order/s3"], [["2026-02", "test-product", 30]], [/\b30\b/], [30, 3])] },
    takenBack: { takeBack: "sales-order/s1", more: [another(base, ["sales-order/s2", "sales-order/s3"], [["2026-02", "test-product", 25]], [/\b(2|two)\b[^.]*months/i], [25, 2])] },
  } },
  "4.1.2.2": {
    interaction: usual("interaction/i1", less("4.1.2.2", "interaction/i1", "outcome"), over("4.1.2.2", "interaction/i1", { outcome: "Make that fifty" })),
    opportunity: usual("opportunity/o1", over("4.1.2.2", "opportunity/o1", { pipeline_stage: "lost", outcome: { reason: "test only", from: "buyer" } }), over("4.1.2.2", "opportunity/o1", { pipeline_stage: "lost", outcome: { reason: "test only", from: "buyer" } })),
  },
  "4.1.2.3": {
    forecast: usual(`forecast/${BASELINE}`, drafted(20, { status: "superseded" }), drafted(25)),
    request: {
      missing: { without: [WORDS], leaves: [unsaid] }, notGoodEnough: { put: { [WORDS]: asked("4.1.2.2", "forecast", "test only: we need forty", { status: "rejected" }) }, leaves: [unsaid] },
      changed: { change: { [WORDS]: asked("4.1.2.2", "forecast", "test only: we need fifty") }, more: NONE }, takenBack: { takeBack: WORDS, more: NONE },
    },
  },
  "4.1.2.5": {
    forecast: usual("forecast/f1", { ...running, status: "in-review" }, { ...running, lines: running.lines.map((l) => l.period === "2025-12" ? { ...l, quantity: 40 } : l) }),
    "sales-order": {
      missing: { without: ["sales-order/s2", "sales-order/s3"], leaves: [{ id: REVISED, basis: ["forecast/f1"], lines: open(0), says: [/2025-11/, /2025-12/, /\b20\b/, none], figures: [20, 0] }] },
      notGoodEnough: { put: { "sales-order/s3": sold("2025-12", 40, { status: "draft" }) }, leaves: [{ ...revise, basis: ["forecast/f1", "sales-order/s2"], lines: open(20), says: [/\b20\b/, none], figures: [20, 0, 1] }] },
      changed: { change: { "sales-order/s3": sold("2025-12", 50) }, more: [another(revise, ["forecast/f1", "sales-order/s2", "sales-order/s3"], open(35), [/\b20\b/, /\b50\b/, /\b60\s?%/], [20, 50, 60, 35, 2])] },
      takenBack: { takeBack: "sales-order/s3", more: [another(revise, ["forecast/f1", "sales-order/s2"], open(20), [/\b20\b/, none], [20, 0, 1])] },
    },
    metric: usual(lineErr, less("4.1.2.5", lineErr, "bands"), over("4.1.2.5", lineErr, { bands: { breach: 0.6 } })),
  },
  "4.1.2.6": {
    forecast: usual("forecast/f1", over("4.1.2.6", "forecast/f1", { status: "in-review" }), forecast(["2025-10", "2025-11", "2025-12"], 80)),
    "sales-order": {
      missing: { without: ["sales-order/s1", "sales-order/s2", "sales-order/s3"], leaves: [{ ...method, says: [/2025-10/, /2025-12/, /\b90\b/, none], figures: [90, 0] }] },
      notGoodEnough: { put: { "sales-order/s1": sold("2025-10", 10, { status: "void" }) }, leaves: [{ ...method, says: [/2025-10/, /\b90\b/, /\b20\b/, /\b30\b/, none], figures: [90, 0, 20, 30] }] },
      changed: { change: { "sales-order/s1": sold("2025-10", 12) }, more: NONE }, takenBack: { takeBack: "sales-order/s1", more: NONE },
    },
    metric: usual(lineErr, less("4.1.2.6", lineErr, "bands"), over("4.1.2.6", lineErr, { bands: { breach: 9 } })),
  },
  "4.1.5.3": {
    "procurement-plan": { ...planned("4.1.5.3", {}), changed: { change: { [PLAN]: over("4.1.5.3", PLAN, { demand: [{ item: "boxed", quantity: 195, place: "Test place A" }, { item: "loose", quantity: 5, place: "Test place A" }] }) }, more: [again(store, [PLAN, "inventory-item/boxed", "inventory-item/loose"], [/\b20 cases/, /\b2(\.0+)? (m3|cubic met)/], [20, 2])] } },
    "inventory-item": {
      missing: { without: ["inventory-item/boxed"], leaves: [noSize(["inventory-item/loose"])] },
      notGoodEnough: { put: { "inventory-item/boxed": item() }, leaves: [noSize(["inventory-item/boxed", "inventory-item/loose"])] },
      changed: { change: { "inventory-item/boxed": item({ packaging: [{ level: "case", units: 5, length_mm: 500, width_mm: 400, height_mm: 500 }] }) }, more: [again(store, [PLAN, "inventory-item/boxed", "inventory-item/loose"], [/\b19 cases/, /\b1\.9 (m3|cubic met)/], [19, 1.9])] },
      takenBack: { takeBack: "inventory-item/boxed", more: [again(store, [PLAN, "inventory-item/loose"], [/\bboxed\b/], [0])] },
    },
  },
  "4.1.7.1": {
    "procurement-plan": planned("4.1.7.1", { lanes: [{ ...lane, to_place: "Test place D" }] }),
    shipment: { ...usual("shipment/m1", { ...less("4.1.7.1", "shipment/m1", "outcome"), status: "running" }, moved("delivered")), missing: { without: ["shipment/m1", "shipment/m2"], leaves: NONE } },
  },
  "4.1.7.2": {
    "decision-record": usual(`decision-record/${NETWORK}`, { question: "test only", status: "open", options: LANE }, settled({ answer: "Keep it" })),
    "procurement-plan": planned("4.1.7.2", { lanes: [{ ...lane, to_place: "Test place D" }] }),
  },
  "4.2.1.3": {
    supplier: usual("supplier/only", supplier({ single_source: true, status: "suspended" }), supplier({ single_source: false, risk_class: "routine" })),
    "inventory-item": {
      missing: { without: ["inventory-item/part"], leaves: [{ ...first("4.2.1.3"), basis: ["supplier/only"], says: [/only source|single source/i, /no item/i] }] },
      notGoodEnough: { put: { "inventory-item/part": item({ name: "Test part", supplier: "only", status: "retired" }) }, leaves: [{ ...first("4.2.1.3"), basis: ["supplier/only"], says: [/no item/i, /^(?!.*Test part)/s] }] },
      changed: { change: { "inventory-item/part": item({ name: "Test part", supplier: "other" }) }, more: NONE }, takenBack: { takeBack: "inventory-item/part", more: NONE },
    },
  },
  "4.3.1.5": {
    "fixed-asset": { missing: { base: underPlan, without: ["fixed-asset/press"], leaves: NONE }, notGoodEnough: { base: underPlan, put: { "fixed-asset/press": asset({ status: "in-storage" }) }, leaves: NONE }, changed: { base: underPlan, change: { "fixed-asset/press": asset({ status: "in-storage" }) }, more: NONE }, takenBack: { base: underPlan, takeBack: "fixed-asset/press", more: NONE } },
    "maintenance-plan": { missing: { base: underPlan, without: ["maintenance-plan/p"], leaves: [onePlan] }, notGoodEnough: { base: underPlan, put: { "maintenance-plan/p": { ...kept["maintenance-plan/p"], status: "in-review" } }, leaves: [onePlan] }, changed: { base: underPlan, change: { "maintenance-plan/p": { ...kept["maintenance-plan/p"], scope: "test only, wider" } }, more: NONE }, takenBack: { base: underPlan, takeBack: "maintenance-plan/p", more: [onePlan] } },
    "work-order": { missing: { base: underPlan, without: ["work-order/w1"], leaves: NONE }, notGoodEnough: { base: underPlan, put: { "work-order/w1": serviced({ status: "approved" }) }, leaves: NONE }, changed: { base: underPlan, change: { "work-order/w1": serviced({ performed: { next_due: "2026-03-01" } }) }, more: [{ id: "wants-work-order--fixed-asset--press-2026-03-01", wants: "work-order", basis: ["fixed-asset/press", "work-order/w1"], says: [/2026-03-01/, /^(?!.*2026-02-01)/s] }] }, takenBack: { base: underPlan, takeBack: "work-order/w1", more: NONE } },
  },
  "4.3.1.6": {
    "fixed-asset": usual("fixed-asset/press", asset({ status: "in-repair", category: "furniture" }), asset({})),
    "work-order": { missing: { leaves: [repair] }, notGoodEnough: { put: { "work-order/w1": { ...repairing, status: "cancelled" } }, leaves: [repair] }, changed: { base: { given: { ...broken, "work-order/w1": repairing }, leaves: NONE }, change: { "work-order/w1": { ...repairing, summary: "test only, again" } }, more: NONE }, takenBack: { base: { given: { ...broken, "work-order/w1": repairing }, leaves: NONE }, takeBack: "work-order/w1", more: [repair] } },
    request: { missing: { leaves: [repair] }, notGoodEnough: { put: { [EARLIER]: { ...waits, status: "withdrawn" } }, leaves: [repair] }, changed: { base: { given: { ...broken, [EARLIER]: waits }, leaves: NONE }, change: { [EARLIER]: { ...waits, about: "test only, again" } }, more: NONE }, takenBack: { base: { given: { ...broken, [EARLIER]: waits }, leaves: NONE }, takeBack: EARLIER, more: [repair] } },
  },
  "4.3.3.6": { inspection: usual("inspection/n1", over("4.3.3.6", "inspection/n1", { verdict: "accept" }), over("4.3.3.6", "inspection/n1", { readings: [{ characteristic: "Test width", units_failed: 5 }] })) },
  "4.3.4.1": { "inventory-item": {
    missing: { without: ["inventory-item/a", "inventory-item/b"], leaves: NONE },
    notGoodEnough: { put: { "inventory-item/a": item({ traced_by: "lot", status: "retired" }), "inventory-item/b": item({ traced_by: "none" }) }, leaves: NONE },
    changed: { change: { "inventory-item/a": item({ traced_by: "serial" }) }, more: NONE }, takenBack: { takeBack: "inventory-item/a", more: NONE },
  } },
  "4.4.1.3": { "procurement-plan": planned("4.4.1.3", { requirements: [{ id: "cold", requirement: "Kept frozen", promise: "Arrives fresh" }] }) },
  "4.4.1.6": {
    "procurement-plan": planned("4.4.1.6", { name: "Test plan, renamed" }),
    metric: { missing: { without: ["metric/delivered-on-time"], leaves: [measured("delivered-on-time"), ...good("4.4.1.6").leaves] }, notGoodEnough: { put: { "metric/delivered-on-time": measure("retired") }, leaves: [measured("delivered-on-time"), ...good("4.4.1.6").leaves] }, changed: { change: { "metric/delivered-on-time": { ...measure("active"), name: "Test measure, renamed" } }, more: NONE }, takenBack: { takeBack: "metric/delivered-on-time", more: [measured("delivered-on-time")] } },
  },
  "4.4.4.3": {
    "procurement-plan": planned("4.4.4.3", { dispatches: [{ ...run, from_place: "Test place D" }] }),
    "fixed-asset": { missing: { base: canGo, without: ["fixed-asset/van"], leaves: [cannotGo([], /\bvan\b.*(no record|not among|not one of)|(no record|not among|not one of).*\bvan\b/is)] }, notGoodEnough: { base: canGo, put: { "fixed-asset/van": asset({ name: "Test van", category: "vehicle", status: "disposed", disposal: { date: "2026-01-02", method: "sold", wiped: null, evidence: "test only" } }) }, leaves: [cannotGo(["fixed-asset/van"], /disposed/)] }, changed: { change: { "fixed-asset/van": asset({ name: "Test van", category: "vehicle" }) }, more: NONE }, takenBack: { base: canGo, takeBack: "fixed-asset/van", more: [cannotGo([], /\bvan\b/)] } },
  },
  "4.4.4.4": { invoice: usual("invoice/v1", invoice({ status: "void" }), invoice({ invoice_number: "T-9" })) },
};

const STATE = { missing: "missing", notGoodEnough: "not good enough", changed: "changed after it wrote", takenBack: "taken back after it wrote" } as const;
/** Every state of every record read, as a case to run. */
export const TRIALS: readonly Case[] = Object.entries(STATES).flatMap(([activity, reads]) => Object.entries(reads).flatMap(([type, s]) => {
  const says = (k: keyof States) => `its ${type} is ${STATE[k]}`;
  const once = (k: "missing" | "notGoodEnough"): Case => { const t = s[k], from = t.base ?? good(activity); return { activity, says: says(k), given: Object.fromEntries(Object.entries({ ...from.given, ...t.put }).filter(([key]) => !t.without?.includes(key))), leaves: t.leaves }; };
  const later = (k: "changed" | "takenBack"): Case => { const t = s[k], from = t.base ?? good(activity); return { activity, says: says(k), given: from.given, leaves: from.leaves, then: { ...(t.change ? { change: t.change } : {}), ...(t.takeBack ? { takeBack: t.takeBack } : {}), leaves: [...from.leaves, ...t.more] } }; };
  return [once("missing"), once("notGoodEnough"), later("changed"), later("takenBack")];
}));
