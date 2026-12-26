// The records the worked examples start from. Every value is a test value of a test business; none is a fact about a
// customer.

import type { Value } from "./shape.ts";

const at = (day: string, hour = "09"): string => `${day}T${hour}:00:00Z`;

/** A closed question, answered in two hours after ten minutes of work, about billing. */
export const question: Value = {
  id: "test-question", opened: at("2026-11-03"), first_response: at("2026-11-03", "10"), resolved: at("2026-11-03", "11"), channel: "email",
  kind: "question", summary: "Test question", reason: "billing", customer: "test-customer", product: "test-product", handling_minutes: 10, status: "closed", resolution: "Test answer",
};
/** Two upheld complaints about late delivery, thirty minutes of work each. */
export const complaint: Value = {
  id: "test-complaint", opened: at("2026-11-10"), resolved: at("2026-11-12"), channel: "email", kind: "complaint", summary: "Test complaint", reason: "delivery",
  customer: "test-customer", product: "test-product", handling_minutes: 30, status: "closed", resolution: "Test remedy", complaint: { issues: [{ issue: "Test issue", finding: "upheld" }] },
};
export const secondComplaint: Value = { ...complaint, id: "test-complaint-two", opened: at("2026-11-17"), resolved: at("2026-11-18") };
/** A claim under a warranty. It is a support case with that reason until a warranty claim has a type of its own. */
export const claim: Value = {
  id: "test-claim", opened: at("2026-11-20"), channel: "email", kind: "request", summary: "Test claim", reason: "warranty", customer: "test-customer", product: "test-product",
  order: "test-order", root_cause: "Test cause", status: "open",
};
export const cases: readonly Value[] = [question, complaint, secondComplaint];

/** The month's three cases came after two in September and four in October, so a month brings three on average. */
export const earlier: readonly Value[] = [
  ...["01", "02"].map((d) => ({ ...question, id: `test-september-${d}`, opened: at(`2026-09-${d}`), first_response: at(`2026-09-${d}`, "10"), resolved: at(`2026-09-${d}`, "11") })),
  ...["01", "02", "03", "04"].map((d) => ({ ...question, id: `test-october-${d}`, opened: at(`2026-10-${d}`), first_response: at(`2026-10-${d}`, "10"), resolved: at(`2026-10-${d}`, "11") })),
];

const response = (id: string, of: string, score: number): Value => ({ id, survey: "test-survey", customer: "test-customer", case: of, product: "test-product", answered_at: at("2026-11-21"), answers: [{ question: "rate", score }] });
/** The question scored 4, the complaints 2 and 1. */
export const responses: readonly Value[] = [response("test-answer", "test-question", 4), response("test-answer-two", "test-complaint", 2), response("test-answer-three", "test-complaint-two", 1)];

export const product: Value = { id: "test-product", name: "Test product", description: "Test description" };
/** Ten hours worked in November. */
export const timesheet: Value = { id: "test-timesheet", person: "test-person", period_start: "2026-11-01", period_end: "2026-11-30", status: "approved", entries: [{ id: "one", date: "2026-11-03", hours: 10, pay_code: "regular" }] };
export const roles: Value = { venture: "test-business", roles: [{ id: "support", name: "Test support", occupant: "person", needed_by: "beachhead", status: "filled" }] };
export const supplier: Value = { id: "test-supplier", name: "Test supplier", supplies: ["Test part"], status: "approved" };
export const duty: Value = {
  id: "test-duty", title: "Test report", kind: "report", authority: "Test authority", basis: "Test rule", recurrence: "monthly", due_date: "2026-12-15", prep_days: 5, owner: "founder", status: "upcoming",
};
export const recall: Value = { id: "test-recall", status: "in-progress", product: "test-product", hazard: "Test hazard", severity: "high", remedy: "refund", units: 10, notified: 8, remedied: 6 };
export const harmed: Value = { ...question, id: "test-harm", kind: "problem", severity: "P0", harm: { occurred_on: "2026-11-02", outcome: "injury", description: "Test harm" } };

/** The sale the claim is about. */
export const sale: Value = { id: "test-order", customer: "test-customer", issue_date: "2026-05-01", status: "settled", lines: [{ id: "one", description: "Test line", product: "test-product", quantity: 1 }] };

/** What a measure is and where it breaches. Its bands are a person's. */
export const metric = (id: string, more: Value = {}): Value => ({ id, status: "active", name: `Test ${id}`, information_need: "Test need", kind: "derived", attribute: "Test attribute", unit: "Test unit", frequency: "monthly", ...more });
export const reading = (id: string, of: string, value: number, more: Value = {}): Value => ({ id, metric: of, as_of: "2026-11-30", period_start: "2026-11-01", value, count: 3, ...more });

/** A decision a person has taken, as the decision door leaves it. */
export const decided = (id: string, question_: string, answer: string, cites: readonly string[]): Value => ({
  id, question: question_, options: ["approve", "reject"], status: "decided", answer, decided_at: "2026-11-25T09:00:00Z", reasons: [{ claim: "Test reason", kind: "context", citations: cites.map((ref) => ({ ref })) }],
});
export const approvedClaim: Value = decided("warranty-claim-test-claim", "Is the claim covered?", "approve", ["support/cases/test-claim.json"]);
