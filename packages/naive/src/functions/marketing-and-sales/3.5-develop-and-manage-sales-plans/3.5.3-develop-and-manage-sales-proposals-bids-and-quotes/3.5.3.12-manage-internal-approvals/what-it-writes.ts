// What 3.5.3.12 "Manage internal approvals" is to write. It is specified and not built: the element still writes nothing.
// It completes the question 3.5.3.10 opened with the reasons, who decides and by when. A person gives the answer.
import { modify } from "../../../../../engine/program/acts.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Meeting } from "../../../../../records/types/meeting.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { Quote } from "../../../../../records/types/quote.record.ts";
import { E3_5_3_12 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const quote: Quote = {
  id: "test-school-1", status: "draft", direction: "issued", party: "test-school", opportunity: "test-school-bread", issue_date: "2026-03-10", valid_until: "2026-04-30",
  lines: [{ id: "loaves", description: "Test loaves, each school day for a month", quantity: 400, amount: { value: 800, currency: "USD" } }], total: { value: 800, currency: "USD" }, terms: "Paid 60 days after each month, where our standard is 14",
};
const sale: Opportunity = { id: "test-school-bread", title: "Daily bread for the test school", pipeline_stage: "qualified", source: "inbound", created: "2026-03-02", qualification: { decision_process: "The test school pays every supplier after 60 days" }, solicitation: { kind: "rfq", due_at: "2026-04-10T12:00:00Z" } };
const labels: Obligation = { id: "test-allergen-labels", title: "Label what is in each loaf", kind: "other", authority: "Test food office", basis: "Test food rule 4", recurrence: "annual", due_date: "2026-09-01", prep_days: 5, owner: "test-clerk", status: "upcoming" };
const rights: DecisionRights = { register: "decision-rights", classes: [{ id: "public-commitment", description: "Sending anything outside in the name of the business", owner: "founder", level: "escalate" }] };
const at = "2026-03-12T09:00:00Z";
const review: Meeting = {
  id: "quote-review-test-school-1", title: "Review of quote test-school-1", goal: "Find what is wrong with quote test-school-1 before anyone approves it", outcome_expected: ["A verdict: ready for approval, or fix and review again"],
  called_by: "marketing-and-sales-agent", attendees: [{ id: "test-seller", kind: "person" }, { id: "test-baker", kind: "person" }], status: "closed", opened_at: at, closed_at: "2026-03-12T09:30:00Z",
  agenda: [{ id: "what-was-asked", title: "What the customer asked for", status: "done" }], outcome: { reached: "yes", summary: "Ready for approval." },
};
const question: DecisionRecord = {
  id: "issue-quote-test-school-1", question: "May quote test-school-1 go to the customer?", decides: { record: "quote", path: "sales/quotes/test-school-1.json" }, status: "open",
  candidates: [
    { id: "send-as-priced", label: "Send it at this price", proposed_by: { kind: "agent", id: "marketing-and-sales-agent" } },
    { id: "withdraw", label: "Do not send it", proposed_by: { kind: "agent", id: "marketing-and-sales-agent" } },
  ],
  provenance: { drafted_by: { kind: "agent", id: "marketing-and-sales-agent" } },
};

type Reason = NonNullable<DecisionRecord["reasons"]>[number];
const late: Reason = { claim: "It lets the customer pay after 60 days, where our standard is 14.", kind: "against", citations: [{ ref: "sales/quotes/test-school-1.json", locator: "terms" }] };
const why: Reason = { claim: "The test school pays every supplier after 60 days, so our standard terms would lose the sale.", kind: "for", citations: [{ ref: "sales/opportunities/test-school-bread.json", locator: "qualification.decision_process" }] };
const duty: Reason = { claim: "Every loaf has to be labelled under Test food rule 4.", kind: "context", citations: [{ ref: "legal/obligations/test-allergen-labels.json" }] };
const verdict: Reason = { claim: "The reviewers found it ready for approval.", kind: "for", citations: [{ ref: "operations/meetings/quote-review-test-school-1.json", locator: "outcome.summary" }] };
const unreviewed: Reason = { claim: "Nobody has reviewed this quote.", kind: "context", citations: [{ ref: "sales/quotes/test-school-1.json" }] };
const ready: DecisionRecord = { ...question, reasons: [late, why, duty, verdict], class: "public-commitment", assigned_to: "founder", due: "2026-04-10T12:00:00Z" };

export const specification: Specification = {
  activity: E3_5_3_12,
  says: "Managing the approval of a quote adds to the open question of whether it may go out every departure from our standard terms with the case for it, the duties it brings, what the reviewers found, who has to decide and by when; the look at the profit (3.5.3.10) opened that decision with its choices, and only a person answers it there.",
  inputs: [
    input(DecisionRecord, ["question", "candidates", "status"], {
      missing: { answer: "wait", days: 3, says: "The look at the profit opens this question from the same quote, so it waits for it and asks after 3 days. It never opens a second one." },
      notGoodEnough: { answer: "stop", when: "a person has already answered it", says: "The choice is made, so the reasons they saw are not touched afterwards." },
      changed: { answer: "go-on", says: "The choices belong to the look at the profit. The reasons, who decides and the day still hold when they are redrawn." },
      takenBack: { answer: "stop", says: "A withdrawn question goes to nobody." },
    }),
    input(Quote, ["status", "terms", "lines", "valid_until"], {
      missing: { answer: "stop", says: "Nobody can approve a quote that is not there." },
      notGoodEnough: { answer: "ask-its-maker", days: 2, when: "the quote says nothing about its terms", says: "An approver has to know whether the terms are our standard ones, so whoever wrote the quote is asked." },
      changed: { answer: "start-again", says: "New terms mean new reasons, so an open question is brought up to date. An answer stays with the quote the person saw, and a revised quote is asked about anew." },
      takenBack: { answer: "stop", says: "A quote that is void will not go out, so nobody is asked." },
    }),
    input(Opportunity, ["title", "qualification", "solicitation", "pipeline_stage"], {
      missing: { answer: "go-on", says: "The quote can be approved without it. The day comes from the last day the price holds, and the case for special terms is left for the approver to ask about." },
      notGoodEnough: { answer: "go-on", when: "it gives no day the offer is due", says: "The last day the price holds is used in its place." },
      changed: { answer: "start-again", says: "When the customer moves the due day, the day we have to decide by moves with it." },
      takenBack: { answer: "stop", says: "When the sale is lost the quote will not go out." },
    }),
    input(Obligation, ["title", "basis", "status"], {
      missing: { answer: "go-on", says: "Many quotes bring no duty with them, so the question goes on with none named." },
      notGoodEnough: { answer: "go-on", when: "the duty's day has passed and nobody has marked it met", says: "The approver should see that before promising more, so the reason says it is overdue." },
      changed: { answer: "start-again", says: "A duty that grew or fell away changes what the approver takes on, so the reasons on an open question are drawn up again." },
      takenBack: { answer: "go-on", says: "A duty that no longer applies is left out." },
    }),
    input(DecisionRights, ["classes"], {
      missing: { answer: "go-on", says: "When nobody has written who decides what, a promise made to a customer goes to the founder." },
      notGoodEnough: { answer: "go-on", when: "no class covers sending something outside", says: "The founder decides, as with everything nobody else was given." },
      changed: { answer: "start-again", says: "If someone else may now decide, an open question is put to them." },
      takenBack: { answer: "go-on", says: "The right goes back to the founder." },
    }),
    input(Meeting, ["status", "outcome"], {
      missing: { answer: "go-on", says: "A small quote may go out with no review, so the approver is asked and told that nobody has reviewed it." },
      notGoodEnough: { answer: "wait", days: 5, when: "the review is not closed", says: "The approver should be asked once, with the verdict in hand, so it waits for the review to end and asks after 5 days." },
      changed: { answer: "start-again", says: "A second review gives a new verdict, so the reasons on an open question are drawn up again." },
      takenBack: { answer: "go-on", says: "A review that was abandoned gave no verdict, so the approver is told that nobody has reviewed the quote." },
    }),
  ],
  writes: [writes(modify(DecisionRecord, ["reasons", "class", "assigned_to", "due"], { ids: ["issue-quote"] }), DecisionRecord, {
    reasons: { by: "worker", from: ["quote.terms", "opportunity.qualification.decision_process", "obligation.title", "obligation.basis", "meeting.outcome.summary"], says: "Each departure from our standard price or terms with the case for it, each duty the work brings and the reviewers' verdict, with the record each rests on. No other activity writes the reasons of this decision." },
    class: { by: "code", from: ["decision-rights.classes[].id"], says: "The class for sending something outside in the name of the business." },
    assigned_to: { by: "code", from: ["decision-rights.classes[].owner"], says: "The role that class belongs to, or the founder when there is none." },
    due: { by: "code", from: ["opportunity.solicitation.due_at", "quote.valid_until"], says: "The day the offer is due or the last day the price holds, whichever comes first." },
  })],
  stillNeeds: [
    { type: "customer-contract", says: "The terms the business is bound to once the customer accepts." },
    { type: "service-solution", says: "The people and time the bid promises, agreed by whoever manages them." },
    { type: "interest-declaration", says: "Any personal interest someone on the bid has in the customer or a supplier." },
  ],
  closes: [
    "Every departure from our standard price or terms, and the case for it",
    "Who has to approve a bid of this kind",
    "The approver's answer, the date and any conditions",
  ],
  example: {
    business: [rec(DecisionRecord, question), rec(Quote, quote), rec(Opportunity, sale), rec(Obligation, labels), rec(DecisionRights, rights), rec(Meeting, review)],
    leaves: [rec(DecisionRecord, ready)],
    missing: [
      { input: DecisionRecord, set: null },
      { input: Quote, set: null },
      { input: Opportunity, set: null, leaves: [rec(DecisionRecord, { ...ready, reasons: [late, duty, verdict], due: "2026-04-30" })] },
      { input: Obligation, set: null, leaves: [rec(DecisionRecord, { ...ready, reasons: [late, why, verdict] })] },
      { input: DecisionRights, set: null, leaves: [rec(DecisionRecord, ready)] },
      { input: Meeting, set: null, leaves: [rec(DecisionRecord, { ...ready, reasons: [late, why, duty, unreviewed] })] },
    ],
    notGoodEnough: [
      { input: DecisionRecord, set: { status: "decided", answer: "send-as-priced", decided_by: "Test Person", decided_at: "2026-03-20T09:00:00Z" } },
      { input: Meeting, set: { status: "open", closed_at: undefined, outcome: undefined } },
    ],
    changed: [{ input: Opportunity, set: { solicitation: { kind: "rfq", due_at: "2026-04-17T12:00:00Z" } }, leaves: [rec(DecisionRecord, { ...ready, due: "2026-04-17T12:00:00Z" })] }],
    takenBack: [
      { input: Quote, set: { status: "void" } },
      { input: Obligation, set: { status: "not-applicable" }, leaves: [rec(DecisionRecord, { ...ready, reasons: [late, why, verdict] })] },
    ],
  },
};
