// capabilities 13.2.1 "Manage portfolio". packages/naive/importers/generate-programs.ts wrote its skeleton from the element
// tree (B15, EE-340); its guards, checks, tasks and prompts are written here by pull request.
//
// 13.2.1.1 and 13.2.1.2 do what ./writes.ts says of them. 13.2.1.3 is not written yet.

import { e13_2_1 } from "./element.ts";
import { create, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, changed, process, task, unchecked, unwritten, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { OrgUnit } from "../../../../records/types/org-unit.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { StrategicInitiative } from "../../../../records/types/strategic-initiative.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestsFor, stillToSay } from "../../activity-parts.ts";

/** The prompts this program sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  waysToSpend: {
    id: "waysToSpend",
    text: "Read the goals, the big moves already chosen and the budget. Write two or three ways this business could share its project money and time between growing, keeping things running and what the law asks for. Say in each what it leaves undone. A move whose status is not active is not going on, so leave it out. When there is no budget, share out hours and not money. When the budget is over, say that its figures are last year's. Do not say which way is best, because a person chooses.",
  },
  whatProjectsAreFor: {
    id: "whatProjectsAreFor",
    text: "Ask for one goal that says what all the projects together are for. Name the goal of the business it sits under, and say what the projects should have brought and by when, as far as the records say it. A move whose status is not active is not going on, so leave it out.",
  },
  limitsOnProjects: {
    id: "limitsOnProjects",
    text: "Ask for a policy on projects. Say what counts as a project and what is daily work, the share of the money each kind of project may take, and the hours a month projects may take from the people there are. When there is no budget, give the limits in days and hours alone. When the budget is over, say that the sums rest on last year's. When nobody's hours are known, ask how many hours a month can be spared and give no figure. State no limit as already agreed.",
  },
  moneyForProjects: {
    id: "moneyForProjects",
    text: "The budget that runs today has no line for projects. Ask for one line a month in the category projects: from which month, how much, and what the figure rests on, such as the money set aside for a big move. A move whose status is not active is not going on, so set no money aside for it. When no active move names a sum, ask how much a month it can be and give no figure. Say so when there is no budget yet, or when the last one is over.",
  },
  waysToDecide: {
    id: "waysToDecide",
    text: "Read which projects the business pays for, who works here and the money set aside for projects. Write two or more ways to say yes to a project, from one person who decides everything to each person deciding up to a sum. When one person works here, or nobody is on record, that person decides alone, so write ways that differ in when they decide. When no money is set aside for projects, give the limits in days of work and not as sums. Do not say which way is best, because a person chooses.",
  },
  rulesForProjects: {
    id: "rulesForProjects",
    text: "Ask for a policy on starting, changing and stopping projects. Say what the rules are for, which projects come under them, and how far cost, dates or scope may move before a project comes back for a decision. When no money is set aside for projects, give the limits in days and as a share of each project's own cost, and not as sums. State no limit as already agreed.",
  },
  whoMayDecide: {
    id: "whoMayDecide",
    text: "Several people work here. Ask for the rights to decide on projects: who may start, change, pause and stop one, up to what sum, and what only the founder may decide. When no money is set aside for projects, give the limit in days of work. Name only people and roles you are given.",
  },
  whoSitsTogether: {
    id: "whoSitsTogether",
    text: "Several people work here. Ask for the group that decides on projects together: who sits on it and who leads it. Name only people and roles you are given.",
  },
} as const;

const GOALS = placeOf(Goal), DECISIONS = placeOf(DecisionRecord);
const show = (rs: readonly Rec[], ...fields: readonly string[]) => rs.map((r) => Object.fromEntries(["id", ...fields].flatMap((k) => (r.value[k] === undefined ? [] : [[k, r.value[k]]]))));
const active = (f: Facts, type: typeof Goal | typeof StrategicInitiative): readonly Rec[] => all(f, type).filter((r) => r.value["status"] === "active");

/** What the projects have to serve: the goals of the business that stand, or every goal that stands when none is the business's own. */
const aims = (f: Facts): readonly Rec[] => { const live = active(f, Goal), own = live.filter((r) => r.value["kind"] === "venture"); return own.length ? own : live; };
const standing: Guard = { says: `${GOALS} holds a goal that is active, which says what the projects are for now`, reads: [GOALS], holds: (f) => aims(f).length > 0 };

type Line = { readonly category: string; readonly period: string; readonly kind: string; readonly amount: number };
type Months = { readonly currency?: string; readonly start: string; readonly end: string; readonly scenario?: string; readonly lines?: readonly Line[] };
const months = (r: Rec): Months => r.value as Months;
/** The budget that runs today, on the plan the business works to. */
const running = (f: Facts): Rec | undefined => all(f, Budget).find((r) => { const b = months(r), now = f.today.slice(0, 7); return (b.scenario ?? "base") === "base" && b.start <= now && now <= b.end; });
/** The budget that runs today, or the last one that ended when none does. */
const lastBudget = (f: Facts): Rec | undefined => running(f)
  ?? all(f, Budget).filter((r) => (months(r).scenario ?? "base") === "base" && months(r).end < f.today.slice(0, 7)).toSorted((a, b) => (months(a).end < months(b).end ? 1 : -1))[0];
const forProjects = (r: Rec | undefined): readonly Line[] => (r ? months(r).lines ?? [] : []).filter((l) => l.category === "projects" && l.kind === "spend");
const plain = (ls: readonly Line[]) => ls.map(({ category, period, kind, amount }) => ({ category, period, kind, amount }));
/** A budget as the model is shown it, or null when there is none. */
const money = (f: Facts) => { const r = lastBudget(f); return r ? { currency: months(r).currency, start: months(r).start, end: months(r).end, over: running(f) === undefined, lines: plain(months(r).lines ?? []) } : null; };
const budgetBasis = (r: Rec | undefined): readonly string[] => (r ? basisOf(Budget, [r]) : []);

type Person = { readonly id: string; readonly name: string; readonly role: string; readonly hours_per_week?: number };
const people = (f: Facts): readonly Person[] => all(f, People).flatMap((r) => (Array.isArray(r.value["people"]) ? r.value["people"] as readonly Person[] : []));
const several = (f: Facts): boolean => people(f).length > 1;

/** The decision 13.2.1.1 leaves, and what it is asked as, by which it is known when somebody wrote it under another id. */
const PAID_FOR = "which-projects-we-pay-for", PAID_FOR_QUESTION = "Which kinds of project do we pay for, and which do we turn away?";
const paidFor = (f: Facts): Rec | undefined => all(f, DecisionRecord).find((r) => (r.id === PAID_FOR || r.value["question"] === PAID_FOR_QUESTION) && r.value["status"] === "decided");
const chosen: Guard = { says: `${DECISIONS} holds the decision on which projects are paid for, and a person has answered it`, reads: [DECISIONS], holds: (f) => paidFor(f) !== undefined };
const REACHED = "promised-benefits-reached", HOW_DECIDED = "how-projects-start-and-stop", WITHIN = "projects-within-limits", REVIEW = "review-all-projects";
/** The budget that runs today when it sets money aside for projects. Without such a line it says nothing of how large a project may be. */
const setAside = (f: Facts): Rec | undefined => { const r = running(f); return forProjects(r).length ? r : undefined; };
/** The money for projects as the model is shown it. Where there is no line for it, the categories there are show that somebody looked. */
const projectMoney = (f: Facts) => { const r = running(f); return r ? { currency: months(r).currency, set_aside_for_projects: plain(forProjects(r)), other_categories: [...new Set((months(r).lines ?? []).map((l) => l.category))].filter((c) => c !== "projects") } : null; };
/** What the words about who decides are written from, and the records they rest on. */
const deciding = (f: Facts) => { const d = paidFor(f); return { inputs: { decision: d ? { id: d.id, answer: d.value["answer"] } : null, people: people(f).map(({ id, role }) => ({ id, role })), budget: projectMoney(f) }, on: d ? basisOf(DecisionRecord, [d]) : [] }; };

const decided = ["id", "question", "options", "answer", "reasons", "decided_by", "decided_at", "status"];

export const program = process(e13_2_1, {
  title: "Manage portfolio",
  activities: {
    "13.2.1.1": activity({
      title: "Establish portfolio strategy",
      entry: standing,
      exit: leftBehind("a person decided which kinds of project are paid for, one measure says whether projects bring what they promised, and the limits are asked for", [
        { record: DecisionRecord, which: (r) => r.id === PAID_FOR, fields: decided },
        { record: Metric, which: (r) => r.id === REACHED, fields: ["id", "name", "information_need", "kind", "entity", "attribute", "unit", "measurement_function", "goal", "target", "owner"] },
        { record: Request, which: requestsFor(Goal, "what-projects-are-for"), fields: RAISED, unless: "a goal under a larger one says what the projects are for" },
        { record: Request, which: requestsFor(Policy, "which-projects-are-paid-for"), fields: RAISED },
        { record: Request, which: requestsFor(Budget, "money-for-projects"), fields: RAISED, unless: "the budget that runs today has a line for projects" },
      ], [StrategicInitiative, Budget, People]),
      tasks: {
        "13.2.1.1.N1": leaving(task.worker.generate({
          title: "List the ways to share the project money and time", act: create(DecisionRecord, "id", { ids: [PAID_FOR] }), reads: [Goal], mayRead: [StrategicInitiative, Budget],
          prompt: prompts.waysToSpend, fills: ["options"],
          each: (f) => [{ about: PAID_FOR, inputs: { goals: show(aims(f), "statement"), moves: show(all(f, StrategicInitiative), "name", "status"), budget: money(f) }, fixed: { id: PAID_FOR, question: PAID_FOR_QUESTION, status: "open" } }],
        }), ["answer", "reasons", "decided_by"]),
        "13.2.1.1.N2": task.person({
          title: "Choose which kinds of project to pay for", act: create(DecisionRecord, "id", { ids: [PAID_FOR] }), reads: [Goal], mayRead: [StrategicInitiative, Budget],
          only: stillToSay([PAID_FOR], ["answer", "reasons", "decided_by"]), asks: { id: "paidFor", text: "Which of these do you choose, and what will you say no to because of it? Why does it serve the goal better than the others, what do you give up, and who decided it?" },
          fill: ["answer", "reasons", "decided_by"], confirm: (_r, f) => ({ status: "decided", decided_at: f.today }),
        }),
        "13.2.1.1.N3": leaving(task.code.compute({
          title: "Define the measure of whether projects bring what they promised", act: create(Metric, "id", { ids: [REACHED] }), reads: [Goal],
          compute: (f) => aims(f).slice(0, 1).map((g) => ({ id: REACHED, value: {
            id: REACHED, name: "Promised benefits reached", information_need: "Do our projects bring what they promised when we agreed to pay for them?", kind: "indicator", entity: "project", attribute: "promised benefit reached by its date", unit: "percent",
            measurement_function: "benefits whose figure reached its target by its date, over all benefits whose date has passed", goal: g.id,
          } })),
        }), ["target", "owner"]),
        "13.2.1.1.N4": task.person({
          title: "Say how many promises must come true, and who watches it", act: create(Metric, "id", { ids: [REACHED] }), reads: [Goal],
          only: stillToSay([REACHED], ["target", "owner"]), asks: { id: "reached", text: "Out of ten things your projects promise, how many must come true for the spending to be right? And who looks at this and says so when projects do not pay off?" }, fill: ["target", "owner"], confirm: {},
        }),
        "13.2.1.1.N5": request({
          title: "Ask for a goal the projects serve", from: "13.2.1.1", wants: Goal, subject: "what-projects-are-for", reads: [Goal], mayRead: [StrategicInitiative], prompt: prompts.whatProjectsAreFor,
          due: (f) => (active(f, Goal).some((g) => g.value["parent"] !== undefined) ? []
            : [{ inputs: { goals: show(aims(f), "statement"), moves: show(all(f, StrategicInitiative), "name", "serves", "status") }, basis: [...basisOf(Goal, aims(f)), ...basisOf(StrategicInitiative, active(f, StrategicInitiative))] }]),
        }),
        "13.2.1.1.N6": request({
          title: "Ask for the limits on projects", from: "13.2.1.1", wants: Policy, subject: "which-projects-are-paid-for", reads: [Goal], mayRead: [Budget, People], prompt: prompts.limitsOnProjects,
          due: (f) => [{
            inputs: { goals: show(aims(f), "statement"), budget: money(f), people: people(f).map(({ role, hours_per_week }) => ({ role, hours_per_week })) },
            basis: [...basisOf(Goal, aims(f)), ...budgetBasis(lastBudget(f)), ...(people(f).some((p) => p.hours_per_week !== undefined) ? basisOf(People, all(f, People)) : [])],
          }],
        }),
        "13.2.1.1.N7": request({
          title: "Ask for a line of money for projects", from: "13.2.1.1", wants: Budget, subject: "money-for-projects", reads: [Goal], mayRead: [Budget, StrategicInitiative], prompt: prompts.moneyForProjects,
          due: (f) => (forProjects(running(f)).length ? []
            : [{ inputs: { today: f.today, budget: money(f), moves: show(all(f, StrategicInitiative), "name", "status", "budget") }, basis: [...budgetBasis(lastBudget(f)), ...basisOf(StrategicInitiative, active(f, StrategicInitiative))] }]),
        }),
      },
    }),
    "13.2.1.2": activity({
      title: "Define portfolio governance",
      entry: chosen,
      exit: leftBehind("a person decided how projects are started and stopped, one short review is written down, and the limits are asked for", [
        { record: DecisionRecord, which: (r) => r.id === HOW_DECIDED, fields: decided },
        { record: Metric, which: (r) => r.id === WITHIN, fields: ["id", "name", "information_need", "kind", "entity", "attribute", "unit", "measurement_function", "target", "decision_criteria", "owner"], unless: "a person does not want the measure" },
        { record: Process, which: (r) => r.id === REVIEW, fields: ["id", "name", "purpose", "trigger", "owner", "inputs", "steps", "outputs", "status"] },
        { record: Request, which: requestsFor(Policy, "starting-and-stopping-projects"), fields: RAISED },
        { record: Request, which: requestsFor(DecisionRights, "starting-and-stopping-projects"), fields: RAISED, unless: "one person decides alone" },
        { record: Request, which: requestsFor(OrgUnit, "deciding-on-projects"), fields: RAISED, unless: "one person decides alone" },
      ], [Budget, People]),
      tasks: {
        "13.2.1.2.N1": leaving(task.worker.generate({
          title: "List the ways to say yes to a project", act: create(DecisionRecord, "id", { ids: [HOW_DECIDED] }), reads: [DecisionRecord], mayRead: [People, Budget],
          prompt: prompts.waysToDecide, fills: ["options"],
          each: (f) => [{ about: HOW_DECIDED, inputs: deciding(f).inputs, fixed: { id: HOW_DECIDED, question: "Who says yes to a project, and what brings it back for another look?", status: "open" } }],
        }), ["answer", "reasons", "decided_by"]),
        "13.2.1.2.N2": task.person({
          title: "Choose who says yes to a project", act: create(DecisionRecord, "id", { ids: [HOW_DECIDED] }), reads: [DecisionRecord], mayRead: [People, Budget],
          only: stillToSay([HOW_DECIDED], ["answer", "reasons", "decided_by"]), asks: { id: "howDecided", text: "Which of these do you choose? What went wrong before, or could go wrong, that this prevents? And who decided it?" },
          fill: ["answer", "reasons", "decided_by"], confirm: (_r, f) => ({ status: "decided", decided_at: f.today }),
        }),
        "13.2.1.2.N3": leaving(task.code.compute({
          title: "Define the measure of whether projects are in good order", act: create(Metric, "id", { ids: [WITHIN] }), reads: [DecisionRecord],
          compute: () => [{ id: WITHIN, value: {
            id: WITHIN, name: "Projects within their limits", information_need: "Which projects are later or dearer than we agreed to put up with?", kind: "indicator", entity: "project", attribute: "within the agreed cost and dates", unit: "percent",
            measurement_function: "active projects whose expected cost and next date are inside the agreed limits, over all active projects", decision_criteria: "Any project outside its limits comes back to the next review for a decision",
          } }],
        }), ["target", "owner"]),
        "13.2.1.2.N4": task.person({
          title: "Say how many projects should be in good order", act: create(Metric, "id", { ids: [WITHIN] }), reads: [DecisionRecord],
          only: stillToSay([WITHIN], ["target", "owner"]), asks: { id: "within", text: "How many out of ten projects should be on time and on budget, and who checks this before each review? Say no when only one project runs at a time, because the review of that project shows the same." }, fill: ["target", "owner"], confirm: {},
        }),
        "13.2.1.2.N5": leaving(task.code.compute({
          title: "Write down the review of all projects", act: create(Process, "id", { ids: [REVIEW] }), reads: [DecisionRecord],
          compute: () => [{ id: REVIEW, value: {
            id: REVIEW, name: "Review all projects", purpose: "Decide which projects go on, change or stop while there is still money and time to move",
            inputs: ["Every project, with its next date, its spending and its open problems", "New projects proposed since the last review"],
            steps: [{ id: "outside-limits", do: "Go through each project that is outside its limits" }, { id: "new-ones", do: "Go through each new proposal" }, { id: "decide", do: "Say for each one whether it starts, goes on, changes, waits or stops", control_point: true }],
            outputs: ["One decision for each project that starts, changes, waits or stops"], status: "draft",
          } }],
        }), ["trigger", "owner"]),
        "13.2.1.2.N6": task.person({
          title: "Say when the projects are reviewed and who leads it", act: create(Process, "id", { ids: [REVIEW] }), reads: [DecisionRecord],
          only: stillToSay([REVIEW], ["trigger", "owner"]), asks: { id: "review", text: "How often will you sit down and look at all the projects together, and who calls this review and leads it?" }, fill: ["trigger", "owner"], confirm: {},
        }),
        "13.2.1.2.N7": request({
          title: "Ask for the rules on projects", from: "13.2.1.2", wants: Policy, subject: "starting-and-stopping-projects", reads: [DecisionRecord], mayRead: [Budget], prompt: prompts.rulesForProjects,
          due: (f) => { const { inputs: { decision, budget }, on } = deciding(f); return [{ inputs: { decision, budget }, basis: [...on, ...budgetBasis(setAside(f))] }]; },
        }),
        "13.2.1.2.N8": request({
          title: "Ask for the rights to decide on projects", from: "13.2.1.2", wants: DecisionRights, subject: "starting-and-stopping-projects", reads: [DecisionRecord], mayRead: [Budget, People], prompt: prompts.whoMayDecide,
          due: (f) => (several(f) ? [{ inputs: deciding(f).inputs, basis: [...deciding(f).on, ...budgetBasis(setAside(f)), ...basisOf(People, all(f, People))] }] : []),
        }),
        "13.2.1.2.N9": request({
          title: "Ask for the group that decides on projects", from: "13.2.1.2", wants: OrgUnit, subject: "deciding-on-projects", reads: [DecisionRecord], mayRead: [People], prompt: prompts.whoSitsTogether,
          due: (f) => { const { inputs: { decision, people: who }, on } = deciding(f); return several(f) ? [{ inputs: { decision, people: who }, basis: [...on, ...basisOf(People, all(f, People))] }] : []; },
        }),
      },
    }),
    "13.2.1.3": activity({
      title: "Monitor and control portfolio",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }, changed(Goal, ["statement"])],
});
