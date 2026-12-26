// What 3.5.3.10 "Conduct profitability analysis" is to write. It is specified and not built: the element still writes
// nothing. It starts the question of whether a quote may go out, and 3.5.3.12 puts it to a person. No margin is stored.
import { create } from "../../../../../engine/program/acts.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { Quote } from "../../../../../records/types/quote.record.ts";
import { Profitability } from "../../../../shared/owed.ts";
import { E3_5_3_10 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const quote: Quote = {
  id: "test-school-1", status: "draft", direction: "issued", party: "test-school", opportunity: "test-school-bread", issue_date: "2026-03-02", valid_until: "2026-04-30",
  lines: [{ id: "loaves", description: "Test loaves, each school day for a month", quantity: 400, unit_price: { value: 2, currency: "USD" }, amount: { value: 800, currency: "USD" } }],
  total: { value: 800, currency: "USD" }, terms: "Paid 60 days after each month", assumptions: [{ kind: "assumption", text: "One delivery each school day" }],
};
/** A price somebody gave us is no quote of ours, so nothing is asked about it. */
const received: Quote = { ...quote, id: "test-flour-1", direction: "received", party: "test-mill", opportunity: undefined, lines: [{ id: "flour", description: "Test flour", quantity: 10 }] };
const money: MoneySummary = { source: "records", as_of: "2026-03-01T00:00:00Z", window: { from: "2026-02-01", to: "2026-02-28" }, cash: { amount: 900000, currency: "USD" }, runway_months: 9 };

const quoteAt = "sales/quotes/test-school-1.json", moneyAt = "money/_summary.json", agent = { kind: "agent" as const, id: "marketing-and-sales-agent" };
const cost = "What the work costs us is not on record, so nobody can say yet whether this price pays.", later = "The test school pays 60 days after each month, so we pay for the work until then.";
/** The three choices, each with its case. What the work costs is not on record, so none is recommended. */
const choices = (cash: string, looked = true, terms = later, sooner = "Being paid sooner, or fewer deliveries, would leave less of our own money in the work."): NonNullable<DecisionRecord["candidates"]> => [
  { id: "send-as-priced", label: "Send it at this price", why: `The price is 800 USD. ${terms} ${cash} ${cost}`, proposed_by: agent, evidence: looked ? [quoteAt, moneyAt] : [quoteAt] },
  { id: "change-first", label: "Change the price or the work, then ask again", why: sooner, proposed_by: agent, evidence: [quoteAt] },
  { id: "withdraw", label: "Do not send it", why: "None of our own money goes into the work, and we give up what the quote would bring in.", proposed_by: agent, evidence: [quoteAt] },
];
const fine = "Our cash is not short today.", unseen = "Our cash was not looked at, because nothing on record shows it.";
const question: DecisionRecord = {
  id: "issue-quote-test-school-1", question: "May quote test-school-1 go to the customer?", decides: { record: "quote", path: quoteAt }, status: "deferred", candidates: choices(fine), provenance: { drafted_by: agent },
};
const now = (candidates: DecisionRecord["candidates"]) => [rec(DecisionRecord, { ...question, candidates })];
/** The choice that fits once the terms are other ones, beside the one a person made. */
const onDelivery = { id: "send-as-priced-2026-03-23", label: "Send it at this price, now that the test school pays on delivery", why: `The price is 800 USD. The test school pays on delivery and no longer 60 days after each month. ${fine} ${cost}`, proposed_by: agent, evidence: [quoteAt, moneyAt] };
const answer = { status: "decided" as const, answer: "send-as-priced", decided_by: "Test Person", decided_at: "2026-03-20T09:00:00Z", provenance: { drafted_by: agent, approved_by: "Test Person", approved_at: "2026-03-20T09:00:00Z" } };

export const specification: Specification = {
  activity: E3_5_3_10,
  says: "Looking at the profit in a quote starts one question, whether the quote may go out, with the choices to send it at this price, change the price or the work, or not send it, and the case for each; the margin is worked out when it is read, no choice is recommended while nobody knows what the work costs, and the question is held back until managing the approval (3.5.3.12) has added the reviewers' verdict and who decides, and puts it to them.",
  inputs: [
    input(Quote, ["id", "direction", "status", "lines", "total", "terms", "assumptions"], {
      missing: { answer: "stop", says: "With no quote there is no price to judge. It starts when one of our own quotes is written, and never for a quote we received." },
      notGoodEnough: { answer: "ask-its-maker", days: 2, when: "the quote has no total or a line with no price", says: "Whether it pays cannot be judged without the whole price, so whoever prices the work (3.5.3.9) is asked for it." },
      changed: { answer: "start-again", says: "A new price or new terms change the case, so the choices are drawn up again until a person has answered. An answer stays with the quote they saw, and a new answer waits beside it for them to approve." },
      takenBack: { answer: "stop", says: "A quote that is void will not go out, so there is nothing to ask." },
    }),
    input(MoneySummary, ["cash", "runway_months", "as_of"], {
      missing: { answer: "go-on", says: "The price and the terms can still be weighed, and the case says plainly that our cash was not looked at." },
      notGoodEnough: { answer: "go-on", when: "the figures are more than a month old", says: "An old balance is still a guide, so the case uses it and gives its date." },
      changed: { answer: "start-again", says: "If cash runs short, terms we could carry may be ones we cannot, so the choices are drawn up again until a person has answered." },
      takenBack: { answer: "go-on", says: "It is treated as if there were no summary, and the case says so." },
    }),
  ],
  notYet: [{ input: Profitability, meanwhile: "Nobody can read what the work costs yet, so the case rests on the price, the terms and the cash, says that the cost is not on record, and recommends nothing." }],
  writes: [writes(create(DecisionRecord, "id", { ids: ["issue-quote"] }), DecisionRecord, {
    id: { by: "code", from: ["quote.id"], says: "It starts with issue-quote, then the quote, so each quote is asked about once and 3.5.3.12 finds the same question." },
    question: { by: "code", from: ["quote.id"], says: "Always the same question, whether this quote may go to the customer." },
    decides: { by: "code", from: ["quote.id"], says: "The quote the question is about." },
    candidates: { by: "worker", from: ["quote.total", "quote.terms", "quote.assumptions[].text", "money-summary.cash", "money-summary.runway_months", "money-summary.as_of"], says: "Send it at this price, change the price or the work, or do not send it, each with its case. One is recommended only when nothing it rests on is unknown. No margin or other sum is written." },
    status: { by: "code", from: [], says: "Deferred, so nobody is asked before the review is in. 3.5.3.12 moves it to open and owns it from then on, and this activity never sets it again." },
    provenance: { by: "code", from: [], says: "That an agent drafted the wording." },
  }, {
    fields: ["candidates"], until: "a person has answered the question",
    after: { field: "proposed", says: "The answer stands for the quote the person saw. When the price or the terms change after it, a new choice that fits is added to the candidates, with the day at the end of its id, and that id waits here for a person to approve or not. When a choice that is there already fits, its id waits." },
  })],
  stillNeeds: [{ type: "forecast.opportunity", says: "Which sale a forecast is for, so that what the work is expected to cost and earn can be read and a choice can be recommended. Finance owns the forecast." }],
  closes: [],
  example: {
    business: [rec(Quote, quote), rec(Quote, received), rec(MoneySummary, money)],
    leaves: [rec(DecisionRecord, question)],
    missing: [
      { input: Quote, set: null },
      { input: MoneySummary, set: null, leaves: now(choices(unseen, false)) },
    ],
    notGoodEnough: [
      { input: Quote, set: { total: undefined } },
      { input: MoneySummary, set: { as_of: "2026-01-15T00:00:00Z" }, leaves: now(choices("Our cash was not short on 2026-01-15, the last day on record.")) },
    ],
    changed: [
      { input: Quote, set: { terms: "Paid on delivery" }, leaves: now(choices(fine, true, "The test school pays on delivery, so little of our own money is in the work.", "Fewer deliveries would leave less of our own money in the work.")) },
      { input: MoneySummary, set: { cash: { amount: 60000, currency: "USD" }, runway_months: 1 }, leaves: now(choices("Our cash is short today.")) },
    ],
    takenBack: [
      { input: Quote, set: { status: "void" } },
      { input: MoneySummary, set: null, leaves: now(choices(unseen, false)) },
    ],
    answered: [{ record: DecisionRecord, set: answer, then: {
      input: Quote, set: { terms: "Paid on delivery" }, now: "2026-03-23T09:00:00Z",
      leaves: [rec(DecisionRecord, { ...question, ...answer, candidates: [...choices(fine), onDelivery], proposed: { answer: onDelivery.id, drafted_by: agent } })],
    } }],
  },
};
