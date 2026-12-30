// What the activities of customer service that write what the records already say must write (APQC 6.2 to 6.5). Torian
// agreed it on 2026-12-26, and acceptance-test.ts holds each program to it. A request is how an element asks for a record
// another function owns (request.schema.json), and a decision is opened here and taken by a person at the decision door.

import type { RecordHandle } from "../../../records/record-type.ts";
import { Artifact } from "../../../records/types/artifact.record.ts";
import { DecisionRecord } from "../../../records/types/decision-record.record.ts";
import { Forecast } from "../../../records/types/forecast.record.ts";
import { Interaction } from "../../../records/types/interaction.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Recall } from "../../../records/types/recall.record.ts";
import { Request } from "../../../records/types/request.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { SupplierRecoveryClaim } from "../../../records/types/supplier-recovery-claim.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { SurveyResponse } from "../../../records/types/survey-response.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { Timesheet } from "../../../records/types/timesheet.record.ts";
import { approvedClaim, cases, claim, complaint, decided, duty, earlier, harmed, metric, product, question, reading, recall, responses, roles, sale, secondComplaint, supplier, timesheet } from "./given.ts";
import { TODAY, type Field, type Gives, type Input, type Specified, type Words, type Write } from "./shape.ts";

/** Words a text must hold, and after `without` words it must no longer hold. */
const words = (...says: readonly string[]): Words & { readonly without: (..._not: readonly string[]) => Words } => ({ says, without: (...not) => ({ says, not }) });

const field = (path: string, from: string | readonly string[], rule: string, example: unknown): Field => ({ path, from: typeof from === "string" ? [from] : from, rule, example });

/**
 * The request an activity raises for a record another function owns. It is named after the record wanted and the record
 * that is about, the first of its basis, never after who asks (Torian, 2026-12-26), so two activities that want the same
 * thing raise one request. What falls due again carries the day it is due (EE-600).
 */
const asks = (activity: string, wants: string, basis: readonly string[], about: string, from: readonly string[], says: Words, due?: string): Write => ({ key: "request", record: Request, fields: [
  field("id", [], "wants, the record type, the day it is due when it falls due again, and the type and id of what it is about", [`wants-${wants}`, ...(due ? [due] : []), ...(basis[0] ?? "").split("/")].join("--")),
  field("wants", [], `always ${wants}`, wants), field("about", from, about, says), field("from", [], "the activity's own number", activity),
  field("basis", from, "each record it was raised from, as type and id", basis), field("raised", [], "the day it is raised", TODAY),
  field("status", [], "a request starts as requested", "requested"),
] });

/** One reading of a measure, for the month that ended. It is appended and never edited. */
const reads = (id: string, value: number, count: number, from: readonly string[], rule: string, entity?: readonly [from: string, example: string]): Write => ({ key: id, record: MetricReading, appended: true, fields: [
  field("metric", "metric.id", `the measure ${id}`, id), field("value", from, rule, value), field("count", from, "how many records the figure rests on", count),
  field("period_start", [], "the first day of the month that ended", "2026-11-01"), field("as_of", [], "the last day of the month that ended", "2026-11-30"),
  ...(entity ? [field("entity", entity[0], "which part the figure is for", entity[1])] : []),
] });

/** A question put to a person, with what it rests on. The answer is written by the decision door and not here. */
const opens = (id: string, options: readonly string[], from: readonly string[], question_: string, asked: Words, because: Words): Write => ({ key: "decision", record: DecisionRecord, fields: [
  field("id", from.slice(0, 1), "names what is decided, so a second run finds the same one", id), field("question", from, question_, asked), field("options", [], "the answers a person may give", options),
  field("status", [], "a decision starts open", "open"), field("reasons", from, "cites each record it rests on by its path, with the facts read from it", because),
] });

const measure = (id: string, bands?: string): Input => ({
  record: Metric, reads: ["id", "status", ...(bands ? ["bands.breach"] : [])],
  missing: { does: "waits", says: `Nothing says how ${id} is measured, so a figure would mean nothing. The run asks for the measure.` },
  poor: bands ? { does: "goes-on", when: "nobody has said where the figure turns bad", as: { bands: null, min_count: null }, says: bands, gives: { decision: null } }
    : { does: "waits", when: "the measure is retired", as: { status: "retired" }, says: "A retired measure gets no new reading." },
  changed: { does: "stands", as: { name: "Test new name" }, says: "A reading belongs to the definition it was taken under. A new definition is a new measure, with readings of its own." },
  taken_back: { does: "stands", says: "What was measured was measured. No new reading follows." },
});

/** The cases a figure is worked out from. */
const counted = (reads_: readonly string[], poor: Input["poor"], changed: Input["changed"]): Input => ({
  record: SupportCase, reads: reads_, missing: { does: "waits", says: "With no case in the month there is nothing to measure, and no reading is not a reading of nought." }, poor, changed,
  taken_back: { does: "stands", says: "The reading keeps what was known that day. The next one is worked out without the case." },
});

/** The answers a mean score is worked out from. Every one of them is corrected to 3. */
const answersOf = (says: string, gives: Gives): Input => ({
  record: SurveyResponse, reads: ["case", "answers[].score", "answered_at"],
  missing: { does: "waits", says }, poor: { does: "waits", when: "no answer gives a score", as: { answers: [{ question: "why", text: "Test words" }] }, says: "Words are not turned into a score." },
  changed: { does: "writes-again", as: { answers: [{ question: "rate", score: 3 }] }, says: "A corrected answer gives a new reading beside the old one.", gives },
  taken_back: { does: "stands", says: "The reading keeps what was known that day. The next one is worked out without the answer." },
});

const withdrawn = (what: string) => ({ does: "withdraws", says: `${what} Only a person withdraws it, so a person is asked to.` }) as const;

export const specified: readonly Specified[] = [
  {
    activity: "6.2.1.1",
    writes: [{ key: "forecast", record: Forecast, fields: [
      field("kind", [], "contacts are demand for the service", "demand"), field("scenario", [], "one plain expectation", "base"),
      field("period_start", [], "the first day of the month ahead", "2026-12-01"), field("period_end", [], "the last day of that month", "2026-12-31"), field("granularity", [], "one line per month and measure", "month"),
      field("lines", ["support-case.opened", "support-case.handling_minutes", "timesheet.entries[].hours"],
        "contacts are the mean of the last three full months; hours are those contacts at the mean time a case took, to one decimal; people are those hours over the hours one person worked in the last month, rounded up",
        [{ period: "2026-12", measure: "contacts", quantity: 3 }, { period: "2026-12", measure: "hours", quantity: 0.7 }, { period: "2026-12", measure: "people", quantity: 1 }]),
      field("assumptions", ["support-case.opened", "timesheet.period_end"], "names each month it is drawn from, and each line that was left out", words("2026-09", "2026-10", "2026-11")), field("status", [], "a forecast starts as a draft", "draft"),
    ] }],
    inputs: [
      { record: SupportCase, reads: ["opened", "handling_minutes"],
        missing: { does: "waits", says: "With no case behind it a forecast is a guess, and Naive does not guess a number." },
        poor: { does: "goes-on", when: "the cases do not say how long they took", as: { handling_minutes: null }, says: "It forecasts the contacts and leaves out the hours and the people, and the assumptions say so.", gives: { forecast: { lines: [{ period: "2026-12", measure: "contacts", quantity: 3 }], assumptions: words("2026-09", "2026-10", "2026-11", "hours", "people") } } },
        changed: { does: "writes-again", as: { handling_minutes: 60 }, says: "A draft is worked out again.", gives: { forecast: { lines: [{ period: "2026-12", measure: "contacts", quantity: 3 }, { period: "2026-12", measure: "hours", quantity: 3 }, { period: "2026-12", measure: "people", quantity: 1 }] } } },
        taken_back: { does: "stands", says: "With no case left there is nothing to work it out from. The draft stays for a person to retire." } },
      { record: Timesheet, reads: ["entries[].hours", "status", "person", "period_end"],
        missing: { does: "goes-on", says: "It leaves out the line for people.", gives: { forecast: { lines: [{ period: "2026-12", measure: "contacts", quantity: 3 }, { period: "2026-12", measure: "hours", quantity: 0.7 }], assumptions: words("2026-09", "2026-10", "2026-11", "people") } } },
        poor: { does: "goes-on", when: "the hours are not approved yet", as: { status: "draft" }, says: "Hours nobody approved are not used, so the line for people is left out.", gives: { forecast: { lines: [{ period: "2026-12", measure: "contacts", quantity: 3 }, { period: "2026-12", measure: "hours", quantity: 0.7 }], assumptions: words("2026-09", "2026-10", "2026-11", "people") } } },
        changed: { does: "writes-again", as: { entries: [{ id: "one", date: "2026-11-03", hours: 0.5, pay_code: "regular" }] }, says: "A draft is worked out again.", gives: { forecast: { lines: [{ period: "2026-12", measure: "contacts", quantity: 3 }, { period: "2026-12", measure: "hours", quantity: 0.7 }, { period: "2026-12", measure: "people", quantity: 2 }] } } },
        taken_back: { does: "writes-again", says: "A draft is worked out again without the line for people.", gives: { forecast: { lines: [{ period: "2026-12", measure: "contacts", quantity: 3 }, { period: "2026-12", measure: "hours", quantity: 0.7 }], assumptions: words("2026-09", "2026-10", "2026-11", "people") } } } },
    ],
    given: { "support-case": [...earlier, ...cases], timesheet: [timesheet] },
    leaves: "How far off the forecast was is read from the forecast and the next month's cases, so nothing is stored for it.",
  },
  {
    activity: "6.2.1.2",
    writes: [asks("6.2.1.2", "shift-schedule", ["forecast/test-forecast", "team-plan/team-plan"], "the month to cover, how many people it takes and which role", ["forecast.lines[].quantity", "team-plan.roles[].name"], words("2026-12", "7", "Test support"))],
    inputs: [
      { record: Forecast, reads: ["kind", "period_start", "period_end", "lines[].measure", "lines[].quantity", "status"],
        missing: { does: "waits", says: "Without the forecast nobody knows how many people to ask for." },
        poor: { does: "waits", when: "the forecast is retired", as: { status: "retired" }, says: "A retired forecast calls for no schedule." },
        changed: { does: "writes-again", as: { lines: [{ period: "2026-12", measure: "people", quantity: 9 }] }, says: "The request says the new number of people.", gives: { request: { about: words("9").without("7") } } },
        taken_back: withdrawn("The request rests on a forecast that is gone.") },
      { record: TeamPlan, reads: ["roles[].name", "roles[].status"],
        missing: { does: "waits", says: "Without the team plan nobody knows who could be scheduled." },
        poor: { does: "goes-on", when: "no role that answers customers is filled", as: { roles: [{ id: "support", name: "Test support", occupant: "person", needed_by: "beachhead", status: "open" }] }, says: "It asks for the schedule and says that the seat is open.", gives: { request: { about: words("2026-12", "7", "open") } } },
        changed: { does: "writes-again", as: { roles: [{ id: "support", name: "Test new name", occupant: "person", needed_by: "beachhead", status: "filled" }] }, says: "The request names the role as it is now.", gives: { request: { about: words("Test new name").without("Test support") } } },
        taken_back: withdrawn("The request asks for people no plan names any more.") },
    ],
    given: { forecast: [{ id: "test-forecast", status: "draft", kind: "demand", scenario: "base", period_start: "2026-12-01", period_end: "2026-12-31", granularity: "month", lines: [{ period: "2026-12", measure: "people", quantity: 7 }] }], "team-plan": [roles] },
    leaves: "Human Capital owns the schedule and writes it once a person grants the request. Who is off is on leave-of-absence, which this activity does not read.",
  },
  {
    activity: "6.2.1.3",
    writes: [reads("support-utilization", 0.12, 3, ["support-case.handling_minutes", "timesheet.entries[].hours"], "the hours spent on the month's cases over the hours worked in it, to two decimals")],
    inputs: [
      counted(["opened", "handling_minutes"], { does: "waits", when: "no case says how long it took", as: { handling_minutes: null }, says: "The share cannot be worked out, and it is not put at nought." }, { does: "writes-again", as: { handling_minutes: 60 }, says: "A corrected time gives a new reading beside the old one.", gives: { "support-utilization": { value: 0.3 } } }),
      { record: Timesheet, reads: ["entries[].hours", "status", "period_start", "period_end"],
        missing: { does: "waits", says: "Without the hours worked there is no share." }, poor: { does: "waits", when: "the hours are not approved yet", as: { status: "draft" }, says: "Hours nobody approved are not used." },
        changed: { does: "writes-again", as: { entries: [{ id: "one", date: "2026-11-03", hours: 5, pay_code: "regular" }] }, says: "Corrected hours give a new reading beside the old one.", gives: { "support-utilization": { value: 0.23 } } }, taken_back: { does: "stands", says: "The reading keeps what was known that day." } },
      measure("support-utilization"),
    ],
    given: { "support-case": cases, timesheet: [timesheet], metric: [metric("support-utilization")] },
    leaves: "It never measures one person. The figures the review needs for a person are read from the cases and the timesheet when it is held.",
  },
  {
    activity: "6.2.2.6",
    writes: [asks("6.2.2.6", "opportunity", ["support-case/test-opening"], "the need the customer stated and what they said to hearing more", ["support-case.sales_opening.need", "support-case.sales_opening.answer", "support-case.customer"], words("Test need", "Test yes"))],
    inputs: [
      { record: SupportCase, reads: ["sales_opening.need", "sales_opening.answer", "customer"],
        missing: { does: "waits", says: "There is no contact to refer." }, poor: { does: "waits", when: "nothing says what the customer answered", as: { sales_opening: { need: "Test need" } }, says: "Nobody is passed to sales without having answered." },
        changed: { does: "writes-again", as: { sales_opening: { need: "Test other need", answer: "Test yes" } }, says: "The request says the need as it is now.", gives: { request: { about: words("Test other need").without("Test need") } } }, taken_back: withdrawn("The request rests on a contact that is gone.") },
    ],
    given: { "support-case": [{ ...question, id: "test-opening", sales_opening: { need: "Test need", kind: "better", answer: "Test yes" } }] },
    leaves: "Marketing and Sales owns the opportunity. That the customer agreed to be contacted, and when, is on consent, which is not on main.",
  },
  {
    activity: "6.2.3.5",
    writes: [reads("complaints-upheld", 2, 2, ["support-case.complaint.issues[].finding"], "the month's complaints with a finding that upholds them in full or in part, for each reason", ["support-case.reason", "delivery"])],
    inputs: [
      counted(["kind", "opened", "reason", "complaint.issues[].finding"], { does: "waits", when: "no complaint has a finding yet", as: { complaint: { issues: [{ issue: "Test issue" }] } }, says: "A complaint nobody has looked into counts neither way." },
        { does: "writes-again", as: { complaint: { issues: [{ issue: "Test issue", finding: "not-upheld" }] } }, says: "A changed finding gives a new reading beside the old one.", gives: { "complaints-upheld": { value: 0 } } }),
      measure("complaints-upheld"),
    ],
    given: { "support-case": cases, metric: [metric("complaints-upheld")] },
    leaves: "What to do about the pattern is decided by 6.5.2.3.",
  },
  {
    activity: "6.2.5",
    writes: [asks("6.2.5", "filing", ["obligation/test-duty", "support-case/test-harm", "recall/test-recall"], "which authority must be told, by when, and what happened", ["obligation.authority", "support-case.harm.description", "recall.hazard"], words("Test authority", "2026-12-15", "Test harm", "Test hazard"), "2026-12-15")],
    inputs: [
      { record: Obligation, reads: ["kind", "authority", "due_date", "status"],
        missing: { does: "waits", says: "Without the duty nobody knows whom to tell or by when." }, poor: { does: "waits", when: "the duty does not apply", as: { status: "not-applicable" }, says: "Nothing is reported under a duty that does not apply." },
        changed: { does: "writes-again", as: { due_date: "2026-12-05" }, says: "The new date is another day it falls due, so it is asked for on its own (EE-600).", gives: { request: { id: "wants-filing--2026-12-05--obligation--test-duty", about: words("2026-12-05").without("2026-12-15") } } }, taken_back: withdrawn("The request rests on a duty that is gone.") },
      { record: SupportCase, reads: ["harm.occurred_on", "harm.worst", "harm.description", "product"],
        missing: { does: "goes-on", says: "A recall alone is enough to report.", gives: { request: { basis: ["obligation/test-duty", "recall/test-recall"], about: words("Test hazard").without("Test harm") } } }, poor: { does: "goes-on", when: "the case names no harm", as: { harm: null }, says: "That case is left out, and the recall is still reported.", gives: { request: { basis: ["obligation/test-duty", "recall/test-recall"], about: words("Test hazard").without("Test harm") } } },
        changed: { does: "writes-again", as: { harm: { occurred_on: "2026-11-02", worst: "death", description: "Test worse harm" } }, says: "The request says what is now known.", gives: { request: { about: words("Test worse harm").without("Test harm") } } }, taken_back: { does: "writes-again", says: "The request goes on with the recall alone.", gives: { request: { basis: ["obligation/test-duty", "recall/test-recall"], about: words("Test hazard").without("Test harm") } } } },
      { record: Recall, reads: ["hazard", "product", "status"],
        missing: { does: "goes-on", says: "A case with harm alone is enough to report.", gives: { request: { basis: ["obligation/test-duty", "support-case/test-harm"], about: words("Test harm").without("Test hazard") } } }, poor: { does: "goes-on", when: "the recall was withdrawn", as: { status: "withdrawn" }, says: "The recall is left out, and the case is still reported.", gives: { request: { basis: ["obligation/test-duty", "support-case/test-harm"], about: words("Test harm").without("Test hazard") } } },
        changed: { does: "writes-again", as: { hazard: "Test other hazard" }, says: "The request says the hazard as it is now.", gives: { request: { about: words("Test other hazard").without("Test hazard") } } }, taken_back: { does: "writes-again", says: "The request goes on with the case alone.", gives: { request: { basis: ["obligation/test-duty", "support-case/test-harm"], about: words("Test harm").without("Test hazard") } } } },
    ],
    given: { obligation: [{ ...duty, kind: "notice" }], "support-case": [harmed], recall: [recall] },
    leaves: "Risk and Compliance owns the filing, and only a person files. Telling anyone but an authority belongs to 6.4.3.",
  },
  {
    activity: "6.3.2.6",
    writes: [opens("warranty-claim-test-claim", ["approve", "reject"], ["support-case.id", "support-case.summary", "support-case.root_cause", "sales-order.issue_date"], "is this claim covered by the warranty", words("Test claim"), words("support/cases/test-claim.json", "Test cause", "2026-05-01"))],
    inputs: [
      { record: SupportCase, reads: ["reason", "summary", "root_cause", "product", "order"],
        missing: { does: "waits", says: "There is no claim to decide." }, poor: { does: "waits", when: "nothing says why the product failed", as: { root_cause: null }, says: "The claim goes back to 6.3.2.3 to be looked into." },
        changed: { does: "writes-again", as: { root_cause: "Test other cause" }, says: "The open question shows the new finding.", gives: { decision: { reasons: words("Test other cause").without("Test cause") } } }, taken_back: withdrawn("The claim behind the question is gone.") },
      { record: SalesOrder, reads: ["issue_date", "customer"],
        missing: { does: "goes-on", says: "The question says that no sale was found, so the person asks for proof.", gives: { decision: { reasons: words("support/cases/test-claim.json", "no sale was found").without("2026-05-01") } } }, poor: { does: "goes-on", when: "the sale was cancelled", as: { status: "void" }, says: "The question says so.", gives: { decision: { reasons: words("support/cases/test-claim.json", "void") } } },
        changed: { does: "writes-again", as: { issue_date: "2024-01-01" }, says: "The open question shows the new day of the sale.", gives: { decision: { reasons: words("2024-01-01").without("2026-05-01") } } }, taken_back: { does: "writes-again", says: "The open question says that no sale was found.", gives: { decision: { reasons: words("support/cases/test-claim.json", "no sale was found").without("2026-05-01") } } } },
    ],
    given: { "support-case": [claim], "sales-order": [sale] },
    leaves: "The terms the claim is read against are on warranty-policy, which is not on main. What the claim itself holds is on warranty-claim. The question is raised for its support case, one with the reason warranty.",
  },
  {
    activity: "6.3.2.7",
    writes: [{ key: "interaction", record: Interaction, appended: true, fields: [
      field("happened_at", "artifact.built_at", "the moment the answer went out; an artifact keeps only the moment it was made", "2026-11-26T09:00:00Z"), field("kind", ["support-case.reply_channel", "support-case.channel"], "the way the customer asked to be answered, or the way they wrote", "email"),
      field("direction", [], "the business wrote", "outbound"), field("about", ["decision-record.question", "decision-record.answer"], "says that the claim was approved or rejected", words("approved")), field("customer", "support-case.customer", "who claimed", "test-customer"),
    ] }],
    inputs: [
      { record: Artifact, reads: ["published", "built_at", "built_from[].record"],
        missing: { does: "waits", says: "Nothing went out, so nothing happened." }, poor: { does: "waits", when: "the answer has not gone out", as: { published: false }, says: "A letter nobody sent is not an exchange." },
        changed: { does: "stands", as: { title: "Test other title" }, says: "What was sent was sent." }, taken_back: { does: "stands", says: "What was sent was sent." } },
      { record: DecisionRecord, reads: ["question", "answer", "status"],
        missing: { does: "waits", says: "There is no answer to tell." }, poor: { does: "waits", when: "the decision is still open", as: { status: "open", answer: null }, says: "The customer is told once a person has decided." },
        changed: { does: "stands", as: { answer: "reject" }, says: "What was sent was sent. A new answer goes out as a new letter." }, taken_back: { does: "stands", says: "What was sent was sent." } },
      { record: SupportCase, reads: ["channel", "reply_channel", "customer"],
        missing: { does: "waits", says: "Without the claim nobody knows who was told." }, poor: { does: "goes-on", when: "the case names no customer record", as: { customer: null }, says: "The exchange is kept without the customer.", gives: { interaction: { customer: null } } },
        changed: { does: "stands", as: { summary: "Test other summary" }, says: "What was sent was sent." }, taken_back: { does: "stands", says: "What was sent was sent." } },
    ],
    given: { artifact: [{ id: "warranty-answer-test-claim", kind: "document", title: "Test answer", built_from: [{ record: "decisions/warranty-claim-test-claim.decision.json" }, { record: "support/cases/test-claim.json" }], built_at: "2026-11-26T09:00:00Z", published: true }], "decision-record": [approvedClaim], "support-case": [claim] },
    leaves: "Sending the letter is an outside effect, and no send task runs yet.",
  },
  {
    activity: "6.3.2.8",
    writes: [asks("6.3.2.8", "payment", ["decision-record/warranty-claim-test-claim", "support-case/test-claim"], "who is paid, how much and for which claim", ["decision-record.answer", "support-case.refund.amount"], words("test-customer", "40 USD", "test-claim"))],
    inputs: [
      { record: DecisionRecord, reads: ["answer", "status"],
        missing: { does: "waits", says: "Nobody has approved the claim." }, poor: { does: "waits", when: "the claim was rejected", as: { answer: "reject" }, says: "A rejected claim is not paid." },
        changed: { does: "stands", as: { question: "Test other words?" }, says: "The same yes in other words changes nothing." }, taken_back: withdrawn("The yes behind the payment is gone.") },
      { record: SupportCase, reads: ["refund.amount", "refund.currency", "customer"],
        missing: { does: "waits", says: "Without the claim nobody knows how much to pay." }, poor: { does: "waits", when: "the claim names no amount", as: { refund: null }, says: "An amount is never guessed." },
        changed: { does: "writes-again", as: { refund: { amount: 25, currency: "USD", decision: "warranty-claim-test-claim" } }, says: "The request says the new amount.", gives: { request: { about: words("25 USD").without("40 USD") } } }, taken_back: withdrawn("The claim behind the payment is gone.") },
    ],
    given: { "decision-record": [approvedClaim], "support-case": [{ ...claim, refund: { amount: 40, currency: "USD", decision: "warranty-claim-test-claim" } }] },
    leaves: "Only a person grants a request, so granting this one is the authorization and no second decision is written. Finance owns the payment.",
  },
  {
    activity: "6.3.3.1", beside: [SupplierRecoveryClaim],
    writes: [opens("recover-test-claim", ["test-supplier", "no claim"], ["support-case.id", "decision-record.answer", "supplier.name"], "should a supplier pay back what this claim cost, and which one", words("test-claim"),
      words("decisions/warranty-claim-test-claim.decision.json", "support/cases/test-claim.json", "Test cause", "40 USD", "Test supplier"))],
    inputs: [
      { record: DecisionRecord, reads: ["answer", "status"],
        missing: { does: "waits", says: "A claim nobody approved cost nothing to recover." }, poor: { does: "waits", when: "the claim was rejected", as: { answer: "reject" }, says: "A rejected claim cost nothing to recover." },
        changed: { does: "stands", as: { question: "Test other words?" }, says: "The same yes in other words changes nothing." }, taken_back: withdrawn("The approved claim behind the question is gone.") },
      { record: SupportCase, reads: ["root_cause", "refund.amount"],
        missing: { does: "waits", says: "Without the claim nobody knows what failed." }, poor: { does: "waits", when: "nothing says why the product failed", as: { root_cause: null }, says: "No supplier is blamed without a cause." },
        changed: { does: "writes-again", as: { root_cause: "Test other cause" }, says: "The open question shows the new cause.", gives: { decision: { reasons: words("Test other cause").without("Test cause") } } }, taken_back: withdrawn("The claim behind the question is gone.") },
      { record: Supplier, reads: ["name", "status"],
        missing: { does: "waits", says: "There is nobody to claim from." }, poor: { does: "waits", when: "the supplier never delivered anything", as: { status: "candidate" }, says: "A candidate supplied no part." },
        changed: { does: "stands", as: { note: "Test note" }, says: "Nothing the question shows has changed." }, taken_back: withdrawn("There is nobody left to claim from.") },
    ],
    given: { "decision-record": [approvedClaim], "support-case": [{ ...claim, refund: { amount: 40, currency: "USD", decision: "warranty-claim-test-claim" } }], supplier: [supplier] },
    leaves: "A case does not name the supplier of the failed part, so a person picks one. The claim itself, with its goods and its sums, is a supplier-recovery-claim, which ../asked-activities/asked.ts specifies.",
  },
  {
    activity: "6.3.3.2", beside: [SupplierRecoveryClaim],
    writes: [asks("6.3.3.2", "contract", ["decision-record/recover-test-claim", "supplier/test-supplier", "recall/test-recall"], "what is claimed from which supplier, and for which recall", ["decision-record.answer", "supplier.name", "recall.units"], words("Test supplier", "10 units"))],
    inputs: [
      { record: DecisionRecord, reads: ["answer", "status"],
        missing: { does: "waits", says: "Nobody has decided to claim." }, poor: { does: "waits", when: "a person decided not to claim", as: { answer: "no claim" }, says: "Nothing is negotiated." },
        changed: { does: "stands", as: { question: "Test other words?" }, says: "The same yes in other words changes nothing." }, taken_back: withdrawn("The yes behind the claim is gone.") },
      { record: Supplier, reads: ["id", "name"],
        missing: { does: "waits", says: "There is nobody to agree with." }, poor: { does: "waits", when: "the decision names another supplier", as: { id: "test-other-supplier" }, says: "Only the supplier a person chose is written to." },
        changed: { does: "writes-again", as: { name: "Test new name" }, says: "The request names the supplier as it is now.", gives: { request: { about: words("Test new name").without("Test supplier") } } }, taken_back: withdrawn("There is nobody left to agree with.") },
      { record: Recall, reads: ["units", "status"],
        missing: { does: "goes-on", says: "A claim can stand on one failed part with no recall.", gives: { request: { basis: ["decision-record/recover-test-claim", "supplier/test-supplier"], about: words("Test supplier").without("10 units") } } }, poor: { does: "goes-on", when: "the recall was withdrawn", as: { status: "withdrawn" }, says: "The recall is left out.", gives: { request: { basis: ["decision-record/recover-test-claim", "supplier/test-supplier"], about: words("Test supplier").without("10 units") } } },
        changed: { does: "writes-again", as: { units: 20 }, says: "The request says how many units it is now.", gives: { request: { about: words("20 units").without("10 units") } } }, taken_back: { does: "writes-again", says: "The request goes on without the recall.", gives: { request: { basis: ["decision-record/recover-test-claim", "supplier/test-supplier"], about: words("Test supplier").without("10 units") } } } },
    ],
    given: { "decision-record": [decided("recover-test-claim", "Should a supplier pay it back?", "test-supplier", ["support/cases/test-claim.json"])], supplier: [supplier], recall: [recall] },
    leaves: "External Relationships owns the contract. What was agreed is on supplier-recovery-claim, which ../asked-activities/asked.ts specifies.",
  },
  {
    activity: "6.3.4.2",
    writes: [asks("6.3.4.2", "shift-schedule", ["support-case/test-work", "team-plan/team-plan"], "which work, by when and which role", ["support-case.summary", "team-plan.roles[].name"], words("Test claim", "2026-12-10", "Test support"))],
    inputs: [
      { record: SupportCase, reads: ["summary", "due", "order", "status"],
        missing: { does: "waits", says: "There is no work to schedule." }, poor: { does: "goes-on", when: "no day is agreed", as: { due: null }, says: "It asks for the schedule and says that the day is open.", gives: { request: { about: words("Test claim", "no day is agreed", "Test support") } } },
        changed: { does: "writes-again", as: { due: "2026-12-20T09:00:00Z" }, says: "The request says the new day.", gives: { request: { about: words("2026-12-20").without("2026-12-10") } } }, taken_back: withdrawn("The work behind the request is gone.") },
      { record: TeamPlan, reads: ["roles[].name", "roles[].status"],
        missing: { does: "goes-on", says: "It asks for the schedule and says that nobody is named for the work.", gives: { request: { basis: ["support-case/test-work"], about: words("Test claim", "2026-12-10", "nobody is named").without("Test support") } } }, poor: { does: "goes-on", when: "the seat is open", as: { roles: [{ id: "support", name: "Test support", occupant: "person", needed_by: "beachhead", status: "open" }] }, says: "It says that the seat is open.", gives: { request: { about: words("2026-12-10", "seat is open") } } },
        changed: { does: "writes-again", as: { roles: [{ id: "support", name: "Test new name", occupant: "person", needed_by: "beachhead", status: "filled" }] }, says: "The request names the role as it is now.", gives: { request: { about: words("Test new name").without("Test support") } } }, taken_back: { does: "writes-again", says: "The request goes on with nobody named.", gives: { request: { basis: ["support-case/test-work"], about: words("Test claim", "2026-12-10", "nobody is named").without("Test support") } } } },
    ],
    given: { "support-case": [{ ...claim, id: "test-work", reason: "service", due: "2026-12-10T09:00:00Z" }], "team-plan": [roles] },
    leaves: "Which parts the work needs is on service-order, which is not on main, so no requisition is asked for yet.",
  },
  {
    activity: "6.4.4",
    writes: [asks("6.4.4", "filing", ["obligation/test-duty", "recall/test-recall"], "which report, to which authority, by when, and how far the recall has come, as units put right of units affected", ["obligation.authority", "recall.remedied"], words("Test report", "Test authority", "2026-12-15", "6 of 10"), "2026-12-15")],
    inputs: [
      { record: Obligation, reads: ["title", "kind", "authority", "due_date", "recurrence", "status"],
        missing: { does: "waits", says: "Without the duty nobody knows which report is owed." }, poor: { does: "waits", when: "the duty does not apply", as: { status: "not-applicable" }, says: "Nothing is reported under a duty that does not apply." },
        changed: { does: "writes-again", as: { due_date: "2026-12-05" }, says: "The new date is another day it falls due, so it is asked for on its own (EE-600).", gives: { request: { id: "wants-filing--2026-12-05--obligation--test-duty", about: words("2026-12-05").without("2026-12-15") } } }, taken_back: withdrawn("The request rests on a duty that is gone.") },
      { record: Recall, reads: ["units", "notified", "remedied", "status"],
        missing: { does: "waits", says: "There is no recall to report on." }, poor: { does: "waits", when: "the recall was withdrawn", as: { status: "withdrawn" }, says: "A withdrawn recall has no progress to report." },
        changed: { does: "writes-again", as: { remedied: 9 }, says: "The request says how far it has come now.", gives: { request: { about: words("9 of 10").without("6 of 10") } } }, taken_back: withdrawn("The recall behind the report is gone.") },
    ],
    given: { obligation: [duty], recall: [recall] },
    leaves: "Risk and Compliance owns the filing, and only a person files. Units for each kind of holder are on recall-holder, which this activity does not read.",
  },
  {
    activity: "6.5.1.2",
    writes: [
      reads("handling-satisfaction", 4, 1, ["survey-response.answers[].score", "support-case.kind"], "the mean score of the month's answers about a case that is no complaint, to two decimals"),
      opens("improve-handling-2026-11", ["change how we answer", "change the product", "leave it"], ["metric.id", "metric.bands.breach", "support-case.reason"], "what do we change, when the figure is past its line, with both figures", words("handling-satisfaction", "4 against 4.5"), words("4 against 4.5", "support/cases/test-question.json", "billing")),
    ],
    inputs: [
      { ...counted(["kind", "reason"], { does: "waits", when: "every case answered about is a complaint", as: { kind: "complaint" }, says: "Complaints are measured by 6.5.2.2." }, { does: "stands", as: { summary: "Test other summary" }, says: "The figure does not read it." }),
        missing: { does: "waits", says: "Without the case nobody knows what kind of contact an answer is about." } },
      answersOf("Nobody has answered, so there is no figure.", { "handling-satisfaction": { value: 3 }, decision: { question: words("3 against 4.5").without("4 against"), reasons: words("3 against 4.5").without("4 against") } }), measure("handling-satisfaction", "It writes the reading and asks nobody anything."),
    ],
    given: { "support-case": cases, "survey-response": responses, metric: [metric("handling-satisfaction", { target: { value: 4.8, direction: "up" }, bands: { breach: 4.5 } })] },
    leaves: "When a corrected figure is back on the good side of its line, the open question stays, and a person decides whether it still matters.",
  },
  {
    activity: "6.5.1.3",
    writes: [asks("6.5.1.3", "product-capability", ["decision-record/improve-handling-2026-11", "support-case/test-question"], "the decision it follows, what customers struggle with and which product it is", ["decision-record.answer", "support-case.product"], words("improve-handling-2026-11", "billing", "test-product"))],
    inputs: [
      { record: DecisionRecord, reads: ["answer", "status"],
        missing: { does: "waits", says: "Nobody has decided that the product should change." }, poor: { does: "waits", when: "the answer was to leave the product as it is", as: { answer: "leave it" }, says: "Nothing is asked of the product." },
        changed: { does: "stands", as: { question: "Test other words?" }, says: "The same yes in other words changes nothing." }, taken_back: withdrawn("The yes behind the request is gone.") },
      { record: SupportCase, reads: ["product", "reason"],
        missing: { does: "goes-on", says: "It asks on the decision alone.", gives: { request: { basis: ["decision-record/improve-handling-2026-11"], about: words("improve-handling-2026-11").without("test-product") } } }, poor: { does: "goes-on", when: "the case names no product", as: { product: null }, says: "The case is left out as an example.", gives: { request: { basis: ["decision-record/improve-handling-2026-11"], about: words("improve-handling-2026-11").without("test-product") } } },
        changed: { does: "stands", as: { summary: "Test other summary" }, says: "The request does not read it." }, taken_back: { does: "writes-again", says: "The request goes on without that example.", gives: { request: { basis: ["decision-record/improve-handling-2026-11"], about: words("improve-handling-2026-11").without("test-product") } } } },
    ],
    given: { "decision-record": [decided("improve-handling-2026-11", "What do we change?", "change the product", ["support/cases/test-question.json"])], "support-case": [question] },
    leaves: "Products owns the capability. A request never names the customer.",
  },
  {
    activity: "6.5.2.2",
    writes: [reads("complaint-satisfaction", 1.5, 2, ["survey-response.answers[].score", "support-case.kind"], "the mean score of the month's answers about a complaint, to two decimals")],
    inputs: [
      { ...counted(["kind"], { does: "waits", when: "no case answered about is a complaint", as: { kind: "question" }, says: "Other contacts are measured by 6.5.1.2." }, { does: "stands", as: { summary: "Test other summary" }, says: "The figure does not read it." }),
        missing: { does: "waits", says: "Without the case nobody knows whether an answer is about a complaint." } },
      answersOf("Nobody who complained has answered, so there is no figure.", { "complaint-satisfaction": { value: 3 } }), measure("complaint-satisfaction"),
    ],
    given: { "support-case": cases, "survey-response": responses, metric: [metric("complaint-satisfaction")] },
  },
  {
    activity: "6.5.2.3",
    writes: [
      reads("complaints-by-reason", 2, 2, ["support-case.kind", "support-case.reason"], "the month's complaints that share a reason", ["support-case.reason", "delivery"]),
      opens("common-complaint-2026-11", ["correct the cause", "leave it"], ["support-case.reason", "metric.min_count"], "what do we do about the complaint that keeps coming, when at least as many share it as the measure asks for", words("delivery"), words("support/cases/test-complaint.json", "support/cases/test-complaint-two.json")),
    ],
    inputs: [
      counted(["kind", "reason", "opened"], { does: "waits", when: "no complaint has a reason", as: { reason: null }, says: "Complaints with no reason are not grouped by guessing." }, { does: "writes-again", as: { reason: "billing" }, says: "A changed reason gives a new reading, and the open question follows it.", gives: { "complaints-by-reason": { entity: "billing" }, decision: { question: words("billing").without("delivery") } } }),
      measure("complaints-by-reason", "It writes the reading and asks nobody anything."),
    ],
    given: { "support-case": [complaint, secondComplaint], metric: [metric("complaints-by-reason", { min_count: 2 })] },
    leaves: "Risk and Compliance opens the corrective action once a person has decided to correct the cause.",
  },
  {
    activity: "6.5.3.4",
    writes: [reads("product-satisfaction", 2.33, 3, ["survey-response.answers[].score"], "the mean score of the month's answers about each product, to two decimals", ["survey-response.product", "test-product"])],
    inputs: [{ ...answersOf("Nobody has answered, so there is no figure.", { "product-satisfaction": { value: 3 } }), reads: ["product", "answers[].score", "answered_at"] }, measure("product-satisfaction")],
    given: { "survey-response": responses, metric: [metric("product-satisfaction")] },
    leaves: "Which aspects matter most is asked of each question's own measure. No rule for weighing them is agreed.",
  },
  {
    activity: "6.5.3.5",
    writes: [asks("6.5.3.5", "product-capability", ["metric-reading/test-reading", "survey-response/test-answer"], "what customers said of which product, and how the figure stands against its line", ["metric-reading.value", "survey-response.answers[].text"], words("test-product", "2.33 against 3", "Test words"))],
    inputs: [
      { record: MetricReading, reads: ["value", "entity", "as_of"],
        missing: { does: "waits", says: "Nothing has been measured." }, poor: { does: "waits", when: "the figure is on the good side of its line", as: { value: 5 }, says: "Nothing is asked of the product." },
        changed: { does: "stands", as: { note: "Test note" }, says: "A reading is never edited. A new one starts this activity again." }, taken_back: withdrawn("The figure behind the request is gone.") },
      { record: SurveyResponse, reads: ["product", "answers[].text"],
        missing: { does: "goes-on", says: "It asks on the figure alone.", gives: { request: { basis: ["metric-reading/test-reading"], about: words("test-product", "2.33 against 3").without("Test words") } } }, poor: { does: "goes-on", when: "nobody said why in words", as: { answers: [{ question: "rate", score: 2 }] }, says: "It asks on the figure alone.", gives: { request: { basis: ["metric-reading/test-reading"], about: words("test-product", "2.33 against 3").without("Test words") } } },
        changed: { does: "writes-again", as: { answers: [{ question: "why", text: "Test other words" }] }, says: "The request says what the customer says now.", gives: { request: { about: words("Test other words").without("Test words") } } }, taken_back: { does: "writes-again", says: "The request goes on without those words.", gives: { request: { basis: ["metric-reading/test-reading"], about: words("test-product", "2.33 against 3").without("Test words") } } } },
      { ...measure("product-satisfaction"), reads: ["bands.breach", "target.direction"], poor: { does: "waits", when: "nobody has said where the figure turns bad", as: { bands: null }, says: "Naive does not decide on its own what a bad figure is." } },
    ],
    given: { "metric-reading": [reading("test-reading", "product-satisfaction", 2.33, { entity: "test-product" })], "survey-response": [{ ...responses[0], answers: [{ question: "why", text: "Test words" }] }], metric: [metric("product-satisfaction", { target: { value: 4, direction: "up" }, bands: { breach: 3 } })] },
    leaves: "A defect is a bug and is opened by 6.2.2.2. The words are sent without the customer's id.",
  },
  {
    activity: "6.5.4.2",
    writes: [
      reads("warranty-claims-approved", 1, 1, ["decision-record.answer"], "the claims approved over the claims decided in the month, to two decimals"),
      reads("warranty-claims", 1, 1, ["support-case.reason", "sales-order.lines[].product"], "the month's claims on each product; the count is how many were sold", ["support-case.product", "test-product"]),
    ],
    inputs: [
      { record: DecisionRecord, reads: ["id", "answer", "status", "decided_at"],
        missing: { does: "goes-on", says: "It writes the claims and no share, because nothing was decided.", gives: { "warranty-claims-approved": null } }, poor: { does: "goes-on", when: "no claim is decided yet", as: { status: "open", answer: null }, says: "It writes the claims and no share.", gives: { "warranty-claims-approved": null } },
        changed: { does: "writes-again", as: { answer: "reject" }, says: "A changed answer gives a new reading beside the old one.", gives: { "warranty-claims-approved": { value: 0 } } }, taken_back: { does: "stands", says: "The reading keeps what was known that day." } },
      { ...counted(["reason", "product", "opened"], { does: "goes-on", when: "the claim names no product", as: { product: null }, says: "It writes the share and no figure for a product.", gives: { "warranty-claims": null } }, { does: "stands", as: { summary: "Test other summary" }, says: "The figure does not read it." }),
        missing: { does: "goes-on", says: "It writes nought claims for each product sold.", gives: { "warranty-claims": { value: 0 } } } },
      { record: SalesOrder, reads: ["lines[].product", "lines[].quantity"],
        missing: { does: "goes-on", says: "It writes the share and no figure for a product, because nobody knows how many are out there.", gives: { "warranty-claims": null } }, poor: { does: "goes-on", when: "the sale was cancelled", as: { status: "void" }, says: "The sale is not counted.", gives: { "warranty-claims": null } },
        changed: { does: "writes-again", as: { lines: [{ id: "one", description: "Test line", product: "test-product", quantity: 5 }] }, says: "A changed sale gives a new reading beside the old one.", gives: { "warranty-claims": { count: 5 } } }, taken_back: { does: "stands", says: "The reading keeps what was known that day." } },
      measure("warranty claims"),
    ],
    given: { "decision-record": [approvedClaim], "support-case": [claim], "sales-order": [sale], metric: [metric("warranty-claims-approved"), metric("warranty-claims")] },
    leaves: "What claims cost is on warranty-claim and what suppliers paid back is on supplier-recovery-claim. This activity reads neither.",
  },
  {
    activity: "6.5.4.3",
    writes: [opens("warranty-handling-2026-11", ["change how claims are handled", "leave it"], ["metric-reading.as_of", "metric-reading.value", "metric.bands.breach"], "what do we change about how claims are handled", words("0.4 against 0.5"), words("test-reading"))],
    inputs: [
      { record: MetricReading, reads: ["metric", "value", "as_of"],
        missing: { does: "waits", says: "Nothing has been measured." }, poor: { does: "waits", when: "the figure is on the good side of its line", as: { value: 0.9 }, says: "Nobody is asked anything." },
        changed: { does: "stands", as: { note: "Test note" }, says: "A reading is never edited. A new one starts this activity again." }, taken_back: withdrawn("The figure behind the question is gone.") },
      { ...measure("warranty-claims-approved"), reads: ["bands.breach", "target.direction"], poor: { does: "waits", when: "nobody has said where the figure turns bad", as: { bands: null }, says: "Naive does not decide on its own what a bad figure is." } },
    ],
    given: { "metric-reading": [reading("test-reading", "warranty-claims-approved", 0.4)], metric: [metric("warranty-claims-approved", { target: { value: 0.9, direction: "up" }, bands: { breach: 0.5 } })] },
  },
  {
    activity: "6.5.4.4",
    writes: [opens("warranty-waste-test-product", ["stop offering the warranty", "keep it"], ["product.id", "metric-reading.value", "metric-reading.count"], "should we go on offering a warranty that nobody claims on", words("Test product"), words("test-reading", "40"))],
    inputs: [
      { record: MetricReading, reads: ["metric", "value", "count", "entity"],
        missing: { does: "waits", says: "Nothing has been measured." }, poor: { does: "waits", when: "nobody holds the product", as: { count: 0 }, says: "A warranty nobody has is not a warranty nobody uses." },
        changed: { does: "stands", as: { note: "Test note" }, says: "A reading is never edited. A new one starts this activity again." }, taken_back: withdrawn("The figure behind the question is gone.") },
      { record: Product, reads: ["id", "name", "status"],
        missing: { does: "waits", says: "Nobody knows which product the warranty is on." }, poor: { does: "waits", when: "the product is retired", as: { status: "retired" }, says: "It is no longer sold, so no new warranty is given on it." },
        changed: { does: "writes-again", as: { name: "Test new name" }, says: "The open question names the product as it is now.", gives: { decision: { question: words("Test new name").without("Test product") } } }, taken_back: withdrawn("The product behind the question is gone.") },
    ],
    given: { "metric-reading": [reading("test-reading", "warranty-claims", 0, { entity: "test-product", count: 40 })], product: [product] },
    leaves: "Which warranties a product carries, and what they cost, is on warranty-policy, which is not on main. Customers already covered stay covered.",
  },
  {
    activity: "6.5.5",
    writes: [
      reads("recall-remedied", 0.6, 10, ["recall.remedied", "recall.units"], "the units put right over the units affected, to two decimals", ["recall.id", "test-recall"]),
      asks("6.5.5", "postmortem", ["recall/test-recall"], "which recall to look back on, and how far it came, as units put right of units affected", ["recall.hazard", "recall.remedied"], words("Test hazard", "6 of 10")),
    ],
    inputs: [
      { record: Recall, reads: ["status", "hazard", "units", "remedied"],
        missing: { does: "waits", says: "There is no recall to look back on." }, poor: { does: "waits", when: "the recall is still running", as: { status: "in-progress" }, says: "A recall is looked back on once it is over. While it runs, 6.4.5 follows it." },
        changed: { does: "writes-again", as: { remedied: 9 }, says: "A corrected count gives a new reading, and the request says the new figure.", gives: { "recall-remedied": { value: 0.9 }, request: { about: words("9 of 10").without("6 of 10") } } }, taken_back: withdrawn("The recall behind the request is gone.") },
      { ...measure("recall-remedied"), missing: { does: "goes-on", says: "It asks for the review without the figure.", gives: { "recall-remedied": null } }, poor: { does: "goes-on", when: "the measure is retired", as: { status: "retired" }, says: "It asks for the review without the figure.", gives: { "recall-remedied": null } } },
    ],
    given: { recall: [{ ...recall, status: "closed" }], metric: [metric("recall-remedied")] },
    leaves: "Capabilities owns the postmortem. Its id then goes in recall.review.",
  },
];

/** The activities that wrote nothing and are specified elsewhere, because they ask a person. */
export const waiting: Readonly<Record<string, string>> = {
  "6.3.1": "It files a product registration on a person's yes, as asked-activities/asked.ts specifies.",
};

/** The handle of each record type the specification names, for a reader that has only the id. */
export const named: readonly RecordHandle[] = [...new Map(specified.flatMap((s) => [...s.writes.map((w) => w.record), ...s.inputs.map((i) => i.record)]).map((r) => [r.id, r])).values()];
