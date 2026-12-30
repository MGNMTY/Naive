// What 3.5.3.5 "Validate with strategy/business plans" writes. It adds the choices to the bid question that 3.5.3.3
// started, puts it to a person, and opens no other.
import { modify } from "../../../../../engine/program/acts.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { E3_5_3_5 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const sale: Opportunity = {
  id: "test-school-bread", title: "Daily bread for the test school", pipeline_stage: "qualified", source: "inbound", created: "2026-03-02",
  value: { amount: 900, currency: "USD", cadence: "monthly" }, note: "Two more test schools choose a baker by the end of 2026, and will ask this one whom it uses",
};
const goal: Goal = { id: "test-steady-orders", statement: "Have three test customers who order every week", kind: "venture", status: "active", due: "2026-12-31" };
const money: MoneySummary = { source: "records", as_of: "2026-03-01T00:00:00Z", window: { from: "2026-02-01", to: "2026-02-28" }, cash: { amount: 900000, currency: "USD" }, runway_months: 9 };
const agent = { kind: "agent" as const, id: "marketing-and-sales-agent" };
const reason = (claim: string, kind: "for" | "against"): NonNullable<DecisionRecord["reasons"]> => [{ claim, kind }];
/** The question as 3.5.3.3 leaves it: held back, with its reasons and no choices. */
const started: DecisionRecord = {
  id: "bid-or-not-test-school-bread", question: "We already chose to pursue this sale: Daily bread for the test school. Do we also bid on its formal request TEST-14, for all it asks and by the day it sets?",
  decides: { record: "opportunity", path: "sales/opportunities/test-school-bread.json" }, due: "2026-04-10T12:00:00Z", status: "deferred",
  reasons: reason("We already deliver before 7:00, and the test school asks for bread before 7:30.", "for"), provenance: { drafted_by: agent },
};

const saleAt = "sales/opportunities/test-school-bread.json", goalAt = "strategy/goals/test-steady-orders.json", moneyAt = "money/_summary.json", bidAt = "decisions/bid-or-not-test-school-bread.decision.json";
const usual = {
  fit: "We already deliver before 7:00, as it asks.", worth: "The sale is put at 900 USD a month.", cash: "Our cash is not short today.", cashAt: [moneyAt], goalAt: [goalAt],
  goal: "It would count toward the goal of three test customers who order every week.", without: "The goal of three test customers who order every week is left to other sales.",
};
/** Both choices, each with its case. What the work costs is not on record, so neither is recommended. */
const choices = (now: Partial<typeof usual> = {}): NonNullable<DecisionRecord["candidates"]> => {
  const c = { ...usual, ...now };
  return [
    { id: "bid", label: "Bid", why: `${c.fit} ${c.goal} ${c.worth} ${c.cash} What the work costs us is not on record, so nobody can say yet whether we can carry it.`, proposed_by: agent, evidence: [bidAt, saleAt, ...c.goalAt, ...c.cashAt] },
    { id: "do-not-bid", label: "Do not bid", why: `Our time and cash stay free for other work. ${c.without}`, proposed_by: agent, evidence: [saleAt, ...c.goalAt] },
  ];
};
const noGoal = { goal: "No goal is on record to hold it against.", without: "No goal is on record that this would set back.", goalAt: [] }, noMoney = { cash: "Our cash was not looked at, because nothing on record shows it.", cashAt: [] };
const outcomes: NonNullable<DecisionRecord["outcomes"]> = [{ id: "two-more-test-schools", projected: "The two test schools that ask this one whom it uses ask us for bread", by: "2026-12-31", measure: "A new sale on record from either school", result: "pending" }];
const ready: DecisionRecord = { ...started, status: "open", candidates: choices(), outcomes };
const now = (c: Partial<typeof usual>) => [rec(DecisionRecord, { ...ready, candidates: choices(c) })];
const settingUp = reason("Delivery before 7:00 is still being set up, and the test school asks for bread before 7:30.", "against");

export const specification: Specification = {
  activity: E3_5_3_5,
  says: "Checking a bid against our plans adds to the question of whether to bid the choices a person has, with the case for each from our goals and our cash, and what further work winning could open up, and then puts the question to a person; the review of the request (3.5.3.3) started that decision and gave its reasons, and no choice is recommended while nobody knows what the work costs.",
  inputs: [
    input(DecisionRecord, ["question", "reasons", "status", "candidates"], {
      missing: { answer: "wait", days: 3, says: "The review of the request starts this question from the same sale, so it waits for it and asks after 3 days. It never starts a second one." },
      notGoodEnough: { answer: "stop", when: "a person has already answered it, or has put it off after the choices were there", says: "The choice is theirs, so nothing is added to it and it is not put to them again." },
      changed: { answer: "start-again", says: "A new strength or weakness changes the case for a choice, so the choices are drawn up again while the question is open. One a person has put off since stays put off." },
      takenBack: { answer: "stop", says: "A withdrawn question needs no choices." },
    }),
    input(Opportunity, ["title", "value", "note", "pipeline_stage", "pursuit"], {
      missing: { answer: "stop", says: "With no sale on record there is no bid to hold against the plans." },
      notGoodEnough: { answer: "go-on", when: "nobody has said what the sale is worth", says: "The fit with our goals can still be judged, and the case says that the worth of the work is not on record." },
      changed: { answer: "start-again", says: "A larger or smaller contract changes the case, so the choices on an open question are drawn up again. An answered one is left alone." },
      takenBack: { answer: "stop", says: "When the sale is lost, or a person has turned it down, there is nothing left to bid for." },
    }),
    input(Goal, ["statement", "status"], {
      missing: { answer: "go-on", says: "The buyer's due day will not wait for us to set goals, so the case is made without one and says that no goal is on record." },
      notGoodEnough: { answer: "go-on", when: "the goal is only proposed", says: "The case may name it, and says that nobody has agreed it yet." },
      changed: { answer: "start-again", says: "Whether the work fits depends on what we aim for, so the choices on an open question are drawn up again." },
      takenBack: { answer: "go-on", says: "A dropped goal is left out of the case, as if it had never been set." },
    }),
    input(MoneySummary, ["cash", "runway_months", "as_of"], {
      missing: { answer: "go-on", says: "The fit with our goals can be judged without it, and the case says plainly that our cash was not looked at." },
      notGoodEnough: { answer: "go-on", when: "the figures are more than a month old", says: "An old balance is still a guide, so the case uses it and gives its date." },
      changed: { answer: "start-again", says: "If cash runs short, a bid we wanted may be one we cannot carry, so the choices on an open question are drawn up again." },
      takenBack: { answer: "go-on", says: "It is treated as if there were no summary, and the case says so." },
    }),
  ],
  writes: [writes(modify(DecisionRecord, ["candidates", "outcomes", "status"], { ids: ["bid-or-not"] }), DecisionRecord, {
    candidates: { by: "worker", from: ["opportunity.value", "decision-record.reasons[].claim", "goal.statement", "money-summary.cash", "money-summary.runway_months", "money-summary.as_of"], says: "To bid or not to bid, each with its case from the review, our goals and our cash. One is recommended only when nothing it rests on is unknown. A share or a sum is worked out when it is read and never written here." },
    outcomes: { by: "worker", from: ["opportunity.note"], says: "The further work winning could open up, with the day it should show and how we would know. Left out when nothing on record points to any." },
    status: { by: "code", from: [], says: "Moved from deferred, where 3.5.3.3 leaves it, to open once the choices are there. A question that has its choices and is deferred was put off by a person, so it stays as it is. Only a person answers it." },
  })],
  stillNeeds: [{ type: "forecast.opportunity", says: "Which sale a forecast is for, so that what the work is expected to cost and earn can be read and a choice can be recommended. It belongs to the forecast, which another part of the business keeps." }],
  closes: [
    "How the work fits our strategy and what we are good at",
    "What further work winning could open up",
  ],
  example: {
    business: [rec(DecisionRecord, started), rec(Opportunity, sale), rec(Goal, goal), rec(MoneySummary, money)],
    leaves: [rec(DecisionRecord, ready)],
    missing: [
      { input: DecisionRecord, set: null },
      { input: Opportunity, set: null },
      { input: Goal, set: null, leaves: now(noGoal) },
      { input: MoneySummary, set: null, leaves: now(noMoney) },
    ],
    notGoodEnough: [
      { input: DecisionRecord, set: { status: "decided", candidates: choices() } },
      { input: DecisionRecord, set: { status: "deferred", candidates: choices() } },
      { input: Opportunity, set: { value: undefined }, leaves: now({ worth: "What the sale is worth is not on record." }) },
      { input: Goal, set: { status: "proposed" }, leaves: now({ goal: "It would count toward the goal of three test customers who order every week, which nobody has agreed yet." }) },
      { input: MoneySummary, set: { as_of: "2026-01-15T00:00:00Z" }, leaves: now({ cash: "Our cash was not short on 2026-01-15, the last day on record." }) },
    ],
    changed: [
      { input: DecisionRecord, set: { status: "deferred" }, leaves: [rec(DecisionRecord, { ...ready, status: "deferred" })] },
      { input: DecisionRecord, set: { status: "open", reasons: settingUp }, leaves: [rec(DecisionRecord, { ...ready, reasons: settingUp, candidates: choices({ fit: "Delivery before 7:00, which it needs, is still being set up." }) })] },
      { input: Opportunity, set: { value: { amount: 500, currency: "USD", cadence: "monthly" } }, leaves: now({ worth: "The sale is put at 500 USD a month." }) },
      { input: Goal, set: { statement: "Have five test customers who order every week" }, leaves: now({ goal: "It would count toward the goal of five test customers who order every week.", without: "The goal of five test customers who order every week is left to other sales." }) },
      { input: MoneySummary, set: { cash: { amount: 60000, currency: "USD" }, runway_months: 1 }, leaves: now({ cash: "Our cash is short today." }) },
    ],
    takenBack: [
      { input: DecisionRecord, set: { status: "withdrawn" } },
      { input: Opportunity, set: { pipeline_stage: "lost" } },
      { input: Opportunity, set: { pursuit: { call: "decline" } } },
      { input: Goal, set: { status: "dropped" }, leaves: now(noGoal) },
      { input: MoneySummary, set: null, leaves: now(noMoney) },
    ],
  },
};
