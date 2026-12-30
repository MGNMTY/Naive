// What 3.5.3.12 "Manage internal approvals" writes. It completes the question 3.5.3.10 started and puts it to whoever
// decides. A person gives the answer. The contract it then draws up is in record-types-to-come/on-the-contract.ts and is not built.
import { modify } from "../../../../../engine/program/acts.ts";
import { InterestDeclaration } from "../../../../../records/types/interest-declaration.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Meeting } from "../../../../../records/types/meeting.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { Quote } from "../../../../../records/types/quote.record.ts";
import { ServiceSolution } from "../../../../../records/types/service-solution.record.ts";
import { E3_5_3_12 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const quote: Quote = {
  id: "test-school-1", status: "draft", direction: "issued", party: "test-school", opportunity: "test-school-bread", issue_date: "2026-03-02", valid_until: "2026-04-30",
  lines: [{ id: "loaves", description: "Test loaves, each school day for a month", quantity: 400, amount: { value: 800, currency: "USD" } }], total: { value: 800, currency: "USD" }, terms: "Paid 60 days after each month, where our standard is 14",
};
const sale: Opportunity = { id: "test-school-bread", title: "Daily bread for the test school", pipeline_stage: "qualified", source: "inbound", created: "2026-03-02", qualification: { decision_process: "The test school pays every supplier after 60 days" }, solicitation: { kind: "rfq", reference: "TEST-14", due_at: "2026-04-10T12:00:00Z" } };
const labels: Obligation = { id: "test-allergen-labels", title: "Label what is in each loaf", kind: "other", authority: "Test food office", basis: "Test food rule 4", recurrence: "annual", due_date: "2026-09-01", prep_days: 5, owner: "test-clerk", status: "upcoming" };
const outside = (owner: string): DecisionRights["classes"] => [{ id: "public-commitment", description: "Sending anything outside in the name of the business", owner, level: "escalate" }];
const rights: DecisionRights = { register: "decision-rights", classes: outside("founder") };
const review: Meeting = {
  id: "quote-review-test-school-1", title: "Review of quote test-school-1", goal: "Find what is wrong with quote test-school-1 before anyone approves it", outcome_expected: ["A verdict: ready for approval, or fix and review again"],
  called_by: "marketing-and-sales-agent", attendees: [{ id: "test-seller", kind: "person" }, { id: "test-clerk", kind: "person" }], status: "closed", scheduled_for: "2026-03-04T09:00:00Z", opened_at: "2026-03-04T09:05:00Z", closed_at: "2026-03-04T09:40:00Z",
  agenda: [{ id: "what-was-asked", title: "What the customer asked for", owner: "test-seller", status: "done" }], outcome: { reached: "yes", summary: "Ready for approval." },
};
const agent = { kind: "agent" as const, id: "marketing-and-sales-agent" };
const choices: NonNullable<DecisionRecord["candidates"]> = [
  { id: "send-as-priced", label: "Send it at this price", proposed_by: agent }, { id: "change-first", label: "Change the price or the work, then ask again", proposed_by: agent }, { id: "withdraw", label: "Do not send it", proposed_by: agent },
];
/** The question as 3.5.3.10 leaves it: held back, with its choices and no reasons. */
const started: DecisionRecord = {
  id: "issue-quote-test-school-1", question: "May quote test-school-1 go to the customer?", decides: { record: "quote", path: "sales/quotes/test-school-1.json" }, status: "deferred", candidates: choices, provenance: { drafted_by: agent },
};

type Reason = NonNullable<DecisionRecord["reasons"]>[number];
const reviewAt = "operations/meetings/quote-review-test-school-1.json";
const lateBy = (days: number): Reason => ({ claim: `It lets the customer pay after ${days} days, where our standard is 14.`, kind: "against", citations: [{ ref: "sales/quotes/test-school-1.json", locator: "terms" }] });
const late = lateBy(60);
const why: Reason = { claim: "The test school pays every supplier after 60 days, so it is not likely to take our standard terms.", kind: "for", citations: [{ ref: "sales/opportunities/test-school-bread.json", locator: "qualification.decision_process" }] };
const dutyOf = (claim: string): Reason => ({ claim, kind: "context", citations: [{ ref: "legal/obligations/test-allergen-labels.json" }] });
const duty = dutyOf("What is in each loaf has to be labelled, under Test food rule 4.");
const verdict: Reason = { claim: "The reviewers found it ready for approval on 2026-03-04.", kind: "for", citations: [{ ref: reviewAt, locator: "outcome.summary" }] };
const unreviewed: Reason = { claim: "Nothing on record says that anybody reviewed this quote.", kind: "context", citations: [{ ref: "sales/quotes/test-school-1.json" }] };
const calledOff: Reason = { claim: "The review of this quote was called off without a verdict.", kind: "context", citations: [{ ref: reviewAt, locator: "status" }] };
const ready: DecisionRecord = { ...started, reasons: [late, why, duty, verdict], class: "public-commitment", assigned_to: "founder", due: "2026-04-10T12:00:00Z", status: "open" };
const becomes = (now: Partial<DecisionRecord>) => [rec(DecisionRecord, { ...ready, ...now })];
const priceEnds = "2026-04-30T00:00:00Z";

export const specification: Specification = {
  activity: E3_5_3_12,
  says: "Managing the approval of a quote adds to the question of whether it may go out every departure from our standard terms with the case for it, the duties it brings, what the reviewers found, who has to decide and by when, and only then puts it to them; the look at the profit (3.5.3.10) started that decision with its choices, and only a person answers it.",
  inputs: [
    input(DecisionRecord, ["question", "candidates", "status", "reasons"], {
      missing: { answer: "wait", days: 3, says: "The look at the profit starts this question from the same quote, so it waits for it and asks after 3 days. It never starts a second one." },
      notGoodEnough: { answer: "stop", when: "a person has already answered it, or has put it off after the reasons were there", says: "The choice is theirs, so the reasons they saw are not touched and it is not put to them again." },
      changed: { answer: "go-on", says: "The choices belong to the look at the profit. The reasons, who decides and the day still hold when they are redrawn. A question a person has put off since stays put off." },
      takenBack: { answer: "stop", says: "A withdrawn question goes to nobody." },
    }),
    input(Quote, ["status", "terms", "valid_until"], {
      missing: { answer: "stop", says: "Nobody can approve a quote that is not there." },
      notGoodEnough: { answer: "ask-its-maker", days: 2, when: "the quote says nothing about its terms", says: "An approver has to know whether the terms are our standard ones, so whoever wrote the quote is asked." },
      changed: { answer: "start-again", says: "New terms mean new reasons, so an open question is brought up to date. Once a person has answered, 3.5.3.10 puts a new answer beside theirs." },
      takenBack: { answer: "stop", says: "A quote that is void will not go out, so nobody is asked." },
    }),
    input(Opportunity, ["qualification", "solicitation", "pipeline_stage"], {
      missing: { answer: "go-on", says: "The quote can be approved without it. The day comes from the last day the price holds, and the case for special terms is left for the approver to ask about." },
      notGoodEnough: { answer: "go-on", when: "it gives no day the offer is due", says: "The last day the price holds is used in its place." },
      changed: { answer: "start-again", says: "When the customer moves the due day, the day we have to decide by moves with it." },
      takenBack: { answer: "stop", says: "When the sale is lost the quote will not go out." },
    }),
    input(Obligation, ["title", "basis", "status", "due_date"], {
      missing: { answer: "go-on", says: "Many quotes bring no duty with them, so the question goes on with none named." },
      notGoodEnough: { answer: "go-on", when: "the duty's day has passed and nobody has marked it met", says: "The approver should see that before promising more, so the reason says it is overdue." },
      changed: { answer: "start-again", says: "A duty that grew or fell away changes what the approver takes on, so the reasons on an open question are drawn up again." },
      takenBack: { answer: "go-on", says: "A duty that no longer applies is left out." },
    }),
    input(DecisionRights, ["classes"], {
      missing: { answer: "go-on", says: "When nobody has written who decides what, a promise made to a customer goes to the founder, and no class is named." },
      notGoodEnough: { answer: "go-on", when: "no class covers sending something outside", says: "The founder decides, as with everything nobody else was given." },
      changed: { answer: "start-again", says: "If someone else may now decide, an open question is put to them." },
      takenBack: { answer: "go-on", says: "The right goes back to the founder." },
    }),
    input(Meeting, ["id", "status", "outcome", "closed_at"], {
      missing: { answer: "go-on", says: "The review (3.5.3.11) comes before this and plans no meeting when nobody but the writer could read the quote, so the approver is asked and told that nobody has reviewed it." },
      notGoodEnough: { answer: "wait", days: 5, when: "the latest review has not been held yet, or its verdict is to fix the quote and review it again", says: "The approver should be asked once, with the reviewers' yes in hand, so it waits for that and asks after 5 days." },
      changed: { answer: "start-again", says: "A second review gives a new verdict, so the reasons on an open question are drawn up again." },
      takenBack: { answer: "go-on", says: "A review that was abandoned gave no verdict, so the approver is told that." },
    }),
  ],
  writes: [writes(modify(DecisionRecord, ["reasons", "class", "assigned_to", "due", "status"], { ids: ["issue-quote"] }), DecisionRecord, {
    reasons: { by: "worker", from: ["quote.terms", "opportunity.qualification.decision_process", "obligation.title", "obligation.basis", "obligation.due_date", "meeting.outcome.summary", "meeting.closed_at"], says: "Each departure from our standard price or terms with the case for it, each duty the work brings and the reviewers' verdict with its day, each with the record it rests on. No other activity writes the reasons of this decision." },
    class: { by: "code", from: ["decision-rights.classes[].id"], says: "The class for sending something outside in the name of the business. Left out when the business has none." },
    assigned_to: { by: "code", from: ["decision-rights.classes[].owner"], says: "The role that class belongs to, or the founder when there is none." },
    due: { by: "code", from: ["opportunity.solicitation.due_at", "quote.valid_until"], says: "When the offer is due, or the start of the last day the price holds, whichever comes first." },
    status: { by: "code", from: [], says: "Moved from deferred, where 3.5.3.10 leaves it, to open once the reasons are there. A question that has its reasons and is deferred was put off by a person, so it stays as it is. Only a person answers it." },
  })],
  toBeBuilt: [
    { record: ServiceSolution, says: "The people and time the bid promises, and who agreed to that and when (takes.agreed[].by, takes.agreed[].on)." },
  ],
  notYet: [{ input: InterestDeclaration, meanwhile: "Whoever decides is not told of a personal interest someone on the bid has in the customer or a supplier, so they ask for it themselves." }],
  closes: [
    "Every departure from our standard price or terms, and the case for it",
    "Who has to approve a bid of this kind",
  ],
  example: {
    now: "2026-03-05T09:00:00Z",
    business: [rec(DecisionRecord, started), rec(Quote, quote), rec(Opportunity, sale), rec(Obligation, labels), rec(DecisionRights, rights), rec(Meeting, review)],
    leaves: [rec(DecisionRecord, ready)],
    missing: [
      { input: DecisionRecord, set: null },
      { input: Quote, set: null },
      { input: Opportunity, set: null, leaves: becomes({ reasons: [late, duty, verdict], due: priceEnds }) },
      { input: Obligation, set: null, leaves: becomes({ reasons: [late, why, verdict] }) },
      { input: DecisionRights, set: null, leaves: becomes({ class: undefined }) },
      { input: Meeting, set: null, leaves: becomes({ reasons: [late, why, duty, unreviewed] }) },
    ],
    notGoodEnough: [
      { input: DecisionRecord, set: { status: "decided", reasons: ready.reasons } },
      { input: DecisionRecord, set: { status: "deferred", reasons: ready.reasons } },
      { input: Quote, set: { terms: undefined } },
      { input: Opportunity, set: { solicitation: undefined }, leaves: becomes({ due: priceEnds }) },
      { input: Obligation, set: { due_date: "2026-02-01" }, leaves: becomes({ reasons: [late, why, dutyOf("What is in each loaf has to be labelled, under Test food rule 4. Its day was 2026-02-01, and nobody has marked it met."), verdict] }) },
      { input: DecisionRights, set: { classes: [] }, leaves: becomes({ class: undefined }) },
      { input: Meeting, set: { status: "planned", closed_at: undefined, outcome: undefined } },
      { input: Meeting, set: { outcome: { reached: "yes", summary: "Fix and review again. The quote leaves out the loaf without gluten." } } },
    ],
    changed: [
      { input: DecisionRecord, set: { status: "deferred" }, leaves: becomes({ status: "deferred" }) },
      { input: DecisionRecord, set: { status: "open", candidates: choices.slice(0, 2) }, leaves: becomes({ candidates: choices.slice(0, 2) }) },
      { input: Quote, set: { terms: "Paid 45 days after each month, where our standard is 14" }, leaves: becomes({ reasons: [lateBy(45), why, duty, verdict] }) },
      { input: Opportunity, set: { solicitation: { kind: "rfq", reference: "TEST-14", due_at: "2026-04-17T12:00:00Z" } }, leaves: becomes({ due: "2026-04-17T12:00:00Z" }) },
      { input: Obligation, set: { basis: "Test food rule 5" }, leaves: becomes({ reasons: [late, why, dutyOf("What is in each loaf has to be labelled, under Test food rule 5."), verdict] }) },
      { input: DecisionRights, set: { classes: outside("test-sales-lead") }, leaves: becomes({ assigned_to: "test-sales-lead" }) },
      // The reasons still hold, so the model answers with nothing, and who decides and by when move all the same.
      { input: DecisionRights, set: { classes: outside("test-sales-lead") }, modelSays: [], leaves: becomes({ assigned_to: "test-sales-lead" }) },
      { input: Opportunity, set: { solicitation: { kind: "rfq", reference: "TEST-14", due_at: "2026-04-17T12:00:00Z" } }, modelSays: [], leaves: becomes({ due: "2026-04-17T12:00:00Z" }) },
      { input: Meeting, set: { closed_at: "2026-03-11T09:20:00Z" }, now: "2026-03-12T09:00:00Z", leaves: becomes({ reasons: [late, why, duty, { ...verdict, claim: "The reviewers found it ready for approval on 2026-03-11." }] }) },
    ],
    takenBack: [
      { input: DecisionRecord, set: { status: "withdrawn" } },
      { input: Quote, set: { status: "void" } },
      { input: Opportunity, set: { pipeline_stage: "lost" } },
      { input: Obligation, set: { status: "not-applicable" }, leaves: becomes({ reasons: [late, why, verdict] }) },
      { input: DecisionRights, set: null, leaves: becomes({ class: undefined }) },
      { input: Meeting, set: { status: "abandoned", closed_at: undefined, outcome: undefined }, leaves: becomes({ reasons: [late, why, duty, calledOff] }) },
    ],
  },
};
