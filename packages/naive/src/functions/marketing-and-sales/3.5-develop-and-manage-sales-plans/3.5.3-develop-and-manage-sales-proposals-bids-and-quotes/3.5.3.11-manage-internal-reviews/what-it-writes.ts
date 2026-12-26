// What 3.5.3.11 "Manage internal reviews" is to write. It is specified and not built: the element still writes nothing, so
// what reviewers say of a quote is lost. It opens no decision: 3.5.3.12 reads the verdict into the one on the quote.
import { create } from "../../../../../engine/program/acts.ts";
import { Meeting } from "../../../../../records/types/meeting.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { Quote } from "../../../../../records/types/quote.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { E3_5_3_11 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const lines: Quote["lines"] = [{ id: "loaves", description: "Test loaves, each school day for a month", quantity: 400, amount: { value: 800, currency: "USD" } }];
const quote: Quote = { id: "test-school-1", status: "draft", direction: "issued", party: "test-school", opportunity: "test-school-bread", issue_date: "2026-03-10", valid_until: "2026-04-30", lines, total: { value: 800, currency: "USD" }, terms: "Paid 60 days after each month" };
const sale: Opportunity = { id: "test-school-bread", title: "Daily bread for the test school", pipeline_stage: "qualified", source: "inbound", created: "2026-03-02", owner: "test-seller", qualification: { decision_criteria: "Bread before 7:30, and a loaf without gluten" } };
const oven: Risk = {
  id: "test-one-oven", title: "The only test oven breaks down", cause: "It is old", consequence: "No bread is baked that day", category: "operational", owner: "test-baker",
  likelihood: { low: 0.05, high: 0.2 }, impact: { low: 200, high: 900, currency: "USD", estimate: { basis: "Two lost days in the test year", by: "test-baker" } },
  treatment: "reduce", status: "open", review_date: "2026-06-01",
};
const labels: Obligation = { id: "test-allergen-labels", title: "Label what is in each loaf", kind: "other", authority: "Test food office", basis: "Test food rule 4", recurrence: "annual", due_date: "2026-09-01", prep_days: 5, owner: "test-clerk", status: "upcoming" };

type Attendee = Meeting["attendees"][number]; type Item = Meeting["agenda"][number]; type Note = NonNullable<Meeting["minutes"]>[number];
const seller: Attendee = { id: "test-seller", kind: "person" }, baker: Attendee = { id: "test-baker", kind: "person" }, clerk: Attendee = { id: "test-clerk", kind: "person" };
const asked: Item = { id: "what-was-asked", title: "What the customer asked for", owner: "test-seller", status: "done", result: "One thing is left out" };
const danger: Item = { id: "what-could-go-wrong", title: "What could go wrong", owner: "test-baker", status: "done", result: "The quote says nothing about a day with no oven" };
const duties: Item = { id: "duties", title: "The duties it brings", owner: "test-clerk", status: "done", result: "Nothing is missing" };
const opened = "2026-03-12T09:00:00Z", closed = "2026-03-12T09:30:00Z";
const left: Note = { at: opened, by: "test-seller", item: "what-was-asked", text: "The school asks for a loaf without gluten, and the quote does not mention it." };
const noOven: Note = { at: opened, by: "test-baker", item: "what-could-go-wrong", text: "Weak: it promises bread every day and does not say what happens if the oven is down." };
const labelled: Note = { at: opened, by: "test-clerk", item: "duties", text: "Strong: every loaf is labelled already." };
const summary = "Fix and review again: the quote leaves out the loaf without gluten.";
const review: Meeting = {
  id: "quote-review-test-school-1", title: "Review of quote test-school-1", goal: "Find what is wrong with quote test-school-1 before anyone approves it", outcome_expected: ["A verdict: ready for approval, or fix and review again"],
  called_by: "marketing-and-sales-agent", attendees: [seller, baker, clerk], status: "closed", scheduled_for: opened, opened_at: opened, closed_at: closed, agenda: [asked, danger, duties], minutes: [left, noOven, labelled],
  outcome: { reached: "yes", summary, follow_up: "test-seller adds the loaf without gluten, and test-baker adds what happens on a day with no oven." },
};
const withoutRisk: Meeting = { ...review, attendees: [seller, clerk], agenda: [asked, duties], minutes: [left, labelled], outcome: { reached: "yes", summary, follow_up: "test-seller adds the loaf without gluten." } };
const withoutDuties: Meeting = { ...review, attendees: [seller, baker], agenda: [asked, danger], minutes: [left, noOven] };
const withoutSale: Meeting = {
  ...review, attendees: [baker, clerk], agenda: [danger, duties], minutes: [noOven, labelled],
  outcome: { reached: "partly", summary: "Fix and review again: the quote does not say what happens on a day with no oven. Nobody could check it against what the customer asked for.", follow_up: "test-baker adds what happens on a day with no oven." },
};
const again: Meeting = {
  ...review, id: "quote-review-test-school-1-2", title: "Second review of quote test-school-1",
  agenda: [{ ...asked, result: "Nothing is left out" }, { ...danger, result: "The quote covers a day with no oven" }, duties],
  minutes: [{ ...left, text: "Strong: the loaf without gluten is in the quote now." }, { ...noOven, text: "Strong: it says who bakes for us if the oven is down." }, labelled],
  outcome: { reached: "yes", summary: "Ready for approval.", follow_up: "marketing-and-sales-agent puts the quote to whoever approves it." },
};

export const specification: Specification = {
  activity: E3_5_3_11,
  says: "When a finished quote is reviewed before approval, the review is kept as one meeting: who read which part, what each found strong, weak or missing, the fixes and who makes them, and the verdict; it opens no decision, because the approval (3.5.3.12) reads the verdict into the one question about the quote.",
  inputs: [
    input(Quote, ["id", "direction", "status", "lines", "total", "valid_until", "terms"], {
      missing: { answer: "stop", says: "With no quote there is nothing to review, and no meeting is held." },
      notGoodEnough: { answer: "ask-its-maker", days: 2, when: "the quote has no total or a line with no price", says: "Reviewers should read a finished quote once, so whoever prices the work is asked to finish it first." },
      changed: { answer: "start-again", says: "A quote that was fixed is reviewed again in a new meeting. The first meeting was held, so its record stays as it is." },
      takenBack: { answer: "stop", says: "A quote that is void will not go out, so nobody's time is spent on it." },
    }),
    input(Opportunity, ["title", "owner", "qualification", "solicitation"], {
      missing: { answer: "go-on", says: "The quote can still be read for risks and duties, and the verdict says that nobody could check it against what the customer asked for." },
      notGoodEnough: { answer: "go-on", when: "nothing says how the customer will judge the offers", says: "The reviewers read the quote against what is on record, and say what they could not check." },
      changed: { answer: "start-again", says: "If the customer asks for something else, the quote has to be read against it in a new meeting." },
      takenBack: { answer: "stop", says: "When the sale is lost the quote will not go out." },
    }),
    input(Risk, ["title", "consequence", "owner", "status"], {
      missing: { answer: "go-on", says: "The other parts can still be read, so the review is held without the part on risks and without its owner." },
      notGoodEnough: { answer: "go-on", when: "the risk is past its review date", says: "Its owner is in the meeting and can say how it stands today." },
      changed: { answer: "go-on", says: "A meeting that was held stays as it was. The approval reads the risk as it stands then." },
      takenBack: { answer: "go-on", says: "A closed risk is left off the agenda." },
    }),
    input(Obligation, ["title", "basis", "owner", "status"], {
      missing: { answer: "go-on", says: "The other parts can still be read, so the review is held without the part on duties and without its owner." },
      notGoodEnough: { answer: "go-on", when: "the duty's day has passed and nobody has marked it met", says: "Its owner is in the meeting and can say how it stands today." },
      changed: { answer: "go-on", says: "A meeting that was held stays as it was. The approval reads the duty as it stands then." },
      takenBack: { answer: "go-on", says: "A duty that no longer applies is left off the agenda." },
    }),
  ],
  writes: [writes(create(Meeting, "id", { ids: ["quote-review"] }), Meeting, {
    title: { by: "code", from: ["quote.id"], says: "The quote under review, and which review of it this is." },
    goal: { by: "code", from: ["quote.id"], says: "Always the same: find what is wrong with this quote before anyone approves it." },
    outcome_expected: { by: "code", from: [], says: "A verdict: ready for approval, or fix and review again." },
    called_by: { by: "code", from: [], says: "The role that performs this activity." },
    attendees: { by: "code", from: ["opportunity.owner", "risk.owner", "obligation.owner"], says: "Whoever works the sale, and whoever answers for each open risk and duty the quote touches. When there is nobody but the one who wrote the quote, no meeting is held and none is written." },
    scheduled_for: { by: "code", from: ["quote.valid_until", "opportunity.solicitation.due_at"], says: "A day that leaves time for fixes before the offer is due or the price runs out." },
    agenda: { by: "worker", from: ["quote.lines[].description", "quote.terms", "risk.title", "obligation.title"], says: "One item for each part of the quote, who reads it, and what came of it." },
    minutes: { by: "worker", from: ["quote.lines[].description", "quote.terms", "opportunity.qualification.decision_criteria", "risk.consequence", "obligation.basis"], says: "Each thing a reviewer found strong, weak, unclear or left out, under the part it is about and in that reviewer's name." },
    outcome: { by: "worker", from: [], says: "The verdict the reviewers reached, the fixes to make and who makes each. It comes from what was said in the meeting." },
    opened_at: { by: "code", from: [], says: "When the meeting opened." },
    closed_at: { by: "code", from: [], says: "When the meeting closed." },
    status: { by: "code", from: [], says: "Closed, once the verdict is given." },
  })],
  closes: [
    "Who reviews the bid, which parts each one reads and when they meet",
    "Each thing the customer asked for that the bid leaves out or does not fully answer",
    "What is strong, weak or unclear in each part, by reviewer",
    "The fixes to make before it goes out, and who makes each",
    "The reviewers' verdict: ready for approval, or fix and review again",
  ],
  example: {
    business: [rec(Quote, quote), rec(Opportunity, sale), rec(Risk, oven), rec(Obligation, labels)],
    leaves: [rec(Meeting, review)],
    missing: [
      { input: Quote, set: null },
      { input: Opportunity, set: null, leaves: [rec(Meeting, withoutSale)] },
      { input: Risk, set: null, leaves: [rec(Meeting, withoutRisk)] },
      { input: Obligation, set: null, leaves: [rec(Meeting, withoutDuties)] },
    ],
    notGoodEnough: [{ input: Quote, set: { total: undefined } }],
    changed: [{ input: Quote, set: { lines: [...lines, { id: "no-gluten", description: "Test loaves without gluten", quantity: 20, amount: { value: 60, currency: "USD" } }], total: { value: 860, currency: "USD" }, terms: "Paid 60 days after each month. On a day with no oven a test neighbour bakes for us" }, leaves: [rec(Meeting, review), rec(Meeting, again)] }],
    takenBack: [
      { input: Quote, set: { status: "void" } },
      { input: Risk, set: { status: "closed" }, leaves: [rec(Meeting, withoutRisk)] },
    ],
  },
};
