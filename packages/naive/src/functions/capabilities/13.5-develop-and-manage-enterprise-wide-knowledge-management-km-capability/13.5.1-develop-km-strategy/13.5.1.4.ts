// 13.5.1.4 "Identify links to key initiatives": what it does is agreed in ./writes.ts.

import { create, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, task, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { StrategicInitiative } from "../../../../records/types/strategic-initiative.record.ts";
import { all, leftBehind } from "../../activity-parts.ts";
import { having, listOf, notHaving, show } from "./parts.ts";

export const prompts = {
  knowledgeWork: {
    id: "knowledgeWork",
    text: "Propose one piece of work that gives this initiative what it needs to know. For the name, say what will be found out or written down. For the purpose, say in one sentence what the initiative can do once it knows this, with the goal it serves in mind. Leave out a goal whose status is dropped, missed or superseded, and write the purpose from the initiative alone when no other goal is given. For the deliverables, list the pages or answers the work hands over, in time for the milestones you are given. Leave out what the pages already written answer. A page that is no longer kept does not count as known, though the work may start from it. When no page is given, count everything as not written yet.",
  },
  didItHelp: {
    id: "didItHelp",
    text: "Word one measure that shows whether having the knowledge helped this initiative. Read it on the initiative and not on the pages. For the name, say that it shows whether knowledge helped, and which initiative. For the information need, ask the one question the figure answers, from the reason the initiative is done. Do not say what is counted or what figure is good, because a person says that.",
  },
} as const;

const INITIATIVES = placeOf(StrategicInitiative), WORK = "knowledge-for-", HELPED = "knowledge-helped-";
/** The initiatives somebody means to do or is doing. */
const ahead = (f: Facts): readonly Rec[] => notHaving(f, StrategicInitiative, "done", "dropped");
const servedBy = (r: Rec): readonly string[] => listOf(r.value["serves"]);
const initiativeAhead: Guard = { says: `${INITIATIVES} holds an initiative that is proposed or active`, reads: [INITIATIVES], holds: (f) => ahead(f).length > 0 };

export const links = activity({
  title: "Identify links to key initiatives",
  entry: initiativeAhead,
  exit: leftBehind("each initiative that waits on something nobody has written down has a piece of knowledge work proposed for it", [
    { record: Project, which: (r) => r.id.startsWith(WORK), fields: ["id", "name", "purpose", "sponsor", "serves", "dependencies", "deliverables", "status"] },
    { record: Metric, which: (r) => r.id.startsWith(HELPED), fields: ["id", "name", "information_need", "kind", "entity", "attribute", "unit", "target", "goal"], unless: "no piece of the work is large enough to be measured" },
  ], [Goal, KnowledgeArticle]),
  tasks: {
    "13.5.1.4.N1": leaving(task.worker.generate({
      title: "Propose what each initiative needs to know", act: create(Project, "id", { ids: [WORK] }), reads: [StrategicInitiative], mayRead: [Goal, KnowledgeArticle], prompt: prompts.knowledgeWork, fills: ["name", "purpose", "deliverables"],
      each: (f) => ahead(f).map((r) => ({
        about: `${WORK}${r.id}`,
        inputs: {
          initiative: show([r], "name", "why", "milestones"), goals: show(all(f, Goal).filter((g) => servedBy(r).includes(g.id)), "statement", "status"),
          pages: show(notHaving(f, KnowledgeArticle, "retired", "superseded"), "title", "status"), no_longer_kept: show(having(f, KnowledgeArticle, "retired", "superseded"), "title"),
        },
        fixed: { id: `${WORK}${r.id}`, serves: servedBy(r), status: "proposed" },
      })),
    }), ["sponsor", "dependencies"]),
    "13.5.1.4.N2": task.person({
      title: "Say what each initiative waits to know, and who answers for it", act: create(Project, "id", { ids: [WORK] }), reads: [StrategicInitiative], mayRead: [Goal, KnowledgeArticle], only: (r) => r.id.startsWith(WORK),
      asks: { id: "needToKnow", text: "What does this initiative need to know that nobody here has written down, and what happens to it without that? Name the initiative as the one held up. Who answers for whether this was worth doing? Say no when the initiative lacks nothing it must know." },
      fill: ["sponsor", "dependencies"], confirm: {},
    }),
    "13.5.1.4.N3": leaving(task.worker.generate({
      title: "Word a measure of whether the knowledge helped", act: create(Metric, "id", { ids: [HELPED] }), reads: [StrategicInitiative, Project], prompt: prompts.didItHelp, fills: ["name", "information_need"],
      each: (f) => ahead(f).filter((r) => notHaving(f, Project, "cancelled").some((p) => p.id === `${WORK}${r.id}`)).map((r) => ({
        about: `${HELPED}${r.id}`, inputs: { initiative: show([r], "name", "why") }, fixed: { id: `${HELPED}${r.id}`, kind: "base", entity: r.id, goal: servedBy(r)[0] },
      })),
    }), ["attribute", "unit", "target"]),
    "13.5.1.4.N4": task.person({
      title: "Say what would show that the knowledge helped", act: create(Metric, "id", { ids: [HELPED] }), reads: [StrategicInitiative, Project], only: (r) => r.id.startsWith(HELPED),
      asks: { id: "helped", text: "Is this piece of work large enough to be measured? If so, what would you see less of, or more of, if the knowledge helped, what do you count it in, and what figure would tell you it was worth doing? If not, say no." },
      fill: ["attribute", "unit", "target"], confirm: {},
    }),
  },
});
