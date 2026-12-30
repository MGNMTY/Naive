// 13.5.3.1 "Develop new KM approaches", as ./writes.ts says it: a person chooses the new way of keeping knowledge, the one
// procedure is changed to carry it, and its rules, and an answer to the risk that one person holds it all, are asked for.

import { create, modify } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, both, task, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestsFor, stillToSay } from "../../activity-parts.ts";
import { approved, decided, entries, found, GOVERNED, lastReading, newWay, NEW_WAY, restsOnEnough, show, some, standing, STAY, text, USED, wayInUse, wayOf } from "../kept-knowledge.ts";

export const prompts = {
  newWays: {
    id: "newWays",
    text: `List the new ways of keeping what the business knows that it could take up. Each must fit how the business already chose to look after knowledge, answer something that goes wrong today, and be small enough for the people it has. Give at least two, each in one plain sentence that says what people would do differently. The last option is always, in these very words, "${STAY}". When the reading is marked as resting on too little, do not use its figure. An article that is retired or replaced says only what was once asked, and not that the answer is still kept. Do not say which option is best, because a person chooses.`,
  },
  changeSteps: {
    id: "changeSteps",
    text: "A person chose a new way of keeping knowledge. You are given that choice, the steps people follow today and how the articles stand. Write all the steps again, in order, and alter only what the new way asks for. Together they must say how an answer is caught, checked, shared and taken down when it is no longer true, and who does each step. Keep the id of every step that stays, and set control_point on the step that checks an answer before it is shared. In change_note, say which steps are new or different and name the decision by its id.",
  },
  knowledgeRules: {
    id: "knowledgeRules",
    text: "Say what the rules on knowledge must cover for this business: what they are for, whom and which knowledge they bind and what they leave out, what is written down, shared, kept and used again, the day they start and the day they are read again. Follow the new way that was chosen and how the business looks after knowledge. Say who may read what, using only the audiences of the articles that are approved. State nothing as already agreed but the two choices you are given.",
  },
  oneHolder: {
    id: "oneHolder",
    text: "Every article in use rests on what one and the same person knows. Say how the business could lose this knowledge, such as that person leaving or the place it is kept failing, what that would do, and what should be done about it. Name the person as the articles name them, and the place it is kept when an article gives one.",
  },
} as const;

/** How the business chose to look after what it knows, which any new way stays within. */
const strategy = (f: Facts): Rec | undefined => decided(f, GOVERNED);
const reading = (f: Facts) => some(lastReading(f, USED.id)).map((r) => ({ value: r.value["value"], count: r.value["count"], as_of: r.value["as_of"], rests_on_too_little: !restsOnEnough(r) }));
/** The one person every article in use rests on, or none when there are several or an article names nobody. */
const onlyExpert = (f: Facts): string | undefined => { const names = new Set(approved(f).map((r) => text(r, "expert"))); const [one] = names; return names.size === 1 && one ? one : undefined; };
const ENDS = "the answer is shared, or it is turned down and the reason is noted";
const ONE_HOLDER = "knowledge-held-by-one-person";

export const a13_5_3_1 = activity({
  title: "Develop new KM approaches",
  entry: both(found(DecisionRecord, "a decided way of looking after knowledge", strategy), wayInUse),
  exit: leftBehind("a person chose how knowledge is kept from now on, and the procedure and the rules follow that choice", [
    { record: DecisionRecord, which: (r) => r.id === NEW_WAY.id, fields: ["id", "question", "options", "answer", "reasons", "decided_by", "decided_at", "status"] },
    { record: Process, which: (r) => text(r, "change_note").includes(NEW_WAY.id) || r.value["ends_when"] === ENDS, fields: ["steps", "ends_when", "change_note"], unless: "the choice was to stay as things are" },
    { record: Request, which: requestsFor(Policy, NEW_WAY.id), fields: RAISED, unless: "the choice was to stay as things are" },
    { record: Request, which: requestsFor(Risk, ONE_HOLDER), fields: RAISED, unless: "more than one person knows what is written down" },
  ], [MetricReading, KnowledgeArticle]),
  tasks: {
    "13.5.3.1.N1": leaving(task.worker.generate({
      title: "List the new ways of keeping knowledge", act: create(DecisionRecord, "id", { ids: [NEW_WAY.id] }), reads: [DecisionRecord, Process], mayRead: [MetricReading, KnowledgeArticle],
      prompt: prompts.newWays, fills: ["options"],
      refuse: (d) => (Array.isArray(d.value["options"]) && d.value["options"].at(-1) === STAY ? null : `the last option is not "${STAY}"`),
      each: (f) => [{ about: NEW_WAY.id, inputs: {
        how_knowledge_is_looked_after: show(some(strategy(f)), "answer"), steps_today: show(some(wayOf(f)), "steps"), answers_used_again: reading(f), articles: show(all(f, KnowledgeArticle), "title", "status", "issue"),
      }, fixed: { id: NEW_WAY.id, question: NEW_WAY.question, status: "open" } }],
    }), ["answer", "reasons", "decided_by"]),
    "13.5.3.1.N2": task.person({
      title: "Choose the new way of keeping knowledge", act: create(DecisionRecord, "id", { ids: [NEW_WAY.id] }), reads: [DecisionRecord, Process], mayRead: [MetricReading, KnowledgeArticle],
      only: stillToSay([NEW_WAY.id], ["answer", "reasons", "decided_by"]), asks: { id: "takeUp", text: `Which of these ways do you take up, what goes wrong today that it would put right and where was that seen, and who made this decision? Answer "${STAY}" to change nothing.` },
      fill: ["answer", "reasons", "decided_by"], confirm: (_r, f) => ({ status: "decided", decided_at: f.today }),
    }),
    "13.5.3.1.N3": task.worker.generate({
      title: "Change the procedure to carry the new way", act: modify(Process, ["steps", "ends_when", "change_note"]), reads: [DecisionRecord, Process], mayRead: [KnowledgeArticle],
      prompt: prompts.changeSteps, fills: ["steps", "change_note"],
      refuse: (d) => (!text(d, "change_note").includes(NEW_WAY.id) ? `change_note does not name the decision ${NEW_WAY.id}` : entries(d, "steps").some((s) => s["control_point"] === true) ? null : "no step checks an answer before it is shared"),
      each: (f) => {
        const way = wayOf(f), chosen = newWay(f);
        // Once the note names the decision, the change is made, and a second try leaves it as it stands.
        if (!way || !chosen || text(way, "change_note").includes(NEW_WAY.id)) return [];
        return [{ about: way.id, inputs: { decision: show([chosen], "answer", "reasons"), how_knowledge_is_looked_after: show(some(strategy(f)), "answer"), procedure: show([way], "name", "steps"), articles: show(standing(f), "title", "status", "review_due") }, fixed: { id: way.id, ends_when: ENDS } }];
      },
    }),
    "13.5.3.1.N4": request({
      title: "Ask for the rules on knowledge", from: "13.5.3.1", wants: Policy, subject: NEW_WAY.id, reads: [DecisionRecord], mayRead: [KnowledgeArticle], prompt: prompts.knowledgeRules,
      due: (f) => {
        const chosen = newWay(f), held = some(strategy(f));
        return chosen ? [{ inputs: { today: f.today, new_way: show([chosen], "answer"), how_knowledge_is_looked_after: show(held, "answer"), articles: show(all(f, KnowledgeArticle), "title", "status", "audience") }, basis: [...basisOf(DecisionRecord, held), ...basisOf(KnowledgeArticle, approved(f))] }] : [];
      },
    }),
    "13.5.3.1.N5": request({
      title: "Ask for an answer to one person holding all the knowledge", from: "13.5.3.1", wants: Risk, subject: ONE_HOLDER, reads: [], mayRead: [KnowledgeArticle], prompt: prompts.oneHolder,
      due: (f) => (onlyExpert(f) === undefined ? [] : [{ inputs: { articles: show(approved(f), "title", "expert", "archive_location") }, basis: basisOf(KnowledgeArticle, approved(f)) }]),
    }),
  },
});
