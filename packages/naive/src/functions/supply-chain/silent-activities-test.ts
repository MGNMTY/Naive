// What Supply Chain's silent activities should write (./silent-activities.ts), asked of the real programs on a real
// Postgres. Each case keeps some records, runs the one activity through the real runner, and reads back what it left.
// It fails today, because none of the 18 has a task that writes. Every record here is a test value and no fact about a
// business. A case that expects nothing counts only once its activity has written something in another case.
//   node packages/naive/src/functions/supply-chain/silent-activities-test.ts [activity]
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PgClient } from "@effect/sql-pg";
import { Effect, Layer, ManagedRuntime, Redacted } from "effect";
import { definesPath, type Register } from "../../checks/check-document-contents.ts";
import { NodeFs } from "../../core/effect/fs.ts";
import { runPromise } from "../../core/effect/run.ts";
import { onPostgres } from "../../engine/program/postgres-keeper.ts";
import type { Facts, Program } from "../../engine/program/program.ts";
import { startRun } from "../../engine/program/start.ts";
import { makeJobTables } from "../../store/postgres/jobs.ts";
import { startPostgres } from "../../store/postgres/postgres-for-tests.ts";
import { Records, RecordsLive } from "../../store/postgres/records.ts";
import { found, makeRecordTables, makeTables } from "../../store/postgres/tables.ts";
import { programs } from "./programs.ts";
import { SILENT, WAITING, WORKED_OUT } from "./silent-activities.ts";
import "../../router/router.ts";

type Row = Readonly<Record<string, unknown>>;
type Left = { readonly id: string; readonly wants?: string; readonly basis?: readonly string[]; readonly says: readonly RegExp[]; readonly options?: number };
type Case = { readonly activity: string; readonly says: string; readonly given: Readonly<Record<string, Row>>; readonly leaves: readonly Left[]; readonly twice?: true };

const TODAY = "2026-01-15T12:00:00.000Z";
const usd = (value: number) => ({ value, currency: "USD" });
const sold = (month: string, quantity: number, over: Row = {}) => ({ status: "issued", issue_date: `${month}-10`, lines: [{ id: "a", description: "test units", product: "test-product", quantity }], ...over });
const three = { "sales-order/s1": sold("2025-10", 10), "sales-order/s2": sold("2025-11", 20), "sales-order/s3": sold("2025-12", 30) };
const BASELINE = "forecast-test-product-2026-02-baseline";
const asked = (from: string, wants: string, about: string, over: Row = {}) => ({ from, wants, about, status: "requested", ...over });
const plan = (over: Row) => ({ kind: "distribution", status: "approved", name: "Test plan", approach: "test only", ...over });
const lane = { id: "north", flow: "outbound", from_place: "Test place A", to_place: "Test place B" };
const moved = (outcome: string) => ({ status: "completed", direction: "outbound", lines: [{ item: "test-item", quantity: 1 }], planned_in: { plan: "test-plan" }, from_place: "Test place A", to_place: "Test place B", outcome });
const item = (over: Row = {}) => ({ status: "active", name: "Test item", kind: "finished-good", unit: "each", ...over });
const supplier = (over: Row) => ({ name: "Test supplier", supplies: ["test parts"], status: "approved", ...over });
const asset = (over: Row) => ({ name: "Test machine", category: "production-equipment", holds_data: false, custodian: "test-person", acquired: "2025-01-01", cost: 1, currency: "USD", ownership: "owned", status: "in-use", ...over });
const forecast = (months: readonly string[], quantity: number, over: Row = {}) => ({ kind: "demand", status: "approved", scenario: "base", period_start: "2025-10-01", period_end: "2025-12-31", lines: months.map((period) => ({ period, measure: "units", product: "test-product", quantity })), ...over });
const line = { "metric/demand-forecast-error": { status: "active", name: "Test measure", information_need: "test only", kind: "derived", attribute: "error", unit: "share", frequency: "monthly", bands: { breach: 0.2 } } };
const measure = (status: string) => ({ status, name: "Test measure", information_need: "test only", kind: "derived", attribute: "share", unit: "percent", frequency: "monthly" });
const invoice = (over: Row) => ({ direction: "received", status: "issued", invoice_number: "T-1", supplier: "test-supplier", issue_date: "2026-01-02", currency: "USD", lines: [{ description: "test only", line_amount: usd(5) }], payable_amount: usd(5), ...over });
const serviced = (over: Row = {}) => ({ kind: "preventive", summary: "test only", asset: "press", status: "fulfilled", performed: { next_due: "2026-02-01" }, ...over });
const kept = { "maintenance-plan/p": { status: "approved", name: "Test plan", scope: "test only", approach: [{ asset_class: "production-equipment", policy: "calendar", why: "test only" }] } };
const NETWORK = "distribution-network-test-plan-north";
const settled = (over: Row) => ({ question: "test only", status: "decided", options: ["Keep it", "Change the carrier", "Stop using it"], answer: "Change the carrier", decided_by: "test-person", decided_at: "2026-01-10T09:00:00.000Z", ...over });

const CASES: readonly Case[] = [
  { activity: "4.1.1.8", says: "a product with an approved bill of materials gets one request, however often it runs", twice: true, given: { "bill-of-materials/b1": { status: "approved", product: "test-product", lines: [{ item: "test-item", quantity: 1 }] } }, leaves: [{ id: "process-for-test-product", wants: "process", basis: ["bill-of-materials/b1"], says: [/test-product/, /b1/] }] },
  { activity: "4.1.1.8", says: "a draft bill of materials asks for nothing", given: { "bill-of-materials/b1": { status: "draft", product: "test-product", lines: [{ item: "test-item", quantity: 1 }] } }, leaves: [] },

  { activity: "4.1.2.1", says: "three closed months give their mean for the next whole month, once", twice: true, given: three, leaves: [{ id: BASELINE, wants: "forecast", basis: ["sales-order/s1", "sales-order/s2", "sales-order/s3"], says: [/\b20\b/, /2025-10/, /2025-12/] }] },
  { activity: "4.1.2.1", says: "no past sales gives no forecast, and nothing is made up", given: {}, leaves: [] },
  { activity: "4.1.2.1", says: "a draft order, a void one, the month still open and a line with no product are not counted, and the words say how many months there were", given: { ...three, "sales-order/s1": sold("2025-10", 900, { status: "draft" }), "sales-order/s4": sold("2025-12", 900, { status: "void" }), "sales-order/s5": sold("2026-01", 900), "sales-order/s6": sold("2025-12", 900, { lines: [{ id: "a", description: "test units", quantity: 900 }] }) }, leaves: [{ id: BASELINE, wants: "forecast", basis: ["sales-order/s2", "sales-order/s3"], says: [/\b25\b/, /\b(2|two)\b[^.]*months/i] }] },
  { activity: "4.1.2.1", says: "an order that came in later raises a second request that names the first, and the first stays as it was", given: { ...three, [`request/${BASELINE}`]: asked("4.1.2.1", "forecast", "test only: 15 units") }, leaves: [{ id: BASELINE, wants: "forecast", says: [/15 units/] }, { id: `${BASELINE}-2`, wants: "forecast", basis: [`request/${BASELINE}`, "sales-order/s1", "sales-order/s2", "sales-order/s3"], says: [/\b20\b/] }] },

  { activity: "4.1.2.2", says: "a customer's words about an open opportunity are passed on as they said them", given: { "opportunity/o1": { title: "Test opportunity", pipeline_stage: "proposal", source: "inbound", created: "2026-01-02" }, "interaction/i1": { happened_at: "2026-01-05T09:00:00.000Z", kind: "email", direction: "inbound", about: "test only", opportunity: "o1", outcome: "We will need about forty in March" } }, leaves: [{ id: "forecast-i1-customer", wants: "forecast", basis: ["interaction/i1", "opportunity/o1"], says: [/We will need about forty in March/] }] },
  { activity: "4.1.2.2", says: "our own message, and words about a lost opportunity, are not a customer's demand", given: { "opportunity/o1": { title: "Test opportunity", pipeline_stage: "lost", source: "inbound", created: "2026-01-02", outcome: { reason: "test only", from: "buyer" } }, "opportunity/o2": { title: "Test opportunity", pipeline_stage: "lead", source: "inbound", created: "2026-01-02" }, "interaction/i1": { happened_at: "2026-01-05T09:00:00.000Z", kind: "email", direction: "inbound", about: "test only", opportunity: "o1", outcome: "Forty" }, "interaction/i2": { happened_at: "2026-01-05T09:00:00.000Z", kind: "email", direction: "outbound", about: "test only", opportunity: "o2", outcome: "Forty" } }, leaves: [] },

  { activity: "4.1.2.3", says: "a baseline becomes one open decision that shows what customers said beside it", twice: true, given: { [`request/${BASELINE}`]: asked("4.1.2.1", "forecast", "test only: 20 units"), "request/forecast-i1-customer": asked("4.1.2.2", "forecast", "test only: we need forty") }, leaves: [{ id: `agreed-${BASELINE}`, options: 2, says: [/20 units/, /we need forty/, /test-product/, /2026-02/] }] },
  { activity: "4.1.2.3", says: "a baseline a person withdrew is not put to anyone", given: { [`request/${BASELINE}`]: asked("4.1.2.1", "forecast", "test only: 20 units", { status: "withdrawn" }) }, leaves: [] },

  { activity: "4.1.2.5", says: "a closed month outside the line asks for that forecast to be revised, and one inside it does not", given: { ...line, "forecast/f1": forecast(["2025-11", "2025-12"], 20), "sales-order/s2": sold("2025-11", 20), "sales-order/s3": sold("2025-12", 40) }, leaves: [{ id: "forecast-f1-test-product-2025-12-revise", wants: "forecast", basis: ["forecast/f1", "sales-order/s3"], says: [/\b20\b/, /\b40\b/, /\b50\s?%|0\.5/] }] },
  { activity: "4.1.2.5", says: "with no line set by a person nothing is judged", given: { "forecast/f1": forecast(["2025-12"], 20), "sales-order/s3": sold("2025-12", 40) }, leaves: [] },

  { activity: "4.1.2.6", says: "a forecast that missed the line three months running puts the method to a person", given: { ...line, ...three, "forecast/f1": forecast(["2025-10", "2025-11", "2025-12"], 90) }, leaves: [{ id: "forecast-method-test-product", options: 3, says: [/2025-10/, /2025-12/, /\b90\b/] }] },
  { activity: "4.1.2.6", says: "two months are too few to judge a method by", given: { ...line, ...three, "forecast/f1": forecast(["2025-11", "2025-12"], 90) }, leaves: [] },

  { activity: "4.1.5.3", says: "the cases a place must hold and the room they fill are asked for, and an item with no size is named", given: { "procurement-plan/test-plan": plan({ demand: [{ item: "boxed", quantity: 95, place: "Test place A" }, { item: "loose", quantity: 5, place: "Test place A" }] }), "inventory-item/boxed": item({ packaging: [{ level: "case", units: 10, length_mm: 500, width_mm: 400, height_mm: 500 }] }), "inventory-item/loose": item({ name: "Loose test item" }) }, leaves: [{ id: "storage-test-plan-test-place-a", wants: "lease", basis: ["procurement-plan/test-plan", "inventory-item/boxed", "inventory-item/loose"], says: [/\b10 cases/, /\b1(\.0+)? (m3|cubic met)/, /Loose test item|\bloose\b/] }] },
  { activity: "4.1.5.3", says: "a plan nobody approved asks for no room", given: { "procurement-plan/test-plan": plan({ status: "draft", demand: [{ item: "boxed", quantity: 95, place: "Test place A" }] }), "inventory-item/boxed": item() }, leaves: [] },

  { activity: "4.1.7.1", says: "a lane where one delivery of two went wrong is put to a person, once", twice: true, given: { "procurement-plan/test-plan": plan({ lanes: [lane, { ...lane, id: "south", to_place: "Test place C" }] }), "shipment/m1": moved("delivered-late"), "shipment/m2": moved("delivered") }, leaves: [{ id: NETWORK, options: 3, says: [/Test place B/, /\b(1|one) of (2|two)\b/i] }] },
  { activity: "4.1.7.1", says: "a lane where everything arrived well is left alone", given: { "procurement-plan/test-plan": plan({ lanes: [lane] }), "shipment/m2": moved("delivered") }, leaves: [] },

  { activity: "4.1.7.2", says: "a decided change of carrier asks for a supplier", given: { "procurement-plan/test-plan": plan({ lanes: [lane] }), [`decision-record/${NETWORK}`]: settled({}) }, leaves: [{ id: "supplier-for-test-plan-north", wants: "supplier", basis: [`decision-record/${NETWORK}`, "procurement-plan/test-plan"], says: [/Test place A/, /Test place B/, /2026-01-10/] }] },
  { activity: "4.1.7.2", says: "a decision to keep the lane asks for nobody", given: { "procurement-plan/test-plan": plan({ lanes: [lane] }), [`decision-record/${NETWORK}`]: settled({ answer: "Keep it" }) }, leaves: [] },

  { activity: "4.2.1.3", says: "an only source in use gets a request that names what comes from it", given: { "supplier/only": supplier({ single_source: true }), "supplier/other": supplier({ single_source: false, risk_class: "routine" }), "inventory-item/part": item({ name: "Test part", supplier: "only" }) }, leaves: [{ id: "continuity-plan-for-only", wants: "continuity-plan", basis: ["supplier/only", "inventory-item/part"], says: [/only source|single source/i, /Test part|\bpart\b/] }] },
  { activity: "4.2.1.3", says: "a supplier no longer used needs no plan", given: { "supplier/only": supplier({ single_source: true, status: "retired" }) }, leaves: [] },

  { activity: "4.3.1.5", says: "production equipment with no approved plan asks for one plan, not one for each machine", given: { "fixed-asset/press": asset({}), "fixed-asset/saw": asset({}) }, leaves: [{ id: "maintenance-plan-for-production-equipment", wants: "maintenance-plan", basis: ["fixed-asset/press", "fixed-asset/saw"], says: [/press/, /saw/] }] },
  { activity: "4.3.1.5", says: "a machine under a plan asks for its next service on the day it is due", given: { ...kept, "fixed-asset/press": asset({}), "work-order/w1": serviced() }, leaves: [{ id: "work-order-for-press-2026-02-01", wants: "work-order", basis: ["fixed-asset/press", "work-order/w1"], says: [/2026-02-01/] }] },
  { activity: "4.3.1.5", says: "a service that was never done gives no next day", given: { ...kept, "fixed-asset/press": asset({}), "work-order/w1": serviced({ status: "cancelled" }) }, leaves: [] },

  { activity: "4.3.1.6", says: "a machine in repair with nobody asked gets a request, once", twice: true, given: { "fixed-asset/press": asset({ status: "in-repair" }) }, leaves: [{ id: "work-order-for-press-repair-2026-01-15", wants: "work-order", basis: ["fixed-asset/press"], says: [/press|Test machine/] }] },
  { activity: "4.3.1.6", says: "one whose repair is already ordered is not asked for again", given: { "fixed-asset/press": asset({ status: "in-repair" }), "work-order/w1": { kind: "corrective", summary: "test only", asset: "press", status: "approved" } }, leaves: [] },
  { activity: "4.3.1.6", says: "a request from an earlier day that still waits is joined", given: { "fixed-asset/press": asset({ status: "in-repair" }), "request/work-order-for-press-repair-2026-01-12": asked("4.3.1.6", "work-order", "test only", { basis: ["fixed-asset/press"] }) }, leaves: [{ id: "work-order-for-press-repair-2026-01-12", wants: "work-order", says: [/test only/] }] },

  { activity: "4.3.3.6", says: "a rejected lot asks for corrective action and says which characteristic failed", given: { "inspection/n1": { kind: "final", lot: "l1", inspected_at: "2026-01-12T09:00:00.000Z", verdict: "reject", readings: [{ characteristic: "Test width", units_failed: 4 }, { characteristic: "Test weight", units_failed: 0 }] } }, leaves: [{ id: "corrective-action-for-n1", wants: "corrective-action", basis: ["inspection/n1", "lot/l1"], says: [/reject/, /Test width/, /\b4\b/, /^(?!.*Test weight)/s] }] },
  { activity: "4.3.3.6", says: "a lot accepted with a concession asks for nothing", given: { "inspection/n1": { kind: "final", inspected_at: "2026-01-12T09:00:00.000Z", verdict: "accept-with-concession" } }, leaves: [] },

  { activity: "4.3.4.1", says: "the first item traced by lot puts the numbering to a person, once for the business", twice: true, given: { "inventory-item/a": item({ traced_by: "lot" }), "inventory-item/b": item({ traced_by: "lot" }) }, leaves: [{ id: "lot-numbering", options: 3, says: [/lot/i] }] },
  { activity: "4.3.4.1", says: "a business that traces nothing by lot is not asked", given: { "inventory-item/a": item({ traced_by: "serial" }), "inventory-item/b": item({ traced_by: "lot", status: "retired" }) }, leaves: [] },

  { activity: "4.4.1.3", says: "a requirement nobody was given asks for a supplier, and one somebody has does not", given: { "supplier/s": supplier({}), "procurement-plan/test-plan": plan({ requirements: [{ id: "cold", requirement: "Kept cold", promise: "Arrives fresh" }, { id: "fast", requirement: "Two days", promise: "Arrives soon", met_by: "s" }] }) }, leaves: [{ id: "supplier-for-test-plan-cold", wants: "supplier", basis: ["procurement-plan/test-plan"], says: [/Kept cold/, /Arrives fresh/] }] },
  { activity: "4.4.1.3", says: "a plan nobody approved asks for nobody", given: { "procurement-plan/test-plan": plan({ status: "draft", requirements: [{ id: "cold", requirement: "Kept cold", promise: "Arrives fresh" }] }) }, leaves: [] },

  { activity: "4.4.1.6", says: "each of the three measures that is missing or retired is asked for", given: { "procurement-plan/test-plan": plan({}), "metric/delivered-on-time": measure("active"), "metric/delivered-in-full": measure("retired") }, leaves: ["delivered-in-full", "transport-cost-per-unit"].map((m) => ({ id: `metric-${m}`, wants: "metric", basis: ["procurement-plan/test-plan"], says: [m === "delivered-in-full" ? /in full/i : /cost/i] })) },
  { activity: "4.4.1.6", says: "with no approved distribution plan there is nothing to measure", given: {}, leaves: [] },

  { activity: "4.4.4.3", says: "a run whose vehicle is in repair, and one with none named, each ask for a vehicle, and a carrier's run does not", given: { "supplier/c": supplier({}), "fixed-asset/van": asset({ name: "Test van", category: "vehicle", status: "in-repair" }), "procurement-plan/test-plan": plan({ dispatches: [{ id: "r1", vehicle: "van", from_place: "Test place A", stops: [{ place: "Test place B" }] }, { id: "r2", from_place: "Test place A", stops: [{ place: "Test place B" }] }, { id: "r3", carrier: "c", from_place: "Test place A", stops: [{ place: "Test place B" }] }] }) }, leaves: [{ id: "vehicle-for-test-plan-r1", wants: "fixed-asset", basis: ["procurement-plan/test-plan", "fixed-asset/van"], says: [/repair/] }, { id: "vehicle-for-test-plan-r2", wants: "fixed-asset", basis: ["procurement-plan/test-plan"], says: [/Test place A/] }] },
  { activity: "4.4.4.3", says: "a run whose vehicle can go asks for nothing", given: { "fixed-asset/van": asset({ category: "vehicle" }), "procurement-plan/test-plan": plan({ dispatches: [{ id: "r1", vehicle: "van", from_place: "Test place A", stops: [{ place: "Test place B" }] }] }) }, leaves: [] },

  { activity: "4.4.4.4", says: "the later of two invoices with one supplier's number is asked about", given: { "invoice/v1": invoice({}), "invoice/v2": invoice({ issue_date: "2026-01-09" }) }, leaves: [{ id: "invoice-v2-billed-twice", wants: "invoice", basis: ["invoice/v1", "invoice/v2"], says: [/T-1/] }] },
  { activity: "4.4.4.4", says: "the same number from another supplier, and one that is void, are not billed twice", given: { "invoice/v1": invoice({}), "invoice/v2": invoice({ supplier: "other-supplier" }), "invoice/v3": invoice({ status: "void" }) }, leaves: [] },
];

let pass = 0, fail = 0;
const ok = (holds: boolean, says: string, saw = ""): void => {
  if (holds) { pass += 1; console.log(`pass  ${says}`); } else { fail += 1; console.log(`FAIL  ${says}${saw ? `\n      ${saw}` : ""}`); }
};

// The specification itself: it covers every silent activity once, and names only fields that exist.
const register = JSON.parse(readFileSync(new URL("./document-contents.json", import.meta.url), "utf8")) as Register;
const silent = register.rows.filter((r) => r.writes.length === 0).map((r) => r.activity).toSorted();
const said = [...SILENT.map((s) => s.activity), ...Object.values(WAITING).flat(), ...WORKED_OUT].toSorted();
ok(JSON.stringify(said) === JSON.stringify(silent), `the ${silent.length} activities the register says write no record are each here once`, `not the same: ${[...said.filter((a) => !silent.includes(a)), ...silent.filter((a) => !said.includes(a))].join(", ") || "one is here twice"}`);
const unknown = SILENT.flatMap((s) => [...s.reads.flatMap((r) => r.fields.map((f) => [r.record.id, f] as const)), ...Object.keys(s.holds).map((f) => [s.writes.id, f] as const)].filter(([t, f]) => !definesPath(t, f)).map(([t, f]) => `${s.activity} ${t}.${f}`));
ok(unknown.length === 0, "every field it reads or writes is one its record type defines", unknown.join(", "));
const bare = SILENT.filter((s) => { const mine = CASES.filter((c) => c.activity === s.activity); return !mine.some((c) => c.leaves.length > 0) || !mine.some((c) => c.leaves.length === 0); });
ok(bare.length === 0, "every one of the 18 has a case that writes and a case that must write nothing", bare.map((s) => s.activity).join(", "));

/** The process with one activity in it, which takes the ones before it as met. Its tasks, guard and check are the real ones. */
const alone = (activity: string): Program => {
  const p = programs.find((x) => activity.startsWith(`${x.id}.`)), a = p?.activities[activity];
  if (!p || !a) throw new Error(`no program holds ${activity}`);
  const before = (f: Facts): Facts => ({ ...f, met: new Set([...f.met, ...Object.keys(p.activities).filter((x) => x !== activity)]) });
  const written = Object.keys(a.tasks).length > 0;
  return { ...p, activities: { [activity]: written ? { ...a, entry: { ...a.entry, needs: [], holds: (f: Facts) => a.entry.holds(before(f)) } } : a } };
};

const pg = await startPostgres(), db = await pg.database();
await pg.sql(db, makeTables.pipe(Effect.andThen(makeRecordTables), Effect.provide(NodeFs)));
await Effect.runPromise(makeJobTables(Redacted.make(pg.url("owner", db))));
const dir = mkdtempSync(join(tmpdir(), "naive-silent-"));
writeFileSync(join(dir, "naive.config.json"), "{}");
Object.assign(process.env, { NAIVE_NOW: TODAY, NAIVE_JOBS_URL: pg.url("naive_jobs", db) });
const app = ManagedRuntime.make(RecordsLive.pipe(Layer.provideMerge(PgClient.layer({ url: Redacted.make(pg.url("naive_app", db)) }))));

const held = await app.runPromise(Effect.context<Layer.Success<typeof RecordsLive> | Layer.Success<ReturnType<typeof PgClient.layer>>>());

/** Keeps the given records in a test business of the case's own, runs the activity, and reads back every request and decision there is. */
const play = async (c: Case, n: number): Promise<{ readonly rows: readonly Row[]; readonly why: string }> => {
  const key = `test-key-${n}`;
  await pg.sql(db, found({
    business: { id: `test-business-${n}`, name: "Test Business" }, people: [{ id: `test-person-${n}`, name: "Test Person", role: "founder", key }],
    rights: { founder: { "*": ["read", "write", "approve"] } }, gated: [],
  }));
  await app.runPromise(Effect.gen(function* () {
    const r = yield* Records, who = yield* r.connect(key);
    for (const [at, value] of Object.entries(c.given)) {
      const [type = "", id = ""] = at.split("/");
      yield* r.change(who, { type, id, base: 0, value: { id, ...value }, reads: [] });
    }
  }));
  let why = "";
  for (let i = 0; i < (c.twice ? 2 : 1); i++) {
    why = await runPromise(onPostgres(key, () => startRun(alone(c.activity), dir, { saved: {} })).pipe(Effect.provideContext(held),
      Effect.map((s) => s.kind === "under-way" ? s.why : `${s.trace.outcome}: ${s.trace.why}`), Effect.catch((e) => Effect.succeed(`refused: ${e.message}`))));
  }
  const rows = await app.runPromise(Effect.gen(function* () {
    const r = yield* Records, who = yield* r.connect(key);
    return [...yield* r.list(who, "request"), ...yield* r.list(who, "decision-record")];
  }));
  return { rows: rows.map((r) => r.value), why };
};

/** What is wrong with what an activity left, or null. The records the case itself kept are not the activity's. */
const wrong = (c: Case, rows: readonly Row[]): string | null => {
  const spec = SILENT.find((s) => s.activity === c.activity), type = spec?.writes.id;
  const before = new Set(Object.keys(c.given).filter((k) => k.startsWith("request/") || k.startsWith("decision-record/")).map((k) => k.split("/")[1]));
  const extra = rows.filter((r) => !before.has(r["id"] as string) && !c.leaves.some((l) => l.id === r["id"])).map((r) => String(r["id"]));
  if (extra.length) return `it also wrote ${extra.join(", ")}`;
  for (const l of c.leaves) {
    const r = rows.find((x) => x["id"] === l.id);
    if (!r) return `no ${type} ${l.id} was written`;
    if (type === "request" && (r["from"] !== c.activity || r["status"] !== "requested" || r["wants"] !== l.wants)) return `${l.id} is from ${String(r["from"])}, wants ${String(r["wants"])} and is ${String(r["status"])}`;
    if (type === "decision-record" && (r["status"] !== "open" || (r["options"] as readonly unknown[] | undefined)?.length !== l.options || r["answer"])) return `${l.id} is ${String(r["status"])} with options ${JSON.stringify(r["options"])}`;
    if (l.basis && JSON.stringify([...(r["basis"] as readonly string[] | undefined) ?? []].toSorted()) !== JSON.stringify([...l.basis].toSorted())) return `${l.id} rests on ${JSON.stringify(r["basis"])} and not on ${l.basis.join(", ")}`;
    const words = [r["about"], r["question"], r["note"], ...(r["options"] as readonly string[] | undefined) ?? []].filter(Boolean).join("\n");
    const unsaid = l.says.filter((x) => !x.test(words));
    if (unsaid.length) return `${l.id} does not say ${unsaid.join(" or ")}: ${words}`;
  }
  return null;
};

const only = process.argv[2], cases = CASES.filter((c) => !only || c.activity === only), wrote = new Set<string>();
const played: { readonly c: Case; readonly problem: string | null; readonly why: string }[] = [];
for (const [n, c] of cases.entries()) {
  const { rows, why } = await play(c, n);
  const problem = wrong(c, rows);
  if (problem === null && c.leaves.some((l) => !(`request/${l.id}` in c.given))) wrote.add(c.activity);
  played.push({ c, problem, why });
}
for (const { c, problem, why } of played) {
  const idle = problem === null && !wrote.has(c.activity) ? "it has never written anything, so writing nothing here proves nothing" : problem;
  ok(idle === null, `${c.activity} ${c.says}`, `${idle ?? ""} (the run: ${why.slice(0, 160)})`);
}
console.log(`${pass} pass, ${fail} fail; ${wrote.size} of the ${new Set(cases.map((c) => c.activity)).size} activities write what they should`);
await app.dispose();
await pg.stop();
if (fail > 0) process.exitCode = 1;
