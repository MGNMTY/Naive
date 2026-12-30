// 13.5.1.5 "Develop core KM methodologies": what it does is agreed in ./writes.ts.

import { create, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, task, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Postmortem } from "../../../../records/types/postmortem.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { basisOf, leftBehind, RAISED, request, requestsFor } from "../../activity-parts.ts";
import { CAUGHT, CAUGHT_NAME, chosen, governed, having, listOf, notHaving, show, systems, wayChosen } from "./parts.ts";

export const prompts = {
  catchAnswers: {
    id: "catchAnswers",
    text: "Write the one process for keeping an answer while the work is done and using it again, carrying out the way of looking after knowledge that was chosen. For the purpose, say in one sentence that nobody works out the same thing twice. For the trigger, say when an answer is worth keeping: the second time a question comes when questions are listed as having come back, and the end of a piece of work when lessons are listed. For the steps, go from noticing the question through writing the answer, trying it out and sharing it, to using it. Give each step a short id in lower-case words joined by hyphens, what is done, by whom, and the systems it uses by their ids. Make one step the control point, where somebody else tries the answer before it is shared, and say what must be true for it to pass. Point to an approved page as the pattern for a new one. When no page is written, begin with writing. When no system in use is given, say what the place must do and name none. Leave out what is listed as not to be relied on.",
  },
  explainMethod: {
    id: "explainMethod",
    text: "Say in one sentence which kind of answer is lost without a set way of getting it out of somebody's head. Work only from the questions that came back, the work that was looked back on and the pages already written, and name a kind of answer no page explains yet. Leave out what is listed as not to be relied on.",
  },
  pageRules: {
    id: "pageRules",
    text: "No page on record names its owner, the words it is searched by and the day it is read again. Ask for the rules on pages: what every kept answer must contain, the words it is labelled with, and when it is read again or retired. Fit them to the way that was chosen. When questions that came back are given, take from them an example of a word people would search for, and otherwise give none. Leave out what is listed as not to be relied on, and word nothing as agreed already.",
  },
} as const;

const METHOD = "way-of-getting-an-answer", USED = "answers-used-again", RULES = "what-every-kept-answer-holds";
const pages = (f: Facts): readonly Rec[] => notHaving(f, KnowledgeArticle, "retired", "superseded");
/** The questions that came back and have an answer by now, which is one to keep. */
const cameBack = (f: Facts): readonly Rec[] => having(f, SupportCase, "resolved", "closed").filter((r) => r.value["repeat_of"] !== undefined);
const unanswered = (f: Facts): readonly Rec[] => notHaving(f, SupportCase, "resolved", "closed").filter((r) => r.value["repeat_of"] !== undefined);
/** The work that was looked back on and that a person has read. */
const lookedBack = (f: Facts): readonly Rec[] => having(f, Postmortem, "reviewed", "closed");
/** What there is to learn from, with what nobody has answered or read yet kept apart. */
const learned = (f: Facts) => ({
  questions_that_came_back: show(cameBack(f), "summary", "channel", "repeat_of"), work_looked_back_on: show(lookedBack(f), "summary", "lessons"),
  approved_pages: show(having(f, KnowledgeArticle, "approved"), "title"), pages_begun: show(notHaving(f, KnowledgeArticle, "approved", "retired", "superseded"), "title"),
  not_to_be_relied_on: { questions_with_no_answer_yet: show(unanswered(f), "summary", "channel", "repeat_of"), looked_back_on_and_read_by_nobody: show(having(f, Postmortem, "draft"), "summary", "lessons") },
});
/** Whether a page names its owner, the words it is searched by and the day it is read again. */
const whole = (r: Rec): boolean => r.value["owner"] !== undefined && listOf(r.value["keywords"]).length > 0 && r.value["review_due"] !== undefined;

export const methods = activity({
  title: "Develop core KM methodologies",
  entry: wayChosen,
  exit: leftBehind("one process says how an answer is kept and used again, and one measure says whether that happens", [
    { record: Process, which: (r) => r.id === CAUGHT, fields: ["id", "name", "purpose", "trigger", "owner", "steps", "status"] },
    { record: KnowledgeArticle, which: (r) => r.id.startsWith(METHOD), fields: ["id", "title", "issue", "environment", "resolution", "status"], unless: "no method needs explaining" },
    { record: Metric, which: (r) => r.id === USED, fields: ["id", "name", "information_need", "kind", "entity", "attribute", "unit", "measurement_function", "sources", "target", "frequency", "owner"] },
    { record: Request, which: requestsFor(Policy, RULES), fields: RAISED, unless: "a page shows what every page must hold" },
  ], [KnowledgeArticle, SupportCase, Postmortem, ConfigurationItem]),
  tasks: {
    "13.5.1.5.N1": leaving(task.worker.generate({
      title: "Write how an answer is kept and used again", act: create(Process, "id", { ids: [CAUGHT] }), reads: [DecisionRecord], mayRead: [KnowledgeArticle, SupportCase, Postmortem, ConfigurationItem], prompt: prompts.catchAnswers, fills: ["purpose", "trigger", "steps"],
      each: (f) => [{
        about: CAUGHT, fixed: { id: CAUGHT, name: CAUGHT_NAME, status: "draft" },
        inputs: { way_chosen: chosen(f), ...learned(f), systems_in_use: show(systems(f, "active"), "name", "kind"), systems_no_longer_used: show(systems(f, "retired"), "name") },
      }],
    }), ["owner"]),
    "13.5.1.5.N2": task.person({
      title: "Say who answers for keeping answers", act: create(Process, "id", { ids: [CAUGHT] }), reads: [DecisionRecord], only: (r) => r.id === CAUGHT,
      asks: { id: "answersOwner", text: "Who makes sure that answers are caught, and read again later?" }, fill: ["owner"], confirm: {},
    }),
    // This comes before the method is explained, so it rests on the pages that were there and not on the one this run adds.
    "13.5.1.5.N3": request({
      title: "Ask for the rules every page must meet", from: "13.5.1.5", wants: Policy, subject: RULES, reads: [DecisionRecord], mayRead: [KnowledgeArticle, SupportCase], prompt: prompts.pageRules,
      due: (f) => (pages(f).some(whole) ? [] : [{
        inputs: {
          way_chosen: chosen(f), questions_that_came_back: show(cameBack(f), "summary"), pages: show(pages(f), "title", "owner", "keywords", "review_due"),
          not_to_be_relied_on: { questions_with_no_answer_yet: show(unanswered(f), "summary") },
        },
        basis: [...basisOf(DecisionRecord, governed(f)), ...basisOf(SupportCase, cameBack(f)), ...basisOf(KnowledgeArticle, pages(f))],
      }]),
    }),
    "13.5.1.5.N4": leaving(task.worker.generate({
      title: "Say which answers are lost without a method", act: create(KnowledgeArticle, "id", { ids: [METHOD] }), reads: [DecisionRecord], mayRead: [KnowledgeArticle, SupportCase, Postmortem], prompt: prompts.explainMethod, fills: ["issue"],
      each: (f) => { const id = `${METHOD}-${f.today}`; return [{ about: id, inputs: learned(f), fixed: { id, status: "draft" } }]; },
    }), ["title", "environment", "resolution"]),
    "13.5.1.5.N5": task.person({
      title: "Explain a method nobody could use from the steps alone", act: create(KnowledgeArticle, "id", { ids: [METHOD] }), reads: [DecisionRecord], mayRead: [KnowledgeArticle], only: (r, f) => r.id === `${METHOD}-${f.today}`,
      asks: { id: "method", text: "Which way of getting an answer out of somebody's head needs explaining, such as a talk after the work or an interview with the one who knows? When would you use it, when would another one suit better, and how would you do it here, step by step? Say no when none needs explaining." },
      shows: (_r, f) => `Pages already written: ${pages(f).map((p) => String(p.value["title"])).join(", ") || "none"}.`,
      fill: ["title", "environment", "resolution"], confirm: {},
    }),
    "13.5.1.5.N6": leaving(task.code.compute({
      title: "Define the measure of whether answers are used again", act: create(Metric, "id", { ids: [USED] }), reads: [DecisionRecord],
      compute: () => [{ id: USED, value: {
        id: USED, name: "Answers used again", information_need: "Do the answers we write down get used?", kind: "derived", entity: CAUGHT, attribute: "articles used since the last reading", unit: "percent",
        measurement_function: "approved articles whose reuse_count has grown since the last reading, over all approved articles", sources: [placeOf(KnowledgeArticle)],
      } }],
    }), ["target", "frequency", "owner"]),
    "13.5.1.5.N7": task.person({
      title: "Say how much use is enough, and who looks", act: create(Metric, "id", { ids: [USED] }), reads: [DecisionRecord], only: (r) => r.id === USED,
      asks: { id: "used", text: "Out of a hundred pages you keep, how many should be used between one look and the next? How often do you want to look at this, and who answers for it?" }, fill: ["target", "frequency", "owner"], confirm: {},
    }),
  },
});
