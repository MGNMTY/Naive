// 13.6.1.3 "Develop content management funding models": how much is spent on content, on what, and what comes of it.

import { modify, placeOf } from "../../../../engine/program/acts.ts";
import { activity, both, task, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestsFor } from "../../activity-parts.ts";
import { CONTENT_WORK, contentProject, decided, decision, listOf, paidNow, settled, show, strategy, type Way } from "./content-parts.ts";

export const prompts = {
  waysToPay: {
    id: "waysToPay",
    text: "Read what the content is for, the work to be done and what is paid today. List the ways to pay for that work this year. One is always to spend nothing more, with the id nothing-more. Give each a short id in small letters and hyphens, a label that says what is paid and how much, and as why what it covers, what it leaves undone, and for the one you would prefer, that it is preferred and why. Set proposed_by to the kind agent. When a price is not on record, say that it is a guess and what it rests on. When nothing is on record as paid today, say so. A line whose status is cancel-requested is about to end, so do not carry it into the year.",
  },
  contentBudget: {
    id: "contentBudget",
    text: "Ask for the budget lines for the work on content. Say what the money is for and the trouble it ends, and what each part costs and in which month: people, tools, storage and training, with what is paid already. Keep to the way that was approved. When nothing is on record as paid today, say so and ask for it to be found out. A line whose status is cancel-requested is about to end, so say that it is not carried into the year. Say nothing for a part when the records show none.",
  },
  contentRisk: {
    id: "contentRisk",
    text: "The work on content has not started, so paying for it can still be weighed. Ask for the risks to be put on record: what could go wrong if the money is spent, and what could go wrong if it is not. Rest on what the content is for, the purpose of the work and the way that was approved.",
  },
} as const;

const MONEY = "money-for-content-", NOTHING_MORE = "nothing-more";
const moneyId = (f: Facts): string => `${MONEY}${f.today.slice(0, 4)}`;
const money = (f: Facts): Rec | undefined => all(f, DecisionRecord).find((r) => r.id === moneyId(f) && r.value["status"] === "decided");
/** The way a person approved, whole. */
const approved = (f: Facts) => listOf<Way>(money(f), "candidates").find((w) => w.id === money(f)?.value["answer"]);
const planned: Guard = { says: `${placeOf(Project)} holds the content project, not called off`, reads: [placeOf(Project)], holds: (f) => contentProject(f).length > 0 };

const [ways, approve] = decision({
  title: "List the ways to pay for the work on content", begins: MONEY, id: moneyId, question: "How much do we spend on our content this year, and on what?", ways: "candidates", always: NOTHING_MORE,
  reads: [DecisionRecord, Project], mayRead: [SpendRegister], prompt: prompts.waysToPay,
  inputs: (f) => ({
    today: f.today, content_is_for: strategy(f)[0]?.value["answer"], project: show(contentProject(f), "purpose", "deliverables", "starts", "ends"),
    paid_today: show(paidNow(f), "vendor", "purpose", "amount", "currency", "cadence", "status"),
  }),
  asks: { id: "money", text: "Which of these do you approve, by its id, what speaks for it and what against, and who approved the money?" },
});

export const funding = activity({
  title: "Develop content management funding models",
  entry: both(settled, planned),
  exit: leftBehind("a person decided how much is spent on content and on what", [
    { record: DecisionRecord, which: (r, f) => r.id === moneyId(f), fields: decided("candidates") },
    { record: Request, which: requestsFor(Budget, "content-work"), fields: RAISED, unless: "the project has an amount set for it" },
    { record: Request, which: requestsFor(Risk, "paying-for-content-work"), fields: RAISED, unless: "the work has started" },
  ], [SpendRegister]),
  tasks: {
    "13.6.1.3.N1": ways,
    "13.6.1.3.N2": approve,
    "13.6.1.3.N3": task.person({
      title: "Say what the business gets for the money", act: modify(Project, ["benefits"], { ids: [CONTENT_WORK] }), reads: [Project, DecisionRecord],
      asks: { id: "benefits", text: "What do you expect to get for this money, and which figure would show it? Say no when you expect nothing you could show." },
      only: (r, f) => approved(f) !== undefined && approved(f)?.id !== NOTHING_MORE && contentProject(f).some((p) => p.id === r.id), fill: ["benefits"], confirm: {},
    }),
    "13.6.1.3.N4": request({
      title: "Ask for the budget lines", from: "13.6.1.3", wants: Budget, subject: "content-work", reads: [Project, DecisionRecord], mayRead: [SpendRegister], prompt: prompts.contentBudget,
      due: (f) => contentProject(f).filter((p) => p.value["budget"] === undefined).map((p) => ({
        inputs: { today: f.today, approved: approved(f), project: show([p], "purpose", "deliverables", "starts", "ends"), paid_today: show(paidNow(f), "vendor", "purpose", "amount", "currency", "cadence", "status") },
        basis: [...basisOf(Project, [p]), ...basisOf(SpendRegister, paidNow(f))],
      })),
    }),
    "13.6.1.3.N5": request({
      title: "Ask for the risks of paying and of not paying", from: "13.6.1.3", wants: Risk, subject: "paying-for-content-work", reads: [DecisionRecord, Project], prompt: prompts.contentRisk,
      due: (f) => contentProject(f).filter((p) => p.value["status"] === "proposed").map((p) => ({
        inputs: { content_is_for: strategy(f)[0]?.value["answer"], approved: approved(f), project: show([p], "purpose", "deliverables") }, basis: [...basisOf(DecisionRecord, strategy(f)), ...basisOf(Project, [p])],
      })),
    }),
  },
});
