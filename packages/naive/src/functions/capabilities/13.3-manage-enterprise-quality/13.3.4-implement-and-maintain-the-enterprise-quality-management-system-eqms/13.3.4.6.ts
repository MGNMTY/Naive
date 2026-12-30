// 13.3.4.6 "Create environment and capability for EQMS improvement(s)", as ./writes.ts says.

import { create, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, task, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { OrgUnit } from "../../../../records/types/org-unit.record.ts";
import { Partner } from "../../../../records/types/partner.record.ts";
import { Postmortem } from "../../../../records/types/postmortem.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import { all, basisOf, leftBehind, RAISED, requestInTheirWords, requestsFor } from "../../activity-parts.ts";
import { listOf, newest, REVIEW, show, textOf } from "./parts.ts";

export const prompts = {
  methodThatWorked: {
    id: "methodThatWorked",
    text: "Something went wrong, was put right, and the fix holds. Write the method that worked, so that somebody who was not there can use it. Give a title in the words somebody would search for, what kept going wrong before, and what to do, step by step and in order. Use only the account you are given. Name no person and no customer. Say nothing about where else it could be used, because a person says that.",
  },
} as const;

const HEARS = "hears-about-", METHOD = "method-that-worked-";
const AIM = "how-people-treat-mistakes", LEAD = "who-leads-quality-work", LEARN = "quality-improvement", HELP = "help-with-quality";
/** The improvements a quality review agreed that are not over. */
const improvements = (f: Facts): readonly Rec[] => all(f, Project).filter((r) => (textOf(r, "decision") ?? "").startsWith(REVIEW) && r.value["status"] !== "cancelled" && r.value["status"] !== "completed");
/** The accounts of something put right: closed, with what went well, and every fix in them done. */
const putRight = (f: Facts): readonly Rec[] => all(f, Postmortem).filter((r) => {
  const actions = listOf<{ readonly status?: string }>(r, "actions");
  return r.value["status"] === "closed" && listOf(r, "went_well").length > 0 && actions.length > 0 && actions.every((a) => a.status === "done");
});

export const makeRoomForImprovement = activity({
  title: "Create environment and capability for EQMS improvement(s)",
  entry: { says: `${placeOf(Project)} holds an improvement that a quality review agreed and that is not over`, reads: [placeOf(Project)], holds: (f) => improvements(f).length > 0 },
  exit: leftBehind("everyone who should hear about each improvement is on a list with how and how often", [
    { record: ProjectStakeholderRegister, which: (r) => r.id.startsWith(HEARS), fields: ["id", "name", "project", "interest", "engagement", "frequency", "channel", "owner"] },
    { record: KnowledgeArticle, which: (r) => r.id.startsWith(METHOD), fields: ["id", "title", "issue", "environment", "resolution", "audience", "status"], unless: "no account shows a method that worked" },
    { record: Request, which: requestsFor(Goal, AIM), fields: RAISED, unless: "a goal says it already" },
    { record: Request, which: requestsFor(OrgUnit, LEAD), fields: RAISED, unless: "whoever answers for each improvement also leads it" },
    { record: Request, which: requestsFor(TrainingPlan, LEARN), fields: RAISED, unless: "nobody lacks a skill" },
    { record: Request, which: requestsFor(Partner, HELP), fields: RAISED, unless: "no outside help is named or wanted" },
  ], [Postmortem, MetricReading]),
  tasks: {
    "13.3.4.6.1": task.hole("Reward quality excellence", "no task writes the program that rewards good work yet"),
    "13.3.4.6.4": leaving(task.code.compute({
      title: "Prepare the list of who hears about each improvement", act: create(ProjectStakeholderRegister, "id", { ids: [HEARS] }), reads: [Project],
      compute: (f) => improvements(f).map((p) => ({ id: `${HEARS}${p.id}`, value: { id: `${HEARS}${p.id}`, project: p.id } })),
    }), ["name", "interest", "engagement", "frequency", "channel", "owner"]),
    "13.3.4.6.N1": task.person({
      title: "Say who hears about each improvement", act: create(ProjectStakeholderRegister, "id", { ids: [HEARS] }), reads: [Project], only: (r) => r.id.startsWith(HEARS),
      asks: { id: "hears", text: "Who has to know how this work is going, inside and outside? What do they gain from it, or lose? Should they only be told, or asked, or take part? How often should they hear, how do you reach them, and who tells them?" },
      fill: ["name", "interest", "engagement", "frequency", "channel", "owner"], confirm: {},
    }),
    "13.3.4.6.6": leaving(task.worker.generate({
      title: "Write down each method that worked", act: create(KnowledgeArticle, "id", { ids: [METHOD] }), reads: [Project], mayRead: [Postmortem, KnowledgeArticle], prompt: prompts.methodThatWorked, fills: ["title", "issue", "resolution"],
      each: (f) => putRight(f).filter((r) => !all(f, KnowledgeArticle).some((a) => a.id === `${METHOD}${r.id}`)).map((r) => ({
        about: `${METHOD}${r.id}`, inputs: { account: show([r], "summary", "contributing_causes", "actions", "lessons", "went_well") }, fixed: { id: `${METHOD}${r.id}`, audience: "internal", status: "draft" },
      })),
    }), ["environment"]),
    "13.3.4.6.N2": task.person({
      title: "Say where each method fits", act: create(KnowledgeArticle, "id", { ids: [METHOD] }), reads: [Project], mayRead: [Postmortem], only: (r) => r.id.startsWith(METHOD),
      asks: { id: "fits", text: "In which other work could this be used, and where would it not fit?" }, fill: ["environment"], confirm: {},
    }),
    ...Object.fromEntries(requestInTheirWords({
      title: "Prepare the ask for an aim on how people treat mistakes", from: "13.3.4.6", wants: Goal, subject: AIM, reads: [Project], mayRead: [MetricReading],
      question: { id: "aim", text: "How should people here treat a mistake a year from now, without you in the room? By what day should that be true? Say no when a goal says it already." },
      due: (f) => [{ basis: [...basisOf(Project, improvements(f)), ...basisOf(MetricReading, newest(f, 1))] }],
    }).map((t, n) => [`13.3.4.6.N${3 + n}`, t])),
    ...Object.fromEntries(requestInTheirWords({
      title: "Prepare the ask for who leads the improvement", from: "13.3.4.6", wants: OrgUnit, subject: LEAD, reads: [Project],
      question: { id: "lead", text: "Who leads the work of getting better, and who helps? May they come straight to you when something is wrong?" },
      due: (f) => improvements(f).filter((p) => p.value["manager"] !== undefined && p.value["manager"] !== p.value["sponsor"]).map((p) => ({ of: p.id, basis: basisOf(Project, [p]) })),
    }).map((t, n) => [n ? "13.3.4.6.N5" : "13.3.4.6.5", t])),
    ...Object.fromEntries(requestInTheirWords({
      title: "Prepare the ask for what people have to learn", from: "13.3.4.6", wants: TrainingPlan, subject: LEARN, reads: [Project], mayRead: [Postmortem],
      question: { id: "learn", text: "What does this improvement need that somebody cannot do yet, and on what real work will they learn it? Say no when nobody lacks anything." },
      due: (f) => improvements(f).map((p) => ({ of: p.id, basis: [...basisOf(Project, [p]), ...basisOf(Postmortem, all(f, Postmortem))] })),
    }).map((t, n) => [n ? "13.3.4.6.N6" : "13.3.4.6.3", t])),
    ...Object.fromEntries(requestInTheirWords({
      title: "Prepare the ask for help from outside", from: "13.3.4.6", wants: Partner, subject: HELP, reads: [Project],
      question: { id: "help", text: "Who outside the business helps you do good work, and with what? If nobody does, is there help you want? Say no to both and nothing is written." },
      due: (f) => [{ basis: basisOf(Project, improvements(f)) }],
    }).map((t, n) => [n ? "13.3.4.6.N7" : "13.3.4.6.2", t])),
  },
});
