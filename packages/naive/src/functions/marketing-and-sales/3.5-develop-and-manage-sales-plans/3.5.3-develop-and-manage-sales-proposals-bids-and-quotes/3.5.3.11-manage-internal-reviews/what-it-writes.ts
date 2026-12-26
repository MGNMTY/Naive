// What 3.5.3.11 "Manage internal reviews" is to write. It is specified and not built: the element still writes nothing, so
// nobody is asked to review a quote. It opens no decision: 3.5.3.12 reads the verdict into the one on the quote.
import { create } from "../../../../../engine/program/acts.ts";
import { Meeting } from "../../../../../records/types/meeting.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { Quote } from "../../../../../records/types/quote.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { E3_5_3_11 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const quote: Quote = {
  id: "test-school-1", status: "draft", direction: "issued", party: "test-school", opportunity: "test-school-bread", issue_date: "2026-03-02", valid_until: "2026-04-30", updated: "2026-03-02",
  lines: [{ id: "loaves", description: "Test loaves, each school day for a month", quantity: 400, amount: { value: 800, currency: "USD" } }], total: { value: 800, currency: "USD" }, terms: "Paid 60 days after each month",
};
const sale: Opportunity = {
  id: "test-school-bread", title: "Daily bread for the test school", pipeline_stage: "qualified", source: "inbound", created: "2026-03-02", owner: "test-seller",
  qualification: { decision_criteria: "Bread before 7:30, and a loaf without gluten" }, solicitation: { kind: "rfq", reference: "TEST-14", due_at: "2026-04-10T12:00:00Z" },
};
const oven: Risk = {
  id: "test-one-oven", title: "The only test oven breaks down", cause: "It is old", consequence: "No bread is baked that day", category: "operational", owner: "test-baker",
  likelihood: { low: 0.05, high: 0.2 }, impact: { low: 200, high: 900, currency: "USD", estimate: { basis: "Two lost days in the test year", by: "test-baker" } },
  treatment: "reduce", status: "open", review_date: "2026-06-01", related: ["sales/opportunities/test-school-bread"],
};
const labels: Obligation = { id: "test-allergen-labels", title: "Label what is in each loaf", kind: "other", authority: "Test food office", basis: "Test food rule 4", recurrence: "annual", due_date: "2026-09-01", prep_days: 5, owner: "test-clerk", status: "upcoming" };

type Attendee = Meeting["attendees"][number]; type Item = Meeting["agenda"][number]; type Note = NonNullable<Meeting["minutes"]>[number];
const seller: Attendee = { id: "test-seller", kind: "person" }, baker: Attendee = { id: "test-baker", kind: "person" }, clerk: Attendee = { id: "test-clerk", kind: "person" };
const asked: Item = { id: "what-was-asked", title: "What the customer asked for", owner: "test-seller", status: "done" };
const danger: Item = { id: "risk-test-one-oven", title: "What could go wrong: The only test oven breaks down", owner: "test-baker", status: "done" };
const duty: Item = { id: "duty-test-allergen-labels", title: "A duty it brings: Label what is in each loaf", owner: "test-clerk", status: "done" };
// The clock of the test stands still while the meeting is held, so what the person gives lies two days after it.
const opened = "2026-03-04T09:05:00Z", closed = "2026-03-04T09:40:00Z";
const left: Note = { at: opened, by: "test-seller", item: asked.id, text: "Left out: the school asks for a loaf without gluten, and the quote does not mention it." };
const noOven: Note = { at: opened, by: "test-baker", item: danger.id, text: "Weak: it promises bread every day and does not say what happens if the oven is down." };
const labelled: Note = { at: opened, by: "test-clerk", item: duty.id, text: "Strong: every loaf is labelled already." };
const fix = "Fix and review again. The quote leaves out the loaf without gluten.", sellerFixes = "test-seller adds the loaf without gluten", bakerFixes = "test-baker adds what happens on a day with no oven";
/** The meeting once it has been held. Until then it stands as planned, with every part pending and nothing a person gives. */
const review: Meeting = {
  id: "quote-review-test-school-1", title: "Review of quote test-school-1", goal: "Find what is wrong with quote test-school-1 before anyone approves it", outcome_expected: ["A verdict: ready for approval, or fix and review again"],
  called_by: "marketing-and-sales-agent", attendees: [seller, baker, clerk], scheduled_for: "2026-03-04T09:00:00Z", agenda: [asked, danger, duty], status: "closed",
  opened_at: opened, closed_at: closed, minutes: [left, noOven, labelled], outcome: { reached: "yes", summary: fix, follow_up: `${sellerFixes}, and ${bakerFixes}.` },
};
const withoutRisk: Meeting = { ...review, attendees: [seller, clerk], agenda: [asked, duty], minutes: [left, labelled], outcome: { reached: "yes", summary: fix, follow_up: `${sellerFixes}.` } };
const withoutDuty: Meeting = { ...review, attendees: [seller, baker], agenda: [asked, danger], minutes: [left, noOven] };
const withoutSale: Meeting = {
  ...review, attendees: [baker, clerk], agenda: [danger, duty], minutes: [noOven, labelled],
  outcome: { reached: "partly", summary: "Fix and review again. The quote does not say what happens on a day with no oven, and nobody could check it against what the customer asked for.", follow_up: `${bakerFixes}.` },
};
const withoutCriteria: Meeting = {
  ...review, minutes: [{ ...left, text: "Unclear: nothing on record says how the school will judge the offers." }, noOven, labelled],
  outcome: { reached: "partly", summary: "Fix and review again. The quote does not say what happens on a day with no oven.", follow_up: `test-seller asks the school how it will judge the offers, and ${bakerFixes}.` },
};
const second = "2026-03-11T09:05:00Z";
const again: Meeting = {
  ...review, id: "quote-review-test-school-1-2", title: "Review 2 of quote test-school-1", scheduled_for: "2026-03-11T09:00:00Z", opened_at: second, closed_at: "2026-03-11T09:20:00Z",
  minutes: [{ ...left, at: second, text: "Strong: the loaf without gluten is in the quote now." }, { ...noOven, at: second, text: "Strong: it says who bakes for us if the oven is down." }, { ...labelled, at: second }],
  outcome: { reached: "yes", summary: "Ready for approval.", follow_up: "marketing-and-sales-agent puts the quote to whoever approves it." },
};
const againForRolls: Meeting = {
  ...again, minutes: [{ ...left, at: second, text: "Left out: the school now asks for rolls too, and the quote has none." }, { ...noOven, at: second }, { ...labelled, at: second }],
  outcome: { reached: "yes", summary: "Fix and review again. The quote leaves out the rolls.", follow_up: `test-seller adds the rolls, and ${bakerFixes}.` },
};
/** Held a day sooner, because the offer is due before a review two working days on would begin. */
const sooner = (m: Meeting, day: string): Meeting => JSON.parse(JSON.stringify(m).replaceAll(String(m.scheduled_for).slice(0, 10), day)) as Meeting;
/** The first review before it was held: planned, with every part pending and nothing a person gives. */
const planned = { status: "planned", agenda: review.agenda.map((a) => ({ ...a, status: "pending" })), opened_at: undefined, closed_at: undefined, minutes: undefined, outcome: undefined };
const nextWeek = "2026-03-09T09:00:00Z", amended = { solicitation: { ...sale.solicitation, amendments: [{ issued_on: "2026-03-06", change: "Rolls are asked for too" }] } };

export const specification: Specification = {
  activity: E3_5_3_11,
  says: "When a finished quote is to be reviewed before approval, one meeting is planned with who reads which part and the day they meet, and once it has been held a person gives what each reviewer found, the fixes and who makes them, and the verdict; it opens no decision, because the approval (3.5.3.12) waits for the verdict and reads it into the one question about the quote.",
  inputs: [
    input(Quote, ["id", "direction", "status", "opportunity", "lines", "total", "valid_until", "updated"], {
      missing: { answer: "stop", says: "With no quote there is nothing to review, and no meeting is planned." },
      notGoodEnough: { answer: "ask-its-maker", days: 2, when: "the quote has no total or a line with no price", says: "Reviewers should read a finished quote once, so whoever prices the work is asked to finish it first." },
      changed: { answer: "start-again", says: "A quote that changed after it was reviewed is reviewed again in a new meeting. The one that was held stays as it is." },
      takenBack: { answer: "stop", says: "A quote that is void will not go out, so nobody's time is spent on it." },
    }),
    input(Opportunity, ["owner", "qualification", "solicitation", "pipeline_stage"], {
      missing: { answer: "go-on", says: "The quote can still be read for risks and duties, so the meeting is planned without the part on what the customer asked for." },
      notGoodEnough: { answer: "go-on", when: "nothing says how the customer will judge the offers", says: "The reviewers read the quote against what is on record, and say what they could not check." },
      changed: { answer: "start-again", says: "If the customer amends what is asked after the review, the quote has to be read against it in a new meeting." },
      takenBack: { answer: "stop", says: "When the sale is lost the quote will not go out." },
    }),
    input(Risk, ["id", "title", "consequence", "owner", "status", "related", "review_date"], {
      missing: { answer: "go-on", says: "The other parts can still be read, so the meeting is planned without a part on risks and without its owner." },
      notGoodEnough: { answer: "go-on", when: "the risk is past its review date", says: "Its owner is in the meeting and can say how it stands today." },
      changed: { answer: "go-on", says: "A meeting that was held stays as it was, and one still planned shows the risk as it now stands." },
      takenBack: { answer: "go-on", says: "A closed risk is left off the agenda." },
    }),
    input(Obligation, ["id", "title", "owner", "status", "due_date"], {
      missing: { answer: "go-on", says: "The other parts can still be read, so the meeting is planned without a part on duties and without its owner." },
      notGoodEnough: { answer: "go-on", when: "the duty's day has passed and nobody has marked it met", says: "Its owner is in the meeting and can say how it stands today." },
      changed: { answer: "go-on", says: "A meeting that was held stays as it was. The approval reads the duty as it stands then." },
      takenBack: { answer: "go-on", says: "A duty that no longer applies is left off the agenda." },
    }),
  ],
  writes: [writes(create(Meeting, "id", { ids: ["quote-review"] }), Meeting, {
    id: { by: "code", from: ["quote.id"], says: "It starts with quote-review, then the quote. The second review of one quote ends in 2, and while one is planned no other is." },
    title: { by: "code", from: ["quote.id"], says: "The quote under review, and which review of it this is." },
    goal: { by: "code", from: ["quote.id"], says: "Always the same: find what is wrong with this quote before anyone approves it." },
    outcome_expected: { by: "code", from: [], says: "A verdict: ready for approval, or fix and review again." },
    called_by: { by: "code", from: [], says: "The role that performs this activity." },
    attendees: { by: "code", from: ["opportunity.owner", "risk.owner", "risk.related", "obligation.owner"], says: "Whoever works the sale, whoever answers for an open risk that names this sale or quote, and whoever answers for a duty that applies. When that is nobody but the one who wrote the quote, no meeting is planned and none is written." },
    scheduled_for: { by: "code", from: ["quote.valid_until", "opportunity.solicitation.due_at"], says: "Two working days after it is planned, and always before the offer is due and the price runs out. Whoever is invited may move it." },
    agenda: { by: "code", from: ["opportunity.owner", "risk.id", "risk.title", "risk.owner", "obligation.id", "obligation.title", "obligation.owner"], says: "One part for what the customer asked for, one for each risk and one for each duty, with who reads it. Each is pending until the person says that the meeting was held, and that yes marks it done." },
    status: { by: "code", from: [], says: "Planned when it is written. A person's yes that it was held, with the times, the minutes and the verdict, closes it." },
    opened_at: { by: "person", from: [], says: "When the meeting really began." },
    closed_at: { by: "person", from: [], says: "When it really ended." },
    minutes: { by: "person", from: [], says: "Each thing a reviewer found strong, weak, unclear or left out, under the part it is about and in that reviewer's name." },
    outcome: { by: "person", from: [], says: "The verdict, which opens with the words Ready for approval or Fix and review again so that 3.5.3.12 can read it, the fixes to make and who makes each." },
  }, { fields: ["attendees", "scheduled_for", "agenda"], until: "the meeting has been held", after: { beside: "The same id with the number of the review at its end, so the second ends in 2." } })],
  stillNeeds: [{ type: "obligation.related", says: "Which records a duty concerns, as a risk already says, so that only the owners of the duties this work brings are invited." }],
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
      { input: Obligation, set: null, leaves: [rec(Meeting, withoutDuty)] },
    ],
    notGoodEnough: [
      { input: Quote, set: { total: undefined } },
      { input: Opportunity, set: { qualification: undefined }, leaves: [rec(Meeting, withoutCriteria)] },
      { input: Risk, set: { review_date: "2026-02-01" }, leaves: [rec(Meeting, review)] },
      { input: Obligation, set: { due_date: "2026-02-01" }, leaves: [rec(Meeting, review)] },
    ],
    changed: [
      { input: Quote, set: { lines: [...quote.lines, { id: "no-gluten", description: "Test loaves without gluten. On a day with no oven a test neighbour bakes for us", quantity: 20, amount: { value: 60, currency: "USD" } }], total: { value: 860, currency: "USD" }, updated: "2026-03-06" }, now: nextWeek, leaves: [rec(Meeting, review), rec(Meeting, again)] },
      { input: Opportunity, set: amended, now: nextWeek, leaves: [rec(Meeting, review), rec(Meeting, againForRolls)] },
      { input: Opportunity, set: { solicitation: { ...amended.solicitation, due_at: "2026-03-11T08:00:00Z" } }, now: nextWeek, leaves: [rec(Meeting, review), rec(Meeting, sooner(againForRolls, "2026-03-10"))] },
      { input: Risk, set: { consequence: "No bread is baked for two days" }, now: nextWeek, leaves: [rec(Meeting, review)] },
      { input: Obligation, set: { due_date: "2026-08-01" }, now: nextWeek, leaves: [rec(Meeting, review)] },
    ],
    takenBack: [
      { input: Quote, set: { status: "void" } },
      { input: Opportunity, set: { pipeline_stage: "lost" } },
      { input: Risk, set: { status: "closed" }, leaves: [rec(Meeting, withoutRisk)] },
      { input: Obligation, set: { status: "not-applicable" }, leaves: [rec(Meeting, withoutDuty)] },
    ],
    answered: [
      { record: Meeting, set: { status: "closed" }, then: { input: Opportunity, set: amended, now: nextWeek, leaves: [rec(Meeting, againForRolls)] } },
      { record: Meeting, set: planned, then: { input: Risk, set: { title: "The only test oven stops" }, now: "2026-03-03T09:00:00Z", leaves: [rec(Meeting, { ...review, agenda: [asked, { ...danger, title: "What could go wrong: The only test oven stops" }, duty] })] } },
      { record: Meeting, set: planned, then: { input: Opportunity, set: { solicitation: { ...sale.solicitation, due_at: "2026-03-04T08:00:00Z" } }, leaves: [rec(Meeting, { ...review, scheduled_for: "2026-03-03T09:00:00Z" })] } },
    ],
  },
};
