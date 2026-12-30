// capabilities 13.4.2.9 "Identify budget/roles": whether to spend on a change and its roles, what it may cost and bring
// back, and the money asked for before it is spent. It does what ./writes.ts says of it.

import { create, modify, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, allOf, both, task, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { all, basisOf, leftBehind, RAISED, requestInTheirWords, requestsFor, stillToSay } from "../../activity-parts.ts";
import { budgets, changes, changeUnderWay, isChange, list, oneForEach, show, someReady, text } from "./change.ts";

export const prompts = {
  spendOrNot: {
    id: "spendOrNot",
    text: "In options, list what the business could do about the money for this change, each in one or two plain sentences: spend on all of it, do it with the people there are, and do nothing. In each, say how the work would be done and what follows if a role the change needs stays empty. A role whose status is open or planned is held by nobody. When every role is filled, let no option hold pay for a new role. When you are given no roles, cover the change alone and say that no new role was counted. Say what is planned already in the months the change runs, with the figure from the budget. When you are given no budget, say that no plan of the money was read. State no price the records do not hold. Do not say which is best, because a person chooses.",
  },
} as const;

type Money = { readonly value?: number; readonly currency?: string; readonly source?: string };
const money = (r: Rec, field: string): Money => { const v = r.value[field]; return typeof v === "object" && v !== null ? v : {}; };
/** Whether a change has cost more than it may, in the same currency. A person says first whether to stop or to ask for more. */
const isOver = (c: Rec): boolean => {
  const may = money(c, "budget"), spent = money(c, "cost_to_date");
  return may.value !== undefined && spent.value !== undefined && may.currency === spent.currency && spent.value > may.value;
};
const withinMoney = (f: Facts): readonly Rec[] => changes(f).filter((c) => !isOver(c));
const SPENDING = "spending-on", MONEY = "a-change-and-its-roles";
const isDecided = (f: Facts, change: Rec): boolean => all(f, DecisionRecord).some((d) => d.id === `${SPENDING}-${change.id}` && d.value["status"] === "decided");
/** The change with the budget its money comes from named, once there is one. */
const drawnFrom = (r: Rec, f: Facts) => { const plan = budgets(f)[0]; return plan ? { budget: { ...money(r, "budget"), source: `${placeOf(Budget)}/${plan.id}` } } : {}; };

export const spending = activity({
  title: "Identify budget/roles",
  entry: both(
    changeUnderWay,
    someReady(`${placeOf(Project)} holds a change that has not cost more than it may`, [Project], withinMoney),
    { says: `${placeOf(Budget)} holds the plan the business works to (scenario base), or nothing yet`, reads: [placeOf(Budget)], holds: (f) => !all(f, Budget).length || budgets(f).length > 0 },
  ),
  exit: allOf(
    leftBehind("a person decided whether to spend on the change, and it says what it may cost", [
      { record: DecisionRecord, which: (r) => r.id.startsWith(`${SPENDING}-`), fields: ["id", "question", "options", "assigned_to", "answer", "reasons", "decided_by", "decided_at", "status"] },
      {
        record: Project, which: isChange, fields: ["budget"], unless: "nobody said what the change may cost",
        wrong: (r) => (money(r, "budget").source !== undefined && !list(r, "benefits").length ? "has no benefits, so nothing says what is expected back for the money" : null),
      },
      { record: Request, which: requestsFor(Budget, MONEY), fields: RAISED, unless: "no money has to be found" },
    ], [Budget, TeamPlan]),
    oneForEach(DecisionRecord, withinMoney, (id) => `${SPENDING}-${id}`),
  ),
  tasks: {
    "13.4.2.9.N1": leaving(task.worker.generate({
      title: "List what could be done about the money", act: create(DecisionRecord, "id", { ids: [`${SPENDING}-`] }), reads: [Project], mayRead: [Budget, TeamPlan], prompt: prompts.spendOrNot, fills: ["options"],
      each: (f) => withinMoney(f).map((c) => {
        const id = `${SPENDING}-${c.id}`;
        return {
          about: id, fixed: { id, question: "Do we spend this on the change and the roles it brings?", assigned_to: text(c, "sponsor"), status: "open" },
          inputs: { change: show([c], "name", "purpose", "deliverables", "starts", "ends", "budget", "cost_to_date"), roles: all(f, TeamPlan).flatMap((t) => list(t, "roles")), budgets: show(budgets(f), "currency", "lines") },
        };
      }),
    }), ["answer", "reasons", "decided_by"]),
    "13.4.2.9.N2": task.person({
      title: "Decide whether to spend on the change", act: create(DecisionRecord, "id", { ids: [`${SPENDING}-`] }), reads: [Project], mayRead: [Budget, TeamPlan],
      only: stillToSay([`${SPENDING}-`], ["answer", "reasons", "decided_by"]), asks: { id: "spend", text: "Which of these do you choose? What speaks for it, what would you have to give up, and who approved the spending?" },
      fill: ["answer", "reasons", "decided_by"], confirm: (_r, f) => ({ status: "decided", decided_at: f.today }),
    }),
    "13.4.2.9.N3": task.person({
      title: "Say what the change may cost and bring back", act: modify(Project, ["budget", "benefits"]), reads: [Project], mayRead: [Budget, DecisionRecord],
      asks: { id: "cost", text: "How much may this change cost in all? Say 0 when it may cost nothing. What do you expect back for the money, such as a saving or more sales, and by when? Add it to what the change should already bring. When the change says already what it may cost, you can say no to leave both as they stand." },
      only: (r, f) => withinMoney(f).some((c) => c.id === r.id) && isDecided(f, r), fill: ["budget", "benefits"], confirm: (r, f) => drawnFrom(r, f),
    }),
    ...Object.fromEntries(requestInTheirWords({
      title: "Prepare the ask for the money", from: "13.4.2.9", wants: Budget, subject: MONEY, reads: [Project], mayRead: [Budget, TeamPlan],
      question: { id: "find", text: "Does money have to be found for this change? If so, what is it for and why, how much in each month, and which part is pay for a new role? Say no when none has to be found." },
      due: (f) => withinMoney(f).map((c) => ({ of: c.id, basis: [...basisOf(Project, [c]), ...basisOf(Budget, budgets(f)), ...basisOf(TeamPlan, all(f, TeamPlan))] })),
    }).map((t, n) => [`13.4.2.9.N${4 + n}`, t])),
  },
});
