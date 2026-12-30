// One good record of each type a silent activity reads. TEST ONLY: every word, date and sum is made up.
import type { Json } from "../../records/validate.ts";
import { TEST_RECORDS } from "./test-records.ts";

type Value = Readonly<Record<string, Json>>;
const of = (type: string): Value => TEST_RECORDS[type] ?? {};

export const TEST_INPUTS: Readonly<Record<string, Value>> = {
  goal: { id: "test-goal", statement: "TEST teach twenty people a week", kind: "venture", status: "active", due: "2027-06-01" },
  "strategic-initiative": { id: "test-initiative", name: "TEST open a studio", serves: ["test-goal"], starts: "2027-01-01", ends: "2027-06-01", status: "active" },
  "team-plan": { venture: "test-business", roles: [{ id: "test-coach", name: "TEST coach", occupant: "person", needed_by: "beachhead", status: "open" }] },
  requirement: { id: "test-need", statement: "TEST a room for six people with a step-free door", derives_from: ["test-goal"], constrains: ["assets"], status: "active" },
  budget: {
    id: "test-budget", title: "TEST budget", currency: "USD", scenario: "base", start: "2027-01", end: "2027-12", opening_cash: { amount: 500, as_of: "2026-12-26", source: "money/_summary" },
    lines: [{ category: "equipment", period: "2027-06", kind: "spend", amount: 0, source: "TEST nothing set aside" }],
  },
  supplier: { id: "test-builder", name: "TEST builder", supplies: ["TEST building work"], status: "approved" },
  risk: {
    id: "test-risk", title: "TEST the builder is late", cause: "TEST one crew", consequence: "TEST the studio opens late", category: "operational", owner: "test-person",
    likelihood: { low: 0.1, high: 0.3 }, impact: { low: 100, high: 900, currency: "USD", estimate: { basis: "TEST a guess", by: "test-person" } }, treatment: "reduce", treatment_plan: "TEST a second crew on call", status: "open", review_date: "2027-03-01",
  },
  obligation: {
    id: "test-duty", title: "TEST yearly report", kind: "report", authority: "TEST office", basis: "TEST rule 1", recurrence: "annual", due_date: "2027-04-01", prep_days: 14, owner: "test-person", status: "upcoming",
  },
  metric: { id: "test-metric", status: "active", name: "TEST days out of use", information_need: "TEST do machines stand still too long", kind: "base", entity: "TEST machines", attribute: "TEST days they stand still", unit: "days", target: { value: 2, direction: "down" } },
  "metric-reading": { id: "test-reading", metric: "test-metric", as_of: "2026-12-25", value: 5, count: 3 },
  contract: { id: "test-service", title: "TEST service contract", counterparty: "test-repairer", contract_type: "service", status: "issued", terms: [{ id: "speed", kind: "obligation", text: "TEST repaired within two days" }] },
  "maintenance-plan": { ...of("maintenance-plan"), status: "approved" },
  "fixed-asset": { ...of("fixed-asset"), status: "in-use", disposal: null, out_of_service: null },
  lease: { ...of("lease"), status: "active" },
  "work-order": { ...of("work-order"), status: "fulfilled" },
  permit: { ...of("permit"), status: "approved" },
  "hazardous-substance": { ...of("hazardous-substance"), status: "active" },
  "waste-manifest": { ...of("waste-manifest"), status: "issued" },
};

/** What a record carries beside its status once it was taken back, where its type asks for more. */
export const TAKEN_BACK_WITH: Readonly<Record<string, Value>> = {
  requirement: { deleted: { by: "Test Person", at: "2026-12-26", why: "TEST no longer needed" } },
  "fixed-asset": { disposal: { date: "2026-12-26", method: "sold", wiped: true } },
};
