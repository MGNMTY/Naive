// What 3.5.3.10 "Conduct profitability analysis" is to write. It is specified and not built: the element still writes
// nothing. It opens the question of whether a quote may go out, and 3.5.3.12 completes it. The margin is never stored.
import { create } from "../../../../../engine/program/acts.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { Quote } from "../../../../../records/types/quote.record.ts";
import { Profitability } from "../../../../shared/owed.ts";
import { E3_5_3_10 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const lines: Quote["lines"] = [{ id: "loaves", description: "Test loaves, each school day for a month", quantity: 400, unit_price: { value: 2, currency: "USD" }, amount: { value: 800, currency: "USD" } }];
const quote: Quote = {
  id: "test-school-1", status: "draft", direction: "issued", party: "test-school", opportunity: "test-school-bread", issue_date: "2026-03-10", valid_until: "2026-04-30", lines,
  total: { value: 800, currency: "USD" }, terms: "Paid 60 days after each month", assumptions: [{ kind: "assumption", text: "One delivery each school day" }],
};
const money: MoneySummary = { source: "records", as_of: "2026-03-01T00:00:00Z", window: { from: "2026-02-01", to: "2026-02-28" }, cash: { amount: 900000, currency: "USD" }, runway_months: 9 };

type Candidate = NonNullable<DecisionRecord["candidates"]>[number];
const quoteAt = "sales/quotes/test-school-1.json", moneyAt = "money/_summary.json";
const choice = (id: string, label: string, why: string, evidence: string[]): Candidate => ({ id, label, why, proposed_by: { kind: "agent", id: "marketing-and-sales-agent" }, evidence });
const change = choice("change-first", "Change the price or the work, then ask again", "Being paid sooner, or for fewer deliveries, would leave less of our own money in the work.", [quoteAt]);
const withdraw = choice("withdraw", "Do not send it", "It frees the mornings, and gives up a customer who would order every day.", [quoteAt]);
const candidates: Candidate[] = [choice("send-as-priced", "Send it at this price", "Recommended. The cash on hand can pay for the flour during the 60 days before the school pays. What the work costs us is not known yet, so the margin is still to be checked.", [quoteAt, moneyAt]), change, withdraw];
const cashUnknown: Candidate[] = [choice("send-as-priced", "Send it at this price", "The school pays 60 days after each month, and nothing on record says whether our cash can carry that. What the work costs us is not known either.", [quoteAt]), { ...change, why: `Recommended. ${change.why ?? ""}` }, withdraw];
const paidSooner: Candidate[] = [choice("send-as-priced", "Send it at this price", "Recommended. The school pays on delivery, so little of our own money is in the work. What the work costs us is not known yet, so the margin is still to be checked.", [quoteAt, moneyAt]), { ...change, why: "Fewer deliveries would leave less of our own money in the work." }, withdraw];
const question: DecisionRecord = {
  id: "issue-quote-test-school-1", question: "May quote test-school-1 go to the customer?", decides: { record: "quote", path: quoteAt }, status: "open", candidates,
  provenance: { drafted_by: { kind: "agent", id: "marketing-and-sales-agent" } },
};

export const specification: Specification = {
  activity: E3_5_3_10,
  says: "Looking at the profit in a quote opens one question for a person, whether the quote may go out, with the choices to send it at this price, change the price or the work, or not send it, and the case for each; the margin is worked out when it is read, and managing the approval (3.5.3.12) adds the reasons and who decides to the same decision.",
  inputs: [
    input(Quote, ["id", "direction", "status", "lines", "total", "terms", "assumptions"], {
      missing: { answer: "stop", says: "With no quote there is no price to judge. It starts when one of our own quotes is written, and never for a quote we received." },
      notGoodEnough: { answer: "ask-its-maker", days: 2, when: "the quote has no total or a line with no price", says: "Whether it pays cannot be judged without the whole price, so whoever prices the work (3.5.3.9) is asked for it." },
      changed: { answer: "start-again", says: "A new price or new terms change the case, so the choices on an open question are drawn up again. An answer a person gave stays with the quote they saw, and a revised quote gets its own question beside it." },
      takenBack: { answer: "stop", says: "A quote that is void will not go out, so there is nothing to ask." },
    }),
    input(MoneySummary, ["cash", "runway_months", "as_of"], {
      missing: { answer: "go-on", says: "The price and the terms can still be weighed, and the case says plainly that our cash was not looked at." },
      notGoodEnough: { answer: "go-on", when: "the figures are more than a month old", says: "An old balance is still a guide, so the case uses it and gives its date." },
      changed: { answer: "start-again", says: "If cash runs short, terms we could carry may be ones we cannot, so the choices on an open question are drawn up again." },
      takenBack: { answer: "go-on", says: "It is treated as if there were no summary, and the case says so." },
    }),
  ],
  notYet: [{ input: Profitability, meanwhile: "Nobody can read what the work costs yet, so the case rests on the price, the terms and the cash, and says that the margin is not known." }],
  writes: [writes(create(DecisionRecord, "id", { ids: ["issue-quote"] }), DecisionRecord, {
    question: { by: "code", from: ["quote.id"], says: "Always the same question, whether this quote may go to the customer." },
    decides: { by: "code", from: ["quote.id"], says: "The quote the question is about." },
    candidates: { by: "worker", from: ["quote.lines[].amount", "quote.total", "quote.terms", "quote.assumptions[].text", "money-summary.cash", "money-summary.runway_months"], says: "Send it at this price, change the price or the work, or do not send it, each with its case. The one recommended says so. No margin or other sum is written." },
    status: { by: "code", from: [], says: "Open. Only a person answers it." },
    provenance: { by: "code", from: [], says: "That an agent drafted the wording." },
  })],
  closes: ["The recommendation: bid at this price, change the price or scope, or withdraw, with the reasons"],
  example: {
    business: [rec(Quote, quote), rec(MoneySummary, money)],
    leaves: [rec(DecisionRecord, question)],
    missing: [
      { input: Quote, set: null },
      { input: MoneySummary, set: null, leaves: [rec(DecisionRecord, { ...question, candidates: cashUnknown })] },
    ],
    notGoodEnough: [{ input: Quote, set: { total: undefined } }],
    changed: [{ input: Quote, set: { terms: "Paid on delivery" }, leaves: [rec(DecisionRecord, { ...question, candidates: paidSooner })] }],
    takenBack: [{ input: Quote, set: { status: "void" } }],
  },
};
