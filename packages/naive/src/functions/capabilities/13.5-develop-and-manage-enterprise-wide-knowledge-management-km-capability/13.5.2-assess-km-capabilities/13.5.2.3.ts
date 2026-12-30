// 13.5.2.3 "Identify gaps and needs", as ./writes.ts says it: every question no article answers has a request for one, and the
// gaps in what people, process and technology keep are asked to be put on file and closed.

import { activity, both, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { ResearchSynthesis } from "../../../../records/types/research-synthesis.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestsFor } from "../../activity-parts.ts";
import { grouped, approved, figure, found, last, show, text } from "../kept-knowledge.ts";

export const prompts = {
  unanswered: {
    id: "unanswered",
    text: "Customers asked this question and no approved article answers it. Ask for the article: say the question in the words people used, how many times it came, and the answer they were given. When no case holds an answer, say that the answer has yet to be found. When an article that is no longer in use answered it, name that article and say to start from it. Write no answer of your own.",
  },
  howToLook: {
    id: "howToLook",
    text: "Ask for the search for knowledge gaps to be written up. Say the question to settle, which is what the business must know to reach its goal and cannot look up, over what time to look, and whom to ask. The people inside the business are always asked, beside the questions customers sent in. When no customer has asked anything, say so and rely on the people inside.",
  },
  gaps: {
    id: "gaps",
    text: "Each area you are given falls short in how the business keeps what it knows. For each, say how it stands now with its level, what the business's own goal calls for, why the gap is there as far as the note says it, what it already costs, such as customers who had to ask, and how serious it is beside the others. Say which gap comes first. Use only what you are given.",
  },
  closing: {
    id: "closing",
    text: "Ask for the steps that close each gap you are given. Whoever answers must say what is already being done, because these records do not show it. For what is still needed, name one owner and one day for each step, before the day the goal is due. Take owners only from the articles you are given. When they name none, say that somebody has yet to be named.",
  },
} as const;

const AREAS = ["people", "process", "technology"], OWNED_LEVEL = 3;
/** The last level read for each area, by the readings 13.5.2.1 takes: each is named after its measure, its area and its day. */
const levels = (f: Facts): readonly Rec[] => AREAS.flatMap((area) => {
  const r = last(all(f, MetricReading).filter((x) => x.value["entity"] === area && x.id === `${text(x, "metric")}-${area}-${text(x, "as_of")}`), "as_of");
  return r ? [r] : [];
});
/** The areas below the first level at which all that is written has an owner. */
const short = (f: Facts): readonly Rec[] => levels(f).filter((r) => (figure(r, "value") ?? 0) < OWNED_LEVEL);
const goals = (f: Facts): readonly Rec[] => all(f, Goal).filter((r) => ["active", "proposed"].includes(text(r, "status")));
const questions = (f: Facts): readonly Rec[] => all(f, SupportCase).filter((r) => r.value["kind"] === "question");

const COMMON = new Set(["about", "could", "does", "from", "have", "into", "need", "please", "should", "that", "their", "there", "they", "this", "what", "when", "where", "which", "will", "with", "would", "your"]);
/** The words of a sentence that carry its meaning: four letters or more, no common ones, and one form for one and many. */
const matters = (said: string): ReadonlySet<string> => new Set((said.toLowerCase().match(/[\p{L}\p{N}]{4,}/gu) ?? []).filter((w) => !COMMON.has(w)).map((w) => w.replace(/s$/, "")));
/** Whether an article covers a question: more than half of the words that carry its meaning are in the title or the search words. */
const covers = (article: Rec, asked: string): boolean => {
  const keywords = article.value["keywords"], words = [...matters(asked)];
  const has = matters([text(article, "title"), ...(Array.isArray(keywords) ? keywords as readonly string[] : [])].join(" "));
  return words.length > 0 && words.filter((w) => has.has(w)).length * 2 > words.length;
};
/** The cases that ask one question, under the id of the case that asked it first. */
const together = (f: Facts): ReadonlyMap<string, readonly Rec[]> => {
  const cases = questions(f), first = (r: Rec, seen: readonly string[] = []): string => {
    const before = text(r, "repeat_of"), earlier = cases.find((x) => x.id === before);
    return before === "" || seen.includes(before) ? r.id : earlier ? first(earlier, [...seen, r.id]) : before;
  };
  return grouped(cases, (r) => first(r));
};

const levelRead = found(MetricReading, "the level of each area of keeping knowledge, with what holds it back", (f) => { const rs = levels(f); return rs.length && rs.every((r) => text(r, "note") !== "") ? rs : undefined; });
const aimed = found(Goal, "a goal that stands", (f) => goals(f)[0]);
const UNANSWERED = "unanswered-question", LOOKED = "what-people-cannot-look-up", GAPS = "gaps-in-kept-knowledge";

export const a13_5_2_3 = activity({
  title: "Identify gaps and needs",
  entry: both(levelRead, aimed),
  exit: leftBehind("the search for gaps is asked to be written up, and every gap and unanswered question it already shows has its request", [
    { record: Request, which: requestsFor(ResearchSynthesis, LOOKED), fields: RAISED },
    { record: Request, which: requestsFor(KnowledgeArticle, UNANSWERED), fields: RAISED, unless: "every question asked so far has its article" },
    { record: Request, which: requestsFor(AuditFinding, GAPS), fields: RAISED, unless: "no area falls short" },
    { record: Request, which: requestsFor(CorrectiveAction, GAPS), fields: RAISED, unless: "no area falls short" },
  ], [SupportCase, KnowledgeArticle]),
  tasks: {
    "13.5.2.3.N1": request({
      title: "Ask for an article on each question nobody can look up", from: "13.5.2.3", wants: KnowledgeArticle, subject: UNANSWERED, reads: [], mayRead: [SupportCase, KnowledgeArticle], prompt: prompts.unanswered,
      due: (f) => [...together(f)].filter(([, cases]) => !cases.some((r) => approved(f).some((a) => covers(a, text(r, "summary"))))).map(([of, cases]) => {
        const gone = all(f, KnowledgeArticle).filter((a) => ["retired", "superseded"].includes(text(a, "status")) && cases.some((r) => covers(a, text(r, "summary"))));
        return {
          of, inputs: { cases: show(cases, "opened", "summary", "status", "resolution", "repeat_of"), approved_articles: show(approved(f), "title", "keywords"), articles_no_longer_in_use: show(gone, "title", "keywords") },
          basis: [...basisOf(SupportCase, cases), ...basisOf(KnowledgeArticle, gone)],
        };
      }),
    }),
    "13.5.2.3.N2": request({
      title: "Ask for the search for gaps to be written up", from: "13.5.2.3", wants: ResearchSynthesis, subject: LOOKED, reads: [MetricReading, Goal], mayRead: [SupportCase], prompt: prompts.howToLook,
      due: (f) => [{
        inputs: { today: f.today, goals: show(goals(f), "statement", "due"), areas: show(levels(f), "entity", "value", "note"), questions: show(questions(f), "kind", "opened", "summary") },
        basis: [...basisOf(SupportCase, questions(f)), ...basisOf(MetricReading, levels(f)), ...basisOf(Goal, goals(f))],
      }],
    }),
    "13.5.2.3.N3": request({
      title: "Ask for the gaps to be put on file", from: "13.5.2.3", wants: AuditFinding, subject: GAPS, reads: [MetricReading, Goal], mayRead: [SupportCase], prompt: prompts.gaps,
      due: (f) => (!short(f).length ? [] : [{
        inputs: { areas: show(short(f), "entity", "value", "note"), goals: show(goals(f), "statement", "due"), questions: show(questions(f), "summary", "repeat_of") },
        basis: [...basisOf(MetricReading, short(f)), ...basisOf(Goal, goals(f)), ...basisOf(SupportCase, questions(f))],
      }]),
    }),
    "13.5.2.3.N4": request({
      title: "Ask for the steps that close the gaps", from: "13.5.2.3", wants: CorrectiveAction, subject: GAPS, reads: [MetricReading, Goal], mayRead: [KnowledgeArticle], prompt: prompts.closing,
      due: (f) => (!short(f).length ? [] : [{
        inputs: { today: f.today, areas: show(short(f), "entity", "value", "note"), goals: show(goals(f), "statement", "due"), articles: show(all(f, KnowledgeArticle), "title", "owner", "status") },
        basis: [...basisOf(MetricReading, short(f)), ...basisOf(KnowledgeArticle, all(f, KnowledgeArticle)), ...basisOf(Goal, goals(f))],
      }]),
    }),
  },
});
