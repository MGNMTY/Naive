// finance 9.5.3 "Manage and process payroll taxes". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_5_3 } from "./element.ts";
import { modify, placeOf } from "../../../../engine/program/acts.ts";
import { activity, process, task, unchecked, unwritten, type Check } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../handles.ts";
import type { RecordHandle } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Filing } from "../../../../records/types/filing.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { PayRun } from "../../../../records/types/pay-run.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { TaxRegistration } from "../../../../records/types/tax-registration.record.ts";
import { agrees, metWith, oneOrEach } from "../../figures-and-words.ts";
import { notPut, questionTasks } from "../../open-questions.ts";
import { lacksNothing, nobodyMade, readerOf, whileNoneIsReady } from "../../records-of-a-run.ts";
import { notAsked, requestTasks } from "../../standing-requests.ts";
import { peoplePaid, monthByMonth, returnsDue, returnWanted, statements, statementsLack, stillOwed, type Return } from "./returns.ts";
import { creditLeft, followed, followedPlans, followLacks, limitsUsed, nothingToPlan, overLimit, planLacks, planToMake, plansToMend, planWithNoDate, proposalFault, runsStillComing, yearWithNoPlan } from "./tax-plan.ts";

const SAVINGS = [
  "You are given the benefits the business may offer (savings), its rules on them, its payroll taxes, and the pay runs. Code has worked out what each benefit would save.",
  "Write one candidate for each benefit, with the benefit's id as its id. Its label is the benefit's name in a few words. Its why says who may have it and up to what amount for each person in a year, from the rules and the limits.",
  "Write two or three reasons a founder can check. One is what employer payroll tax has come to so far and its rate; when the runs give no total, say that it is worked out from the pay at the rate. One is what speaks against: what the rule each limit rests on does to a benefit above it. Say for each reason whether it is for, against or context, and cite only files you were given.",
  "The schema asks who proposed each candidate. Write kind agent there: code writes the rest.",
  "Give every amount and rate under must_say exactly as it is written there. Never write another amount, a rule of law you were not given, or advice on which one to choose.",
];
/** What a model is told and what a person is asked, by what it is for. */
export const prompts = {
  openPlan: { id: "payroll-tax-plan", text: ["Draw up the question of which lawful savings on payroll tax the business uses this year, for a person to answer.", ...SAVINGS].join("\n") },
  planAgain: { id: "payroll-tax-plan-again", text: ["This open question on payroll tax no longer says what the records say. Bring its candidates and reasons up to date. Keep every word of it that still holds, and change only what does not.", ...SAVINGS].join("\n") },
  mendPlan: {
    id: "payroll-tax-plan-change",
    text: ["The business decided on a payroll tax plan, and a benefit in it has saved less so far than the plan counts on. Write the answer you propose in its place, in proposed.answer. A person decides whether to take it.",
      "Say in one sentence what to change: how much of the benefit to give each person a month from now on, from what they are given now, and which yearly limit allows it. In a second sentence say what it has saved so far, as \"saved\" and the amount, and what the plan counts on this year.",
      "Give everything under \"must say\" word for word. The only other amounts you may write are under \"may also say\". Never go over the yearly limit, never bring in a benefit that is not in the plan, and never promise a saving."].join("\n"),
  },
};

const PLANS = "payroll-tax-plan-", plans = readerOf(DecisionRecord, PLANS);
const PLAN_READS = [PayRun, Policy, TaxRegistration, Obligation] as const, FOLLOW_READS = [PayRun, Filing, Policy] as const;
/** The words of a change a model proposed, whatever else it wrote beside them. */
const answerOf = (v: Readonly<Record<string, unknown>>): string => { const p = v["proposed"]; return typeof p === "object" && p !== null && "answer" in p && typeof p.answer === "string" ? p.answer : ""; };
const check = (says: string, reads: readonly RecordHandle[], answer: Check["check"]): Check => ({ says, reads: reads.map(placeOf), check: answer });

export const program = process(e9_5_3, {
  title: "Manage and process payroll taxes",
  activities: {
    "9.5.3.1": activity({
      title: "Develop tax plan",
      entry: lacksNothing("the pay so far, this year's limits, the rates and the dates of elections are known", PLAN_READS, (f) => { const none = nobodyMade(f, ...PLAN_READS); return none.length ? none : planLacks(f); }),
      exit: check("a person is asked which savings to use, and the question says what the records say", [...PLAN_READS, DecisionRecord], (f) => {
        if (nothingToPlan(f)) return { ok: true, why: "no payroll tax registration is active, so there is nothing to plan" };
        const left = [...notPut(planToMake(f)), ...planWithNoDate(f).map((d) => `${d.id} still has a date nothing calls for`)];
        return left.length ? { ok: false, why: left.join("; ") } : metWith({ "The payroll tax the year would cost with no plan": yearWithNoPlan(f) });
      }),
      tasks: {
        ...questionTasks({
          from: "9.5.3.1", title: "Ask which savings on payroll tax to use", ids: PLANS, reads: PLAN_READS, mayRead: [], words: ["candidates", "reasons"], settles: ["question", "due", "outcomes"],
          prompts: { open: prompts.openPlan, again: prompts.planAgain }, questions: planToMake,
          finish: (_q, d) => ({ candidates: (d.candidates ?? []).map(({ id, label, why }) => ({ id, label, ...(why === undefined ? {} : { why }), proposed_by: { kind: "agent", id: "9.5.3.1" } })) }),
        }),
        "9.5.3.1.N3": task.code.compute({ title: "Take a date nothing calls for off the open question", act: modify(DecisionRecord, ["due"], { ids: [PLANS] }), reads: PLAN_READS, mayRead: [DecisionRecord], compute: planWithNoDate }),
      },
    }),
    "9.5.3.2": activity({
      title: "Manage tax plan",
      entry: lacksNothing("a plan is decided that says what each saving is to bring, and the runs, returns and limits it is read from are complete", [DecisionRecord, ...FOLLOW_READS],
        (f) => { const none = nobodyMade(f, ...FOLLOW_READS), lacks = followLacks(f); return [...none, ...lacks]; }),
      exit: check("each saving of the plan says what it has brought, and a change is proposed where one lags", [DecisionRecord, ...FOLLOW_READS], (f) => {
        const undrafted = f.undrafted?.get("9.5.3.2.N2"), late = plansToMend(f);
        if (late.length && undrafted !== undefined) return { ok: false, why: `no change to ${late.map((x) => x.plan.id).join(" and ")} could be proposed: ${undrafted}` };
        // A change to a plan a person decided waits as a draft for a person, and an exit check sees only what is live.
        const waiting = followedPlans(f).filter((d) => !agrees(d, followed(f, d)) || late.some((x) => x.plan.id === d.id)).map((d) => `what ${d.id} has saved waits for a person to accept it`);
        return metWith({ "How much of each yearly limit each person has used": limitsUsed(f), "The credit still left to use": creditLeft(f) }, [...waiting, ...overLimit(f), ...runsStillComing(f)]);
      }),
      tasks: {
        "9.5.3.2.N1": task.code.compute({
          title: "Write what each saving has brought so far", act: modify(DecisionRecord, ["outcomes", "proposed"], { ids: [PLANS] }), reads: [DecisionRecord, ...FOLLOW_READS],
          compute: (f) => followedPlans(f).map((d) => ({ id: d.id, value: followed(f, d) })),
        }),
        "9.5.3.2.N2": task.worker.generate({
          title: "Propose a change where a saving lags", act: modify(DecisionRecord, ["proposed"], { ids: [PLANS] }), reads: [DecisionRecord, ...FOLLOW_READS], fills: ["id", "proposed"], prompt: prompts.mendPlan,
          each: (f) => plansToMend(f).map(({ plan: { proposed: _old, ...plan }, inputs }) => ({ about: plan.id, fixed: plan, inputs })),
          refuse: (r, f) => { const plan = plans(f).find((d) => d.id === r.id)?.value; return plan ? proposalFault(f, plan, answerOf(r.value)) : null; },
          finish: (r, f) => ({ ...r, value: { ...r.value, proposed: { answer: answerOf(r.value), drafted_by: { kind: "agent" }, proposed_at: f.today } } }),
        }),
      },
    }),
    "9.5.3.3": activity({
      title: "Calculate and pay applicable payroll taxes",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.5.3.4": activity({
      title: "Produce and distribute employee annual tax statements",
      entry: lacksNothing("last year's runs are complete, every line says which taxes count it, and the names and numbers are the ones the authority holds", [PayRun, People, TaxRegistration, Obligation],
        (f) => { const none = nobodyMade(f, PayRun, People, TaxRegistration); return none.length ? none : statementsLack(f); }),
      exit: check("the figures of everyone's statement are worked out", [PayRun, People, TaxRegistration, Obligation], (f) => metWith({ "Each person's pay that counts for each tax, the tax held back and the benefits reported, for the year": statements(f) })),
      tasks: {},
    }),
    "9.5.3.5": activity({
      title: "File regulatory payroll tax forms",
      entry: lacksNothing("the runs and payments of the period that ended last are known, and so is what the return is filed under and by when", [PayRun, Payment, TaxRegistration, Obligation],
        (f) => { const none = nobodyMade(f, PayRun, Payment, TaxRegistration); return none.length ? none : whileNoneIsReady(returnsDue(f), "no tax registration as an employer is recorded"); }),
      exit: check("somebody is asked to sign and file each return that is due", [PayRun, Payment, TaxRegistration, Obligation, Request], (f) => {
        const { ready, waits } = returnsDue(f), left = notAsked(f, "9.5.3.5", ready.map((r) => returnWanted(f, r))), each = <T>(of: (_r: Return) => T): unknown => oneOrEach(Object.fromEntries(ready.map((r) => [r.reg.id, of(r)])));
        return left.length ? { ok: false, why: left.join("; ") } : metWith({
          "How many people were paid in the period": each(peoplePaid), "What is still owed for the period after the payments made": each((r) => stillOwed(f, r)), "The tax owed month by month": each((r) => monthByMonth(f, r)),
        }, waits);
      }),
      tasks: requestTasks({ from: "9.5.3.5", first: 1, title: "Ask for the payroll tax return to be signed and filed", types: [Filing], reads: [PayRun, Payment, TaxRegistration], mayRead: [Obligation], wants: (f) => returnsDue(f).ready.map((r) => returnWanted(f, r)) }),
    }),
  },
  // A clock starts this and no record does: programs of Strategy write what it reads and write decisions and requests too, so a record would start both with no order between them (check-programs, B15 AE-1 and AE-3).
  triggers: [{ kind: "schedule", every: "weekly" }],
  requires: { meetings: [E9_1_1] },
  writes: [Budget],
});
