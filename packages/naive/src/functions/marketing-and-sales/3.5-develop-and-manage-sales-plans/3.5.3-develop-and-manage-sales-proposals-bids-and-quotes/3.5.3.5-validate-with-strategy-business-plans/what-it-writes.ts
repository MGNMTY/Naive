// What 3.5.3.5 "Validate with strategy/business plans" is to write. It is specified and not built: the element still writes
// nothing. It adds the choices and what winning could lead to on the bid question that 3.5.3.3 opened, and opens no other.
import { modify } from "../../../../../engine/program/acts.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { E3_5_3_5 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const sale: Opportunity = {
  id: "test-school-bread", title: "Daily bread for the test school", pipeline_stage: "qualified", source: "inbound", created: "2026-03-02",
  value: { amount: 900, currency: "USD", cadence: "monthly" }, solicitation: { kind: "rfq", reference: "TEST-14", due_at: "2026-04-10T12:00:00Z" },
};
const goal: Goal = { id: "test-steady-orders", statement: "Have three test customers who order every week", kind: "venture", status: "active", due: "2026-12-31" };
const money: MoneySummary = { source: "records", as_of: "2026-03-01T00:00:00Z", window: { from: "2026-02-01", to: "2026-02-28" }, cash: { amount: 900000, currency: "USD" }, runway_months: 9 };
const question: DecisionRecord = {
  id: "bid-or-not-test-school-bread", question: "Do we bid for this work: Daily bread for the test school?", decides: { record: "opportunity", path: "sales/opportunities/test-school-bread.json" },
  due: "2026-04-10T12:00:00Z", status: "open", reasons: [{ claim: "We already deliver before 7:00, and the test school asks for bread before 7:30.", kind: "for" }],
  provenance: { drafted_by: { kind: "agent", id: "marketing-and-sales-agent" } },
};

type Candidate = NonNullable<DecisionRecord["candidates"]>[number];
const by: Candidate["proposed_by"] = { kind: "agent", id: "marketing-and-sales-agent" };
const saleAt = "sales/opportunities/test-school-bread.json", goalAt = "strategy/goals/test-steady-orders.json", moneyAt = "money/_summary.json";
const bid = (why: string, evidence: string[]): Candidate => ({ id: "bid", label: "Bid", why, proposed_by: by, evidence });
const no = (why: string, evidence: string[]): Candidate => ({ id: "do-not-bid", label: "Do not bid", why, proposed_by: by, evidence });
const candidates: Candidate[] = [
  bid("Recommended. A school that orders every day serves the goal of three weekly customers, and the cash on hand can carry the flour until the school pays.", [saleAt, goalAt, moneyAt]),
  no("It keeps the mornings free for the test shop, and leaves the goal of weekly customers to other sales.", [goalAt]),
];
const onMoneyAlone: Candidate[] = [
  bid("Recommended. The cash on hand can carry the flour until the school pays. No goal is on record to hold the work against.", [saleAt, moneyAt]),
  no("It keeps the mornings free for the test shop.", [saleAt]),
];
const onGoalsAlone: Candidate[] = [
  bid("Recommended. A school that orders every day serves the goal of three weekly customers. Whether our cash can carry the work until the school pays is not known.", [saleAt, goalAt]),
  no("It keeps the mornings free for the test shop, and leaves the goal of weekly customers to other sales.", [goalAt]),
];
const shortOfCash: Candidate[] = [
  bid("It serves the goal of three weekly customers, but the cash on hand may not last until the school pays.", [saleAt, goalAt, moneyAt]),
  no("Recommended. The cash on hand may not carry the flour until the school pays, and a bid we win and cannot supply would cost us the customer.", [goalAt, moneyAt]),
];
const outcomes: NonNullable<DecisionRecord["outcomes"]> = [{ id: "second-test-school", projected: "A second test school asks us for bread", by: "2026-12-31", measure: "A new sale on record from a school", result: "pending" }];
const ready: DecisionRecord = { ...question, candidates, outcomes };

export const specification: Specification = {
  activity: E3_5_3_5,
  says: "Checking a bid against our plans adds to the open question of whether to bid the choices a person has, with the case for each from our goals and our cash and the one recommended, and what further work winning could open up; the review of the request (3.5.3.3) opened that decision and gave its reasons, and a person answers it there.",
  inputs: [
    input(DecisionRecord, ["question", "reasons", "status"], {
      missing: { answer: "wait", days: 3, says: "The review of the request opens this question from the same sale, so it waits for it and asks after 3 days. It never opens a second one." },
      notGoodEnough: { answer: "stop", when: "a person has already answered it", says: "The choice is made, so nothing is added to it afterwards." },
      changed: { answer: "start-again", says: "A new strength or weakness can change which choice is recommended, so the choices are drawn up again while the question is open." },
      takenBack: { answer: "stop", says: "A withdrawn question needs no choices." },
    }),
    input(Opportunity, ["title", "value", "solicitation", "pipeline_stage"], {
      missing: { answer: "stop", says: "With no sale on record there is no bid to hold against the plans." },
      notGoodEnough: { answer: "go-on", when: "nobody has said what the sale is worth", says: "The fit with our goals can still be judged, and the case says that the worth of the work is not known." },
      changed: { answer: "start-again", says: "A larger or smaller contract can change what our cash can carry, so the choices on an open question are drawn up again. An answered one is left alone." },
      takenBack: { answer: "stop", says: "When the sale is lost there is nothing left to bid for." },
    }),
    input(Goal, ["statement", "status", "due"], {
      missing: { answer: "go-on", says: "The buyer's due day will not wait for us to set goals, so the case rests on cash alone and says that no goal is on record." },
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
  writes: [writes(modify(DecisionRecord, ["candidates", "outcomes"], { ids: ["bid-or-not"] }), DecisionRecord, {
    candidates: { by: "worker", from: ["opportunity.value", "decision-record.reasons[].claim", "goal.statement", "money-summary.cash", "money-summary.runway_months"], says: "To bid or not to bid, each with its case from our goals and our cash. The one recommended says so. A share or a sum is worked out when it is read and never written here." },
    outcomes: { by: "worker", from: ["opportunity.title", "goal.statement"], says: "The further work winning could open up, with the day it should show and how we would know." },
  })],
  stillNeeds: [{ type: "forecast.opportunity", says: "What the work is expected to cost and earn, and what that assumes." }],
  closes: [
    "How the work fits our strategy and what we are good at",
    "What further work winning could open up",
    "The recommendation to bid or not, and who approved it",
  ],
  example: {
    business: [rec(DecisionRecord, question), rec(Opportunity, sale), rec(Goal, goal), rec(MoneySummary, money)],
    leaves: [rec(DecisionRecord, ready)],
    missing: [
      { input: DecisionRecord, set: null },
      { input: Opportunity, set: null },
      { input: Goal, set: null, leaves: [rec(DecisionRecord, { ...ready, candidates: onMoneyAlone })] },
      { input: MoneySummary, set: null, leaves: [rec(DecisionRecord, { ...ready, candidates: onGoalsAlone })] },
    ],
    notGoodEnough: [{ input: DecisionRecord, set: { status: "decided", answer: "Bid", decided_by: "Test Person", decided_at: "2026-03-20T09:00:00Z" } }],
    changed: [{ input: MoneySummary, set: { cash: { amount: 60000, currency: "USD" }, runway_months: 1 }, leaves: [rec(DecisionRecord, { ...ready, candidates: shortOfCash })] }],
    takenBack: [
      { input: Opportunity, set: { pipeline_stage: "lost" } },
      { input: Goal, set: { status: "dropped" }, leaves: [rec(DecisionRecord, { ...ready, candidates: onMoneyAlone })] },
    ],
  },
};
