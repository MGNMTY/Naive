// 13.6.1.1 "Establish content management objectives": what the content is for, the aims that follow, and the work they need.

import { create, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, task, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { all, basisOf, CONTENT_WORK, leftBehind, RAISED, request, requestsFor } from "../../activity-parts.ts";
import { COUNTED_FROM, decided, decision, show, STRATEGY, strategy } from "./content-parts.ts";

export const prompts = {
  contentFor: {
    id: "contentFor",
    text: "Read the goals of the business, the content it has written, and how often that content settled a question. List at least two things the content could be made to do that would help one of these goals, each in one plain sentence. Do not say which is best, because a person chooses. An article that is retired is not content the business has today. A use figure with a count below 2 proves nothing, so do not rest on it.",
  },
  contentWork: {
    id: "contentWork",
    text: "A person has settled what the content is for. Propose the work that would bring it about. Write the name in a few words, the purpose as what the business gets from the work and which goal it helps, and the deliverables as what will be written, put right or taken down. Start from the articles there are and what state each is in. When there are none, say what has to be written first. The title of a retired article shows only what was needed once.",
  },
  contentAims: {
    id: "contentAims",
    text: "Ask for the aims that follow from what was decided the content is for. Say each aim as what will be true once it is met, the trouble in today's content that it answers, the larger goal it serves, the figure that shows it, who answers for it and by when. Take the owner and the day from the project when there is one. Take the starting figure from the reading under content_use. When there is none, say that there is no starting figure yet and that the first one has to be read. When there are no articles, or all are retired, say that no content is in use. Leave open what the records do not say, and say that it is open.",
  },
} as const;

/** The goals the business still works towards. */
const standing = (f: Facts): readonly Rec[] => all(f, Goal).filter((r) => !["dropped", "superseded", "met", "missed"].includes(String(r.value["status"])));
const aimed: Guard = { says: `${placeOf(Goal)} holds a goal that still stands`, reads: [placeOf(Goal)], holds: (f) => standing(f).length > 0 };
/** The readings of how much the content is used, the latest first. */
const uses = (f: Facts): readonly Rec[] => all(f, MetricReading).filter((r) => r.value["source"] === COUNTED_FROM).toSorted((a, b) => (String(a.value["as_of"]) < String(b.value["as_of"]) ? 1 : -1));
/** The latest one that rests on more than one question. */
const use = (f: Facts): readonly Rec[] => uses(f).filter((r) => Number(r.value["count"]) > 1).slice(0, 1);
const work = (f: Facts): readonly Rec[] => all(f, Project).filter((r) => r.id.startsWith(CONTENT_WORK));

const [waysToUse, settleUse] = decision({
  title: "List what the content could do for the business", begins: STRATEGY, id: () => STRATEGY, question: "What must our content do for the business?", ways: "options",
  reads: [Goal], mayRead: [KnowledgeArticle, MetricReading], prompt: prompts.contentFor,
  inputs: (f) => ({ goals: show(standing(f), "statement"), articles: show(all(f, KnowledgeArticle), "title", "status"), content_use: show(uses(f).slice(0, 1), "as_of", "value", "count") }),
  asks: { id: "strategy", text: "Which of these matters most now, what is wrong with our content today that makes this the one, and who made this decision?" },
});

export const objectives = activity({
  title: "Establish content management objectives",
  entry: aimed,
  exit: leftBehind("a person decided what the content is for, and the aims that follow are asked for", [
    { record: DecisionRecord, which: (r) => r.id === STRATEGY, fields: decided("options") },
    { record: Project, which: (r) => r.id.startsWith(CONTENT_WORK), fields: ["id", "name", "purpose", "sponsor", "deliverables", "starts", "ends", "decision", "status"], unless: "the aim needs no work of its own" },
    { record: Request, which: requestsFor(Goal, "what-content-is-for"), fields: RAISED },
  ], [KnowledgeArticle, MetricReading]),
  tasks: {
    "13.6.1.1.N1": waysToUse,
    "13.6.1.1.N2": settleUse,
    "13.6.1.1.N3": leaving(task.worker.generate({
      title: "Propose the work the aim needs", act: create(Project, "id", { ids: [CONTENT_WORK] }), reads: [Goal, DecisionRecord], mayRead: [KnowledgeArticle], prompt: prompts.contentWork, fills: ["name", "purpose", "deliverables"],
      each: (f) => strategy(f).map((d) => {
        const id = `${CONTENT_WORK}${f.today}`;
        return { about: id, inputs: { content_is_for: d.value["answer"], goals: show(standing(f), "statement"), articles: show(all(f, KnowledgeArticle), "title", "status") }, fixed: { id, decision: STRATEGY, status: "proposed" } };
      }),
    }), ["sponsor", "starts", "ends"]),
    "13.6.1.1.N4": task.person({
      title: "Say whether the aim needs work of its own", act: create(Project, "id", { ids: [CONTENT_WORK] }), reads: [Goal],
      asks: { id: "work", text: "Does this aim need work that nobody does today? If it does, who answers for that work paying off, when does it start, and by what day should it be done? Say no when people can do it in what they do already." },
      only: (r) => r.id.startsWith(CONTENT_WORK), fill: ["sponsor", "starts", "ends"], confirm: {},
    }),
    "13.6.1.1.N5": request({
      title: "Ask for the aims for content", from: "13.6.1.1", wants: Goal, subject: "what-content-is-for", reads: [Goal, DecisionRecord], mayRead: [KnowledgeArticle, MetricReading, Project], prompt: prompts.contentAims,
      due: (f) => strategy(f).map((d) => ({
        inputs: {
          content_is_for: d.value["answer"], because: d.value["reasons"], goals: show(standing(f), "statement"), articles: show(all(f, KnowledgeArticle), "title", "status"),
          content_use: show(use(f), "as_of", "value", "count"), project: show(work(f).slice(-1), "sponsor", "ends", "deliverables"),
        },
        basis: [...basisOf(Goal, standing(f)), ...basisOf(KnowledgeArticle, all(f, KnowledgeArticle)), ...basisOf(MetricReading, use(f))],
      })),
    }),
  },
});
