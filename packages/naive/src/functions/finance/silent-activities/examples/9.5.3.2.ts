// 9.5.3.2: two months into a decided payroll tax plan, one saving lags behind it and one credit is partly claimed.
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Filing } from "../../../../records/types/filing.record.ts";
import { PayRun } from "../../../../records/types/pay-run.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { type Example, type Rec, type Result, rec } from "../example.ts";

const USED = "How much of each yearly limit each person has used", CREDIT = "The credit still left to use";
const usd = (value: number) => ({ value, currency: "USD" });
const line = (person: string, pay: number, transit: number, code: string | undefined = "transit") => ({
  person, gross: usd(pay + transit), net: usd(pay * 0.8 + transit),
  items: [{ kind: "earning" as const, code: "salary", description: "Test salary", amount: usd(pay) }, { kind: "earning" as const, ...(code ? { code } : {}), description: "Test transit pass", amount: usd(transit) }],
});
const lines = (transit: number) => [line("test-ana", 5000, transit), line("test-ben", 3000, transit)];
const run = (month: string): Rec => rec(PayRun, { id: `test-run-${month}`, status: "completed", period_start: `2026-${month}-01`, period_end: `2026-${month}-28`, pay_date: `2026-${month}-28`, currency: "USD", lines: lines(150), employer_tax_total: usd(800) });
const [first, second] = lines(150), unnamed = { ...first, items: [first!.items[0], { ...first!.items[1], code: undefined }] };
const limits = (most?: number) => [{ id: "transit", name: "Test transit passes, for each person in a year", ...(most ? { amount: usd(most) } : {}), basis: "Test tax rule 12" }];

const planned = (transit: number) => [
  { id: "transit", projected: `${transit} USD`, measure: "Payroll tax not owed on pay given as transit", by: "2026-12-31" },
  { id: "research-credit", projected: "1000 USD", measure: "The credit claimed on test form 8974", by: "2026-12-31" },
];
const RUNS = ["pay-run/test-run-01", "pay-run/test-run-02"], RETURN = ["filing/test-credit-return"];
type Outcome = ReturnType<typeof planned>[number] & { result?: "pending"; recorded_by?: string; recorded_at?: string; actual?: string; evidence?: string[] };
type Proposed = { answer: string; drafted_by: { kind: "agent" }; proposed_at: string };
const plan = (more: { outcomes: Outcome[]; proposed?: Proposed }): Rec => rec(DecisionRecord, {
  id: "payroll-tax-plan-2026", question: "Which lawful savings on Test payroll tax does the business use in 2026?", status: "decided", answer: "Give each person a test transit pass and claim the test research credit",
  decided_at: "2026-01-05T10:00:00Z", decided_by: "test-founder", provenance: { drafted_by: { kind: "agent" }, approved_by: "test-founder", approved_at: "2026-01-05T10:00:00Z", phase: "beachhead" }, ...more,
});
/** The plan as this activity leaves it: what each saving has brought, and the change it proposes where one lags. */
const followed = ({ aim = 600, saved = 60, claimed = 400, runs = RUNS, returns = RETURN, change = "Raise the test transit pass from 150 to 300 USD a month, which the limit of 3600 USD a year allows" } = {}): Rec => {
  const read = { result: "pending" as const, recorded_by: "9.5.3.2", recorded_at: "2026-03-02T00:00:00Z" }, [transit, credit] = planned(aim);
  return plan({
    outcomes: [{ ...transit!, ...read, actual: `${saved} USD`, evidence: runs }, { ...credit!, ...read, actual: `${claimed} USD`, evidence: returns }],
    proposed: { answer: `${change}. It has saved ${saved} USD, and the plan counts on ${aim} USD this year.`, drafted_by: { kind: "agent" }, proposed_at: "2026-03-02" },
  });
};
const used = (each: number) => ({ transit: { "test-ana": each, "test-ben": each } });
const then = (leaf: Rec, limitsUsed: unknown = used(300), left = 600): Result => ({ leaves: [leaf], says: { [USED]: limitsUsed, [CREDIT]: { "research-credit": left } } });

export const example: Example = {
  business: [
    plan({ outcomes: planned(600) }), run("01"), run("02"),
    rec(Filing, { id: "test-credit-return", status: "issued", title: "Test research credit for payroll tax", kind: "payroll-tax", authority: "Test Tax Office", form: "test form 8974", period_end: "2026-01-31", due: "2026-02-28", filed_on: "2026-02-20", filed_by: "test-founder", amount: usd(400) }),
    rec(Policy, { id: "test-benefits", status: "approved", title: "Test benefits policy", topic: "labour", purpose: "Say which benefits may be offered", scope: "Everyone who works here", owner: "test-founder", rules: [{ id: "everyone", text: "A benefit is offered to everyone or to nobody" }], limits: limits(3600), effective_from: "2026-01-01", review_date: "2027-01-01" }),
  ],
  then: then(followed()),
  missing: [DecisionRecord, PayRun, Filing, Policy].map((input) => ({ input, set: null })),
  notGoodEnough: [
    { input: DecisionRecord, set: { outcomes: planned(600).map((o) => ({ ...o, projected: "Some saving" })) }, when: "the plan gives no figure for what it expects" },
    { input: PayRun, set: { lines: [unnamed, second] }, when: "a line has no payroll code" },
    { input: Filing, set: { amount: undefined }, when: "the return does not say how much was claimed" },
    { input: Policy, set: { limits: limits() }, when: "the limit for the year is not written" },
  ],
  changed: [
    { input: DecisionRecord, set: { outcomes: planned(480) }, then: then(followed({ aim: 480 })) },
    { input: PayRun, set: { lines: lines(100) }, then: then(followed({ saved: 40, change: "Raise the test transit pass from 100 to 300 USD a month, which the limit of 3600 USD a year allows" }), used(200)) },
    { input: Filing, set: { amount: usd(500) }, then: then(followed({ claimed: 500 }), undefined, 500) },
    { input: Policy, set: { limits: limits(2400) }, then: then(followed({ change: "Raise the test transit pass from 150 to 200 USD a month, which the limit of 2400 USD a year allows" })) },
  ],
  takenBack: [
    { input: DecisionRecord, set: { status: "withdrawn" } },
    { input: PayRun, set: { status: "cancelled" }, then: then(followed({ saved: 0, runs: [], change: "Start the test transit pass at 300 USD a month, which the limit of 3600 USD a year allows" }), { transit: {} }) },
    { input: Filing, set: { status: "void" }, then: then(followed({ claimed: 0, returns: [] }), undefined, 1000) },
    { input: Policy, set: { status: "retired" } },
  ],
};
