// One filled record of each of the twenty-three types Assets owns, with every field used once. TEST ONLY: the words, dates
// and sums are made up to try the fields and say nothing about any business. Nine are written here, and the fourteen of
// needed-types.ts are in test-records-of-needed-types.ts. The tests beside this file read them all from TEST_RECORDS.
import type { Json } from "../../records/validate.ts";
import { NEEDED_TEST_RECORDS } from "./test-records-of-needed-types.ts";

const day = "2026-12-26";
const usd = (value: number) => ({ value, currency: "USD" });

export const TEST_RECORDS: Readonly<Record<string, { readonly [field: string]: Json }>> = {
  "fixed-asset": {
    id: "test-laptop", name: "TEST laptop", category: "computer", serial: "TEST-0001", model: "TEST maker, model 1", holds_data: true,
    custodian: "test-person", location: "TEST desk", handovers: [{ id: "first", date: day, released_by: "test-person", accepted_by: "test-helper" }],
    serviced_by: "test-repairer", acquired: "2026-01-05", out_of_service: day, replaces: "test-old-laptop", project: "test-project",
    cost: 1200, currency: "USD", ownership: "leased", owner: "test-lessor", capitalized: true, useful_life_months: 36, warranty_end: "2027-01-05",
    spend: "test-spend", purchase_order: "test-order", lease: "test-lease", status: "disposed",
    disposal: { date: day, method: "sold", wiped: true, recipient: "test-buyer", evidence: "TEST receipt", proceeds: 300 }, note: "TEST note",
    in_use_on: "2026-01-12", moves: [{ on: "2026-03-02", from: "TEST workshop", to: "TEST desk", why: "TEST the work moved to the studio" }],
    worth: [{ amount: 300, as_of: "2026-12-20", basis: "TEST offer", by: "test-buyer" }],
    spread: [
      { for: "tax", method: "TEST declining balance", life_months: 60, end_worth: 0, tax_class: "TEST five-year class", business_share: 100, first_year: 240 },
      { for: "books", method: "straight-line", end_worth: 120 },
    ],
    changes: [{ kind: "improvement", on: "2026-02-10", amount: 100, why: "TEST more memory" }],
  },
  lease: {
    id: "test-lease", kind: "premises", counterparty: "TEST landlord",
    premises: [{ id: "studio", name: "TEST studio", area: 40, unit: "sqm", permitted_use: "TEST office use", rights: "TEST shared hall" }],
    start: "2026-01-01", end: "2027-12-31", rent: { amount: 900, currency: "USD", cadence: "monthly", escalation: "TEST 3% each year" }, deposit: 1800,
    security_terms: "TEST covers unpaid rent and damage, released 30 days after the end",
    other_charges: [{ id: "service", name: "TEST service charge", amount: 80, cadence: "monthly" }],
    incentives: [{ id: "free-month", what: "TEST first month free", value: 900, until: "2026-01-31" }],
    auto_renews: false, notice_days: 60, break_clause: "TEST break after a year",
    renewal_options: [{ id: "first", months: 12, rent: "TEST at the rent then paid", notice_by: "2027-09-30" }],
    personal_guarantee: false, insurance_required: "TEST liability cover", spend: "test-spend", document: "TEST place of the signed copy",
    handback: { meter_readings: [{ id: "power", meter: "TEST power meter", reading: "10422 kWh", read_on: day }], deposit_returned: 1700 },
    status: "ended", note: "TEST note",
  },
  "work-order": {
    id: "test-repair", updated: day, status: "draft", asset: "test-laptop", site: "test-studio", reason: "TEST the screen goes dark", kind: "corrective",
    summary: "TEST replace the screen", follows: "test-inspection", priority: "high", requested_by: "test-person", requested_on: "2026-12-20",
    assigned_to: "test-helper", planned_start: "2026-12-22", due: day, supplier: "test-repairer", licensed_work: false, plan: "test-plan",
    cost: usd(240), spend: "test-spend", decision: "test-decision",
    documents: [{ id: "fault", kind: "photo", name: "TEST photo of the fault", kept_at: "TEST folder" }],
    failure: { mode: "TEST goes dark", cause: "TEST worn cable", detected: "2026-12-19" },
    performed: {
      started: "2026-12-22", finished: "2026-12-23", by: "test-helper", hours: 2, labour_cost: 90,
      checks: [{ id: "screen", check: "TEST screen stays lit", result: "ok", by: "test-helper", on: "2026-12-23" }],
      parts_fitted: [{ id: "screen", part: "TEST screen", part_number: "TEST-SCR-1", quantity: 1, unit_price: 150 }],
      temporary: false, downtime_days: 1.5, parts: ["TEST screen"], result: "TEST screen replaced", next_due: "2027-12-23",
    },
    defects: [{
      id: "scratch", location: "TEST lid", breach: "TEST no scratches agreed, one found", clause: "TEST clause 4", found: "2026-12-23", remedy: "TEST new lid",
      cost: 40, due: "2027-01-10", response: "TEST agreed", owner: "test-repairer", closed: "2027-01-09", confirmed_by: "test-person",
    }],
  },
  "maintenance-plan": {
    id: "test-plan", updated: day, status: "draft", name: "TEST maintenance plan", scope: "TEST the computers", goals: ["test-goal"], assumptions: ["TEST eight hours of use a day"],
    period: { from: "2027-01-01", to: "2027-12-31" },
    approach: [{ asset_class: "computer", policy: "replace-on-cycle", interval_months: 36, why: "TEST a dead laptop stops all work", basis: "TEST maker's manual", done_by: "supplier" }],
    targets: [{ id: "days-out", measure: "TEST days out of use", metric: "test-metric", target: 2, unit: "days", current: 3 }],
    capital_lines: [{ id: "laptop", item: "TEST laptop", need_by: "2027-06-01", cost: usd(1300), goal: "test-goal", funding: "finance", replaces: "test-laptop", guaranteed_by: "test-person", purchase_orders: ["test-new-laptop-order"] }],
    budget: "test-budget", priority_rules: [{ id: "now", priority: "immediate", test: "TEST someone could be hurt", respond_within_hours: 4, raise_when: "TEST it spreads" }],
    owner: "test-person", review_due: "2027-06-30",
  },
  permit: {
    id: "test-permit", updated: day, status: "draft", kind: "building", authority: "TEST city office", work: "TEST a partition wall", applicant: "test-person", site: "test-studio",
    lease: "test-lease", asset: "test-laptop", contractor: "test-builder", valuation: usd(5000), fee: usd(120), reference: "TEST-42",
    building_facts: [{ id: "floors", fact: "floors", value: "2" }], issued: "2026-11-01", expires: "2027-05-01",
    inspections: [{ id: "frame", name: "TEST framing", scheduled: "2026-12-01", date: "2026-12-02", result: "pass" }], conditions: "TEST no work at night",
  },
  "hazardous-substance": {
    id: "test-solvent", updated: day, status: "proposed", name: "TEST solvent", supplier: "test-supplier", un_number: "UN1993", shipping_name: "TEST flammable liquid",
    transport_class: "3, PG II", emergency_phone: "TEST number on the sheet", hazard_classes: ["TEST flammable liquid 2"], hazard_statements: ["H225"],
    storage: "TEST away from heat", handling: "TEST never near a flame", emergency_steps: "TEST rinse with water", protection: "TEST gloves",
    controls_held: ["labelling", "training"], sds: { source: "TEST sheet", version: "1", read_on: day }, quantity: { amount: 2, unit: "l" },
    location: "TEST cabinet", used_in: ["TEST workshop"], expires: "2027-12-31",
  },
  "waste-manifest": {
    id: "test-load", updated: day, status: "draft", tracking_number: "123456789ABC", epa_ids: { generator: "TEST-G", transporter: "TEST-T", facility: "TEST-F" },
    transporter: "test-carrier", other_transporters: [{ id: "second", transporter: "test-second-carrier", epa_id: "TEST-T2" }], facility: "test-facility",
    shipped_from: "TEST workshop", emergency_phone: "TEST number answered day and night",
    wastes: [{ id: "one", substance: "test-solvent", shipping_name: "TEST waste flammable liquid", un_number: "UN1993", containers: { count: 1, type: "DM" }, quantity: { amount: 20, unit: "kg" }, waste_codes: ["D001"] }],
    assets: ["test-laptop"], special_handling: "TEST keep upright", shipped: "2026-12-01", received: "2026-12-04", discrepancy: "TEST none", certified_by: "test-person",
    cost: usd(300), spend: "test-spend", evidence: "TEST signed copy", keep_until: "2029-12-04",
  },
  "access-grant": {
    id: "test-key", updated: day, status: "proposed", holder: "test-helper", contractor: "test-builder", kind: "key", site: "test-studio", lease: "test-lease", areas: ["TEST front door"],
    reason: "TEST opens the studio", hours: "TEST weekdays", identifier: "TEST-7", issued: "2026-02-01", issued_by: "test-person", approved_by: "test-person",
    acknowledged: "2026-02-01", expires: "2026-12-31", returned: { date: day, to: "test-person", method: "handed-back" }, last_reviewed: day,
  },
  "property-option": {
    id: "test-option", updated: day, status: "proposed", name: "TEST studio", kind: "premises", tenure: "lease", plans: ["TEST floor plan"], location: "TEST quarter",
    area: { amount: 40, unit: "sqm" }, capacity: 6, rent: { ...usd(900), cadence: "monthly", escalation: "TEST 3% each year" },
    other_costs: [{ id: "power", name: "TEST power", amount: usd(60), cadence: "monthly" }], fit_out: usd(2000), exit_cost: usd(500), term_months: 24,
    available_from: "2027-02-01", source: { listing: "TEST listing", read_on: day }, requirements_met: [{ requirement: "TEST step-free door", met: "yes", needed: true, note: "TEST seen" }],
    lease: "test-lease",
  },
  ...NEEDED_TEST_RECORDS,
};
