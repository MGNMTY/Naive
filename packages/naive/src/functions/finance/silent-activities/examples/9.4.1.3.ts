// 9.4.1.3: two proposed projects. Nobody has decided on the press, so the question is opened. A person approved the van, so
// Finance asks the owner of projects to open it with what was agreed.
import { requestIdFor } from "../../../../engine/program/request-id.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const LEAVES = "What an approval would leave of the money set aside";
const usd = (value: number) => ({ value, currency: "USD" });
const PROJECTS = {
  "test-press": { name: "Test press", purpose: "Press test parts in house", starts: "2026-05-01", ends: "2027-12-31", amount: 12000, metric: "test-parts-a-day", what: "More test parts made each day", target: 40 },
  "test-van": { name: "Test van", purpose: "Deliver test benches without a carrier", starts: "2026-04-01", ends: "2026-12-31", amount: 8000, metric: "test-deliveries-a-week", what: "More test deliveries each week", target: 10 },
} as const;
type Id = keyof typeof PROJECTS;
const project = (id: Id): Rec => { const p = PROJECTS[id]; return rec(Project, { id, name: p.name, kind: "capital", purpose: p.purpose, status: "proposed", budget: usd(p.amount), starts: p.starts, ends: p.ends, sponsor: "test-founder", benefits: [{ what: p.what, metric: p.metric, target: p.target }] }); };
const lines = (amount: number) => [{ period: "2027", measure: "income", amount: usd(amount), source: "Three test buyers asked for parts" }];
const forecast = rec(Forecast, { id: "test-press-case", project: "test-press", status: "approved", kind: "sales", scenario: "base", period_start: "2027-01-01", period_end: "2027-12-31", currency: "USD", assumptions: ["The test press runs four days a week"], lines: lines(18000) });
const set_aside = (amount: number) => [{ category: "equipment", period: "2026-05", kind: "spend" as const, amount, source: "The test yearly plan", project: "test-press" }];
const budget = rec(Budget, { id: "test-budget-2026", title: "Test budget 2026", currency: "USD", scenario: "base", start: "2026-01", end: "2026-12", opening_cash: { amount: 40000, as_of: "2026-01-01", source: "The test bank" }, lines: set_aside(15000) });
const limits = (value: number) => [{ id: "large-spending", name: "Most that may be spent without the founder", amount: usd(value) }];
const policy = rec(Policy, { id: "test-investment-policy", status: "approved", title: "Test investment policy", topic: "budget", purpose: "Say who agrees to large spending", scope: "Every project", owner: "test-founder", rules: [{ id: "case", text: "A project over the limit shows what it would bring back" }], limits: limits(5000), effective_from: "2026-01-01", review_date: "2027-01-01" });
const decides = (id: Id) => ({ record: "project", path: `capabilities/projects/${id}.json` });
const agreed = rec(DecisionRecord, { id: "test-van-agreed", question: "Should the business put 8000 USD into Test van?", decides: decides("test-van"), status: "decided", answer: "Approve 8000 USD", decided_at: "2026-02-20T10:00:00Z", decided_by: "test-founder" });

type Reason = readonly [claim: string, kind: "for" | "against" | "context", ref: string];
const EARNS: Reason = ["The forecast expects 18000 USD of income in 2027 if the press runs four days a week", "for", "forecast/test-press-case"], HELD: Reason = ["The budget sets 15000 USD aside for it in May 2026", "for", "budget/test-budget-2026"], RULE: Reason = ["The policy asks the founder about anything over 5000 USD", "context", "policy/test-investment-policy"];
const question = (id: Id, reasons: readonly Reason[], amount: number = PROJECTS[id].amount, income: number | null = 18000): Rec => {
  const p = PROJECTS[id], by = p.ends;
  return rec(DecisionRecord, {
    id: `invest-${id}`, question: `Should the business put ${amount} USD into ${p.name}?`, decides: decides(id), class: "spend-money", due: `${p.starts}T00:00:00Z`, status: "open", options: [`Approve ${amount} USD`, "Approve a smaller amount, and say how much", "Put it off", "Refuse"],
    reasons: reasons.map(([claim, kind, ref]) => ({ claim, kind, citations: [{ ref }] })), provenance: { drafted_by: { kind: "agent" } },
    outcomes: [{ id: "benefit-1", projected: `${p.what}, to reach ${p.target}`, by, measure: p.metric }, ...(income === null ? [] : [{ id: "money", projected: `${income} USD of income, as the forecast expects`, by }])],
  });
};
const open = (id: Id, answer: string, decision: string): Rec => rec(Request, { id: requestIdFor(Project, { type: Project, id }), wants: "project", about: `Open the project ${PROJECTS[id].name}, starting on ${PROJECTS[id].starts}. What was agreed: ${answer}.`, from: "9.4.1.3", basis: [`project/${id}`, `decision-record/${decision}`], raised: "2026-03-02", status: "requested" });
const VAN = "test-van-agreed", PRESS = "invest-test-press", van = open("test-van", "Approve 8000 USD", VAN), press = question("test-press", [EARNS, HELD, RULE]);
const left = (leaves: readonly Rec[], amount: number | null = 3000) => ({ leaves, says: { [LEAVES]: amount === null ? null : { "test-press": amount } } });
const noBudget = left([question("test-press", [EARNS, ["No budget sets money aside for it", "against", "project/test-press"], RULE]), van], null);
const noPolicy = left([question("test-press", [EARNS, HELD]), van]);
const higherLimit = { set: { limits: limits(10000) }, then: left([question("test-press", [EARNS, HELD, ["The policy asks the founder about anything over 10000 USD", "context", "policy/test-investment-policy"]]), van]) };
const lessAgreed = { set: { status: "decided", answer: "Approve a smaller amount, 6000 USD", decided_at: "2026-03-04T10:00:00Z" } } as const;

export const example: Example = {
  business: [project("test-press"), project("test-van"), forecast, budget, policy, agreed],
  then: left([press, van]),
  missing: [
    { input: Project, set: null },
    { input: Forecast, set: null },
    { input: Budget, set: null, then: noBudget },
    { input: Policy, set: null, then: noPolicy },
    { input: DecisionRecord, set: null, then: left([press, question("test-van", [["It would deliver test benches without a carrier", "for", "project/test-van"], ["Nobody has forecast what it would save", "against", "project/test-van"], RULE], 8000, null)]) },
  ],
  notGoodEnough: [
    { input: Project, set: { budget: undefined }, when: "the proposal does not say how much it asks for" },
    { input: Forecast, set: { lines: [{ period: "2027", measure: "income", amount: usd(18000) }] }, when: "a figure rests on nothing" },
    { input: Budget, set: { lines: [{ category: "equipment", period: "2026-05", kind: "spend", amount: 15000, source: "The test yearly plan" }] }, when: "no line says which project it pays for" },
    { input: Policy, set: { limits: undefined }, when: "the policy sets no limit", then: noPolicy },
    { input: DecisionRecord, set: { answer: null }, when: "the decision is closed and holds no answer", then: left([press]) },
  ],
  changed: [
    { input: Project, set: { budget: usd(14000) }, then: left([question("test-press", [EARNS, HELD, RULE], 14000), van], 1000) },
    { input: Forecast, set: { lines: lines(9000) }, then: left([question("test-press", [["The forecast expects only 9000 USD of income in 2027", "against", "forecast/test-press-case"], HELD, RULE], 12000, 9000), van]) },
    { input: Budget, set: { lines: set_aside(11000) }, then: left([question("test-press", [EARNS, ["The budget sets only 11000 USD aside for it", "against", "budget/test-budget-2026"], RULE]), van], -1000) },
    { input: Policy, ...higherLimit },
    // Less is agreed for the van, so its open request says the new amount. The question on the press is still open.
    { input: DecisionRecord, set: lessAgreed.set, then: left([open("test-van", lessAgreed.set.answer, VAN)]) },
  ],
  takenBack: [
    { input: Project, set: { status: "cancelled" } },
    { input: Forecast, set: { status: "retired" } },
    { input: Budget, set: null, then: noBudget },
    { input: Policy, set: { status: "retired" }, then: noPolicy },
    { input: DecisionRecord, set: { status: "withdrawn" }, then: left([press]) },
  ],
  answered: [
    // The answer stands under the new limit, and now that it is given the project can be opened.
    {
      record: DecisionRecord, set: { status: "decided", answer: "Approve 12000 USD", decided_at: "2026-03-03T10:00:00Z", decided_by: "test-founder", provenance: { drafted_by: { kind: "agent" }, approved_by: "test-founder", approved_at: "2026-03-03T10:00:00Z", phase: "beachhead" } },
      input: Policy, change: higherLimit.set, leaves: [open("test-press", "Approve 12000 USD", PRESS)],
    },
    // The approved request for the van stands. It names the decision, where its owner reads the newer answer.
    { record: Request, set: { status: "approved" }, input: DecisionRecord, change: lessAgreed.set, leaves: [press] },
  ],
};
