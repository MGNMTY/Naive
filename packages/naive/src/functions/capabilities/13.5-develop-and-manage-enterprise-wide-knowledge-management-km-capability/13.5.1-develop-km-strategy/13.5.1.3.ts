// 13.5.1.3 "Develop funding models": what it does is agreed in ./writes.ts.

import { activity, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { ResearchSynthesis } from "../../../../records/types/research-synthesis.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestsFor } from "../../activity-parts.ts";
import { chosen, DECIDED, decision, governed, having, listOf, notHaving, show, wayChosen } from "./parts.ts";

export const prompts = {
  waysToPay: {
    id: "waysToPay",
    text: "Read the way of looking after knowledge that was chosen, what is paid for today and what was found out about how others pay. Give two or three ways to pay for this work, the one that costs no more money than today first. For each, give a short id in lower-case words joined by hyphens, a label that says what is given in money and in hours, and why it is in the running, with what it costs a month next to what is paid today. Give proposed_by the kind agent and the id capabilities-agent. Count only payments that have to do with keeping or finding what the business knows, and none that was cancelled. Say plainly when a cost is your estimate. When a finding is not checked, say that nobody has checked it yet. When there is no finding, use the business's own records alone and say nothing about others. Do not choose, because a person does.",
  },
  howOthersPay: {
    id: "howOthersPay",
    text: "Ask for a look at how businesses of the same size pay for keeping what they know: out of working hours, a tool, a person or something else, with where each finding comes from. Word it as one or two questions that fit the way that was chosen and what this business pays for today.",
  },
  lineInTheBudget: {
    id: "lineInTheBudget",
    text: "Ask for a line in the budget for keeping what the business knows, in the category knowledge. Say what the money keeps running and why it is asked for, what each way of paying costs a month next to what is paid today, and what it brings in, if anything. Say that the line is only added for the way a person chose. Compare it with what the budget holds. When the budget plans the bad case, say that its figures are what the business could still bear if things go badly. When there is no budget, say so. Count no payment that was cancelled, and take no figure from anywhere but what you are given.",
  },
} as const;

type Line = { readonly category: string; readonly period: string };
type Candidate = Readonly<Record<string, unknown>>;
const PAID_FOR = "how-keeping-knowledge-is-paid-for", OTHERS = "how-others-pay-for-keeping-knowledge", LINE = "keeping-what-we-know";
const MONTHS = { monthly: 1, quarterly: 3, annual: 12 } as const;
/** What a payment comes to in a month, or null for one that is made once or by use. */
const aMonth = (r: Rec): number | null => { const months = MONTHS[r.value["cadence"] as keyof typeof MONTHS]; return months ? Math.round(Number(r.value["amount"]) / months * 100) / 100 : null; };
/** What this function pays for, which is where the cost of keeping knowledge sits. */
const paid = (f: Facts): readonly Rec[] => notHaving(f, SpendRegister, "cancelled").filter((r) => r.value["function"] === "capabilities");
const stopped = (f: Facts): readonly Rec[] => having(f, SpendRegister, "cancelled").filter((r) => r.value["function"] === "capabilities");
const payments = (rs: readonly Rec[]) => show(rs, "purpose", "amount", "currency", "cadence").map((x, n) => ({ ...x, a_month: aMonth(rs[n]!) }));
/** The budgets that have not ended. */
const budgets = (f: Facts): readonly Rec[] => all(f, Budget).filter((r) => typeof r.value["end"] !== "string" || r.value["end"] >= f.today.slice(0, 7));
const linesOf = (r: Rec): readonly Line[] => listOf(r.value["lines"]);
const hasLine = (f: Facts): boolean => budgets(f).some((r) => linesOf(r).some((l) => l.category === "knowledge"));
/** The research that says it was made for this choice. */
const research = (f: Facts): readonly Rec[] => notHaving(f, ResearchSynthesis, "retired", "superseded").filter((r) => listOf(r.value["informs"]).includes(PAID_FOR));

const [listPays, choosePay] = decision({
  id: PAID_FOR, question: "How do we pay for looking after what we know?", title: "Set the ways to pay side by side", reads: [DecisionRecord], mayRead: [SpendRegister, ResearchSynthesis], ways: "candidates", prompt: prompts.waysToPay,
  inputs: (f) => ({
    way_chosen: chosen(f), paid_today: payments(paid(f)), cancelled: payments(stopped(f)),
    found_out: research(f).map((r) => ({ findings: r.value["findings"], checked: r.value["status"] === "approved" })),
  }),
  finish: (d) => ({ ...d, value: { ...d.value, candidates: listOf<Candidate>(d.value["candidates"]).map((c) => ({ ...c, proposed_by: { kind: "agent", id: "capabilities-agent" } })) } }),
  choose: "Choose how keeping knowledge is paid for",
  asks: { id: "payment", text: "Which way of paying do you choose, by its id? What made it better than the others, such as fairer, steadier or cheaper to run, and who decided it?" },
});

export const funding = activity({
  title: "Develop funding models",
  entry: wayChosen,
  exit: leftBehind("a person decided how keeping knowledge is paid for", [
    { record: DecisionRecord, which: (r) => r.id === PAID_FOR, fields: [...DECIDED, "candidates"] },
    { record: Request, which: requestsFor(ResearchSynthesis, OTHERS), fields: RAISED, unless: "somebody has looked at how others pay" },
    { record: Request, which: requestsFor(Budget, LINE), fields: RAISED, unless: "the budget has a line for knowledge" },
  ], [SpendRegister, Budget, ResearchSynthesis]),
  tasks: {
    "13.5.1.3.N1": listPays,
    "13.5.1.3.N2": choosePay,
    "13.5.1.3.N3": request({
      title: "Ask how others pay for it", from: "13.5.1.3", wants: ResearchSynthesis, subject: OTHERS, reads: [DecisionRecord], mayRead: [SpendRegister, ResearchSynthesis], prompt: prompts.howOthersPay,
      due: (f) => (research(f).length ? [] : [{ inputs: { way_chosen: chosen(f), paid_today: show(paid(f), "purpose") }, basis: [...basisOf(DecisionRecord, governed(f)), ...basisOf(SpendRegister, paid(f))] }]),
    }),
    "13.5.1.3.N4": request({
      title: "Ask for a line in the budget", from: "13.5.1.3", wants: Budget, subject: LINE, reads: [DecisionRecord], mayRead: [SpendRegister, Budget], prompt: prompts.lineInTheBudget,
      due: (f) => (hasLine(f) ? [] : [{
        inputs: {
          today: f.today, ways_to_pay: show(all(f, DecisionRecord).filter((r) => r.id === PAID_FOR), "candidates", "answer"), paid_today: payments(paid(f)), cancelled: payments(stopped(f)),
          budgets: budgets(f).map((r) => ({ title: r.value["title"], currency: r.value["currency"], plans_the: r.value["scenario"], lines: linesOf(r).filter((l) => l.period >= f.today.slice(0, 7)) })),
        },
        basis: [...basisOf(SpendRegister, paid(f)), ...basisOf(Budget, budgets(f))],
      }]),
    }),
  },
});
