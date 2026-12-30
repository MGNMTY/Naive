// 9.6.3.2: a driver asks for a fuel card with a higher limit than the rules allow without asking.
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { FinancialInstrument } from "../../../../records/types/financial-instrument.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { type Example, type Rec, type Result, rec } from "../what-an-activity-writes.ts";

const LEFT = "Card credit left if this card is granted";
const usd = (value: number) => ({ value, currency: "USD" });
const card = (id: string, status: "active" | "proposed", limit: number, purpose: string): Rec => rec(FinancialInstrument, { id, status, kind: "credit-card", counterparty: "test-bank", limit: usd(limit), purpose });
const limits = (one: number, all: number) => [{ id: "one-card", name: "Most on one card in a month without asking", amount: usd(one) }, { id: "all-cards", name: "Most on all cards together in a month", amount: usd(all) }];
const founder = { id: "test-founder", name: "Test Founder", role: "founder", reports_to: null }, ana = { id: "test-ana", name: "Test Ana", role: "Test driver", reports_to: "test-founder" };
const cites = (...refs: string[]) => ({ citations: refs.map((ref) => ({ ref })) });
/** The question as it is opened. What is asked for, the rules, the role and past spending each show in its words. */
const question = ({ asked = 500, most = 300 as number | null, role = "Test driver", fuel = 120 as number | null, noFuel = "past spending on fuel was not checked" } = {}): Rec => rec(DecisionRecord, {
  id: "card-test-card-asked", question: "Does Test Ana get a company card? It is asked for so that Test Ana can buy test fuel.", status: "open",
  options: [`${asked} USD a month, as asked`, ...(most === null ? [] : [`${most} USD a month, the most the rules allow without asking`]), "No card"],
  reasons: [
    { claim: `Test Ana is a ${role}, and ${fuel === null ? noFuel : `test fuel already costs ${fuel} USD a month`}`, kind: "for", ...cites("people/people.json", ...(fuel === null ? [] : ["finance/spend/test-fuel.json"])) },
    ...(most === null ? [] : [{ claim: `The rules give a card only to those who buy for the business, and ${asked} USD is above the ${most} USD they allow without asking`, kind: "against" as const, ...cites("legal/policies/test-cards.json") }]),
  ],
});
const then = (leaves: readonly Rec[], left: number | null = 700): Result => ({ leaves, says: { [LEFT]: left } });
const noRules = then([question({ most: null })], null), noSpend = then([question({ fuel: null })]);

export const example: Example = {
  business: [
    rec(People, { venture: "test-business", mode: "team", people: [founder, ana] }),
    rec(Policy, { id: "test-cards", status: "approved", title: "Test card policy", topic: "treasury", purpose: "Say who may hold a card", scope: "Every company card", owner: "test-founder", rules: [{ id: "buyers", text: "A card goes only to those who buy for the business" }], limits: limits(300, 2000), effective_from: "2026-01-01", review_date: "2027-01-01" }),
    rec(SpendRegister, { id: "test-fuel", vendor: "Test Fuel Station", purpose: "Test fuel for deliveries", amount: 120, currency: "USD", cadence: "monthly", account: "test-account", function: "service-delivery", status: "active" }),
    card("test-card-held", "active", 800, "Test tools"), card("test-card-asked", "proposed", 500, "Test Ana can buy test fuel"),
  ],
  then: then([question()]),
  missing: [
    { input: People, set: null }, { input: Policy, set: null, then: noRules },
    { input: SpendRegister, set: null, then: noSpend }, { input: FinancialInstrument, set: null },
  ],
  notGoodEnough: [
    { input: People, set: { people: [founder, { ...ana, role: "" }] }, when: "the person's role is not written" },
    { input: Policy, set: { limits: undefined }, when: "the rules give no limit", then: noRules },
    { input: SpendRegister, set: { cadence: "usage" }, when: "the charge is metered, so its amount is not what a month costs", then: then([question({ fuel: null, noFuel: "what test fuel costs in a month is not known" })]) },
    { input: FinancialInstrument, set: { limit: undefined }, when: "a card has no limit written" },
  ],
  changed: [
    { input: People, set: { people: [founder, { ...ana, role: "Test shift lead" }] }, then: then([question({ role: "Test shift lead" })]) },
    { input: Policy, set: { limits: limits(400, 2500) }, then: then([question({ most: 400 })], 1200) },
    { input: SpendRegister, set: { amount: 150 }, then: then([question({ fuel: 150 })]) },
    { input: FinancialInstrument, set: { limit: usd(450) }, then: then([question({ asked: 450 })], 1100) },
  ],
  takenBack: [
    { input: People, set: { people: [founder] } },
    { input: Policy, set: { status: "retired" }, then: noRules },
    { input: SpendRegister, set: { status: "cancelled" }, then: noSpend },
    { input: FinancialInstrument, set: { status: "retired" }, then: then([], null) },
  ],
  answered: [{
    record: DecisionRecord, set: { status: "decided", answer: "300 USD a month, the most the rules allow without asking", decided_at: "2026-03-03T10:00:00Z", decided_by: "test-founder", provenance: { drafted_by: { kind: "agent" }, approved_by: "test-founder", approved_at: "2026-03-03T10:00:00Z", phase: "beachhead" } },
    input: FinancialInstrument, change: { limit: usd(450) }, leaves: [],
  }],
};
