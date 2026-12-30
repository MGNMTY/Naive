// 13.5.1.1 "Develop governance model with roles and accountability": what it does is agreed in ./writes.ts.

import { create, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, both, task, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestsFor } from "../../activity-parts.ts";
import { DECIDED, decision, GOVERNED, having, notHaving, people, show } from "./parts.ts";

export const prompts = {
  waysToKeep: {
    id: "waysToKeep",
    text: "Read what the business wants to reach, who works in it and which pages are written down already. List two or three ways the business could look after what it knows, each in one plain sentence that says who writes answers down and who reads them again. Give only ways these people could keep up beside their other work, and when one person carries the business alone, only ways one person can do. Start from the pages there are. Say so when pages are past their date to be read again, and say so when there is no page yet. Do not say which way is best, because a person chooses.",
  },
  handOn: {
    id: "handOn",
    text: "Write the procedure for handing on what a person knows when they leave, change work or will be away for more than two weeks. For the purpose, say in one sentence what the business can still do when somebody is gone, with its goals in mind. For the steps, cover in order: what only this person knows is listed, it is written down, somebody else tries it from the page alone, and each page gets a new owner. Give each step a short id in lower-case words joined by hyphens, what is done, and by whom, naming only people or roles you are given. Mark the step where somebody else tries it as the control point.",
  },
  knowledgePolicy: {
    id: "knowledgePolicy",
    text: "Say what a policy on knowledge must cover for this business: what it is for and whom it binds, one rule each for gathering, protecting, sharing and using what is known, and when it is read again. Ask the owner of the policy to say which policy it replaces, if there is one. Fit it to the goals and the people you are given. Word each rule as asked for, and not as agreed already.",
  },
  articleRights: {
    id: "articleRights",
    text: "Some pages are owned by somebody who is not the founder. Ask for the rights over pages to be settled: who may approve, change and retire one, who may show one outside the business, and whether they may hand that right on. Name only the owners and roles you are given.",
  },
  policyKept: {
    id: "policyKept",
    text: "The pages you are given have a date to be read again, which could pass with nobody noticing. Ask for a check that the policy on knowledge is kept: how anyone would see that it is, how often it is looked at, by which of these people, and what the look leaves behind. Fit how often to the dates you are given.",
  },
} as const;

const GOALS = placeOf(Goal), PEOPLE = placeOf(People), HANDED_ON = "knowledge-handed-on";
const POLICY = "looking-after-knowledge", RIGHTS = "knowledge-articles", CHECK = "knowledge-looked-after";
const goals = (f: Facts): readonly Rec[] => having(f, Goal, "active");
/** The pages that are written down and still in use, whatever state they are in. */
const pages = (f: Facts): readonly Rec[] => notHaving(f, KnowledgeArticle, "retired", "superseded");
/** The pages owned by somebody whose role is not founder. An owner nobody on record is named by is taken to be a role. */
const ownedByOthers = (f: Facts): readonly Rec[] => pages(f).filter((r) => {
  const owner = r.value["owner"];
  return typeof owner === "string" && (people(f).find((p) => p.id === owner || p.name === owner)?.role ?? owner) !== "founder";
});
const toReadAgain = (f: Facts): readonly Rec[] => pages(f).filter((r) => r.value["status"] === "approved" && r.value["review_due"] !== undefined);
const team = (f: Facts) => people(f).map(({ id, role, hours_per_week }) => ({ id, role, hours_per_week }));

const goalStands: Guard = { says: `${GOALS} holds a goal that is active`, reads: [GOALS], holds: (f) => goals(f).length > 0 };
const peopleKnown: Guard = {
  says: `${PEOPLE} says who works here, and whether one person carries the business or several share it`, reads: [PEOPLE],
  holds: (f) => people(f).length > 0 && all(f, People).some((r) => typeof r.value["mode"] === "string"),
};

const [listWays, chooseWay] = decision({
  id: GOVERNED, question: "How do we look after what we know?", title: "List the ways to look after what the business knows", reads: [Goal, People], mayRead: [KnowledgeArticle], ways: "options", prompt: prompts.waysToKeep,
  inputs: (f) => ({
    goals: show(goals(f), "statement"), mode: all(f, People)[0]?.value["mode"], people: team(f),
    pages: pages(f).map((r) => ({ title: r.value["title"], review_due: r.value["review_due"], past_its_date: typeof r.value["review_due"] === "string" && r.value["review_due"] < f.today })),
  }),
  choose: "Choose how what we know is looked after",
  asks: { id: "governance", text: "Which of these ways would you still be doing in six months? Why this one, what would go wrong with the others, and who decided it?" },
});

export const governance = activity({
  title: "Develop governance model with roles and accountability",
  entry: both(goalStands, peopleKnown),
  exit: leftBehind("a person decided how knowledge is looked after, and the rules that follow are asked for", [
    { record: DecisionRecord, which: (r) => r.id === GOVERNED, fields: [...DECIDED, "options"] },
    { record: Process, which: (r) => r.id === HANDED_ON, fields: ["id", "name", "purpose", "trigger", "owner", "steps", "status"], unless: "there is nobody to hand on to" },
    { record: Request, which: requestsFor(Policy, POLICY), fields: RAISED },
    { record: Request, which: requestsFor(DecisionRights, RIGHTS), fields: RAISED, unless: "only the founder owns a page" },
    { record: Request, which: requestsFor(Control, CHECK), fields: RAISED, unless: "no approved page has a date to be read again" },
  ], [KnowledgeArticle]),
  tasks: {
    "13.5.1.1.N1": listWays,
    "13.5.1.1.N2": chooseWay,
    "13.5.1.1.N3": leaving(task.worker.generate({
      title: "Write how knowledge is handed on", act: create(Process, "id", { ids: [HANDED_ON] }), reads: [Goal, People], mayRead: [KnowledgeArticle], prompt: prompts.handOn, fills: ["purpose", "steps"],
      each: (f) => (people(f).length > 1 ? [{
        about: HANDED_ON, inputs: { goals: show(goals(f), "statement"), people: team(f), pages: show(pages(f), "title", "owner") },
        fixed: { id: HANDED_ON, name: "Hand on what a person knows", trigger: "Somebody leaves, changes work or will be away for more than two weeks", status: "draft" },
      }] : []),
    }), ["owner"]),
    "13.5.1.1.N4": task.person({
      title: "Say who answers for handing on", act: create(Process, "id", { ids: [HANDED_ON] }), reads: [Goal, People], mayRead: [KnowledgeArticle], only: (r) => r.id === HANDED_ON,
      asks: { id: "handOnOwner", text: "Who makes sure that what a person knows is handed on, each time somebody leaves or changes work?" }, fill: ["owner"], confirm: {},
    }),
    "13.5.1.1.N5": request({
      title: "Ask for the policy on knowledge", from: "13.5.1.1", wants: Policy, subject: POLICY, reads: [Goal, People], prompt: prompts.knowledgePolicy,
      due: (f) => [{ inputs: { goals: show(goals(f), "statement"), people: team(f) }, basis: [...basisOf(Goal, goals(f)), ...basisOf(People, all(f, People))] }],
    }),
    "13.5.1.1.N6": request({
      title: "Ask for the rights over pages", from: "13.5.1.1", wants: DecisionRights, subject: RIGHTS, reads: [People], mayRead: [KnowledgeArticle], prompt: prompts.articleRights,
      due: (f) => { const rs = ownedByOthers(f); return rs.length ? [{ inputs: { pages: show(rs, "title", "owner"), people: team(f) }, basis: [...basisOf(KnowledgeArticle, rs), ...basisOf(People, all(f, People))] }] : []; },
    }),
    "13.5.1.1.N7": request({
      title: "Ask for a check that pages are read again", from: "13.5.1.1", wants: Control, subject: CHECK, reads: [People], mayRead: [KnowledgeArticle], prompt: prompts.policyKept,
      due: (f) => { const rs = toReadAgain(f); return rs.length ? [{ inputs: { today: f.today, pages: show(rs, "title", "owner", "review_due"), people: team(f) }, basis: [...basisOf(KnowledgeArticle, rs), ...basisOf(People, all(f, People))] }] : []; },
    }),
  },
});
