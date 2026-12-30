// 13.5.4.2 "Sustain awareness and engagement", as ./writes.ts says it: approved articles can be found and say who may read them,
// it is known how to reach each group, somebody looks at whether answers are used, and an aim and the right to agree words are asked for.

import { modify, placeOf } from "../../../../engine/program/acts.ts";
import { activity, both, task, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestsFor } from "../../activity-parts.ts";
import { approved, entries, figure, found, lastReading, show, some, text, usedIsMeasured, usedMeasure } from "../kept-knowledge.ts";

export const prompts = {
  searchWords: {
    id: "searchWords",
    text: "In keywords, write the words somebody with this question would type to find the article: the thing it is about, what they were trying to do, and other everyday words for the same. Give between three and eight, each a word or a very short phrase. Take them from the title and from what the person was trying to do. Leave out words that would fit any article.",
  },
  lookFirst: {
    id: "lookFirst",
    text: "Ask for an aim on how people use what is written down. Say what they should do differently, which is to look before they ask, with today's figure and the figure to reach. A reading that counted no articles is no figure, and neither is a missing one: then say that nobody has counted yet. Say that a person has still to name the day. Give no day of your own.",
  },
  whoAgrees: {
    id: "whoAgrees",
    text: "Ask for the right to agree to the words that point people to articles. Say who agrees to them before staff hear them, and who does when customers or the public will read them too. Name only roles on the team plan that a person fills. When there is none, the founder agrees to both.",
  },
} as const;

const wordless = (r: Rec): boolean => { const k = r.value["keywords"]; return !(Array.isArray(k) && k.length > 0); };
/** The names and ids of the seats an agent holds. An agent needs no telling. */
const agents = (f: Facts): readonly string[] => all(f, TeamPlan).flatMap((p) => entries(p, "roles")).filter((r) => r["occupant"] === "agent").flatMap((r) => [`${KNOWS}${String(r["id"])}`, String(r["name"] ?? "")]);
/** How 13.5.1.7 names its entries: the person or the role, with this before it. */
const KNOWS = "knowledge-";
const people = (r: Rec, f: Facts): boolean => r.id.startsWith(KNOWS) && r.value["status"] !== "retired" && !agents(f).some((a) => a === r.id || a === r.value["name"]);
const unreached = (r: Rec, f: Facts): boolean => people(r, f) && (!text(r, "channel") || !text(r, "knows"));
const mine = (r: Rec, f: Facts): boolean => r.id === usedMeasure(f)?.id;

/** The last count of whether answers are used, and the same when it counted something. */
const reading = (f: Facts): Rec | undefined => { const m = usedMeasure(f); return m && lastReading(f, m.id); };
const counted = (f: Facts): Rec | undefined => { const r = reading(f); return r && figure(r, "count") !== 0 ? r : undefined; };
/** Whether answers are used less than the measure aims for, or nobody has counted. A measure with no target asks for no more than a count. */
const worse = (f: Facts): boolean => {
  const now = figure(counted(f), "value"), aim = usedMeasure(f)?.value["target"] as { readonly value: number; readonly direction: string } | undefined;
  return now === null || (aim !== undefined && (aim.direction === "down" ? now > aim.value : now < aim.value));
};
const outside = (f: Facts): readonly Rec[] => approved(f).filter((r) => ["customer", "public"].includes(text(r, "audience")));
const LOOK = "looking-answers-up", WORDS = "words-that-point-to-articles";

export const a13_5_4_2 = activity({
  title: "Sustain awareness and engagement",
  entry: both(found(KnowledgeArticle, "an article that is approved", (f) => approved(f)[0]), usedIsMeasured),
  exit: leftBehind("somebody looks at whether answers are used, and the people who should use them can be reached and can find them", [
    { record: Metric, which: mine, fields: ["report_frequency", "reviewer"] },
    { record: KnowledgeArticle, which: (r) => r.value["status"] === "approved" && !(wordless(r) && !text(r, "audience")), fields: ["keywords", "audience"], unless: "no article lacks its search words or its readers" },
    { record: ProjectStakeholderRegister, which: (r, f) => people(r, f) && (text(r, "channel") !== "" || text(r, "knows") !== ""), fields: ["attitude", "knows", "channel"], unless: `${placeOf(ProjectStakeholderRegister)} holds nobody who still has to be reached` },
    { record: Request, which: requestsFor(Goal, LOOK), fields: RAISED, unless: "answers are used as much as the measure aims for" },
    { record: Request, which: requestsFor(DecisionRights, WORDS), fields: RAISED, unless: "every article is only for the people of the business" },
  ], [MetricReading, TeamPlan]),
  tasks: {
    "13.5.4.2.N1": task.worker.generate({
      title: "Write the words that find each article", act: modify(KnowledgeArticle, ["keywords"]), reads: [KnowledgeArticle], prompt: prompts.searchWords, fills: ["keywords"],
      each: (f) => approved(f).filter(wordless).map((r) => ({ about: r.id, inputs: { article: show([r], "title", "issue", "environment") }, fixed: { id: r.id } })),
    }),
    "13.5.4.2.N2": task.person({
      title: "Say who may read each article", act: modify(KnowledgeArticle, ["audience"]), reads: [KnowledgeArticle],
      asks: { id: "mayRead", text: "Who may read each of these articles: only us, our customers or anyone?" }, only: (r) => r.value["status"] === "approved" && !text(r, "audience"), fill: ["audience"], confirm: {},
    }),
    "13.5.4.2.N3": task.person({
      title: "Say how to reach each group and what it knows", act: modify(ProjectStakeholderRegister, ["attitude", "knows", "channel"], { ids: [KNOWS] }), reads: [ProjectStakeholderRegister], mayRead: [TeamPlan],
      asks: { id: "reach", text: "For each of these people or groups: does it look things up today or ask somebody, what does it already know about where answers are kept, and how does it like to hear from you?" },
      only: unreached, fill: ["attitude", "knows", "channel"], confirm: () => ({}),
    }),
    "13.5.4.2.N4": task.person({
      title: "Say who looks at whether answers are used", act: modify(Metric, ["report_frequency", "reviewer"]), reads: [Metric],
      asks: { id: "looks", text: "How often do you want to see whether the written answers are used, and who looks at it and decides what to do?" },
      only: (r, f) => mine(r, f) && (!r.value["report_frequency"] || !text(r, "reviewer")), fill: ["report_frequency", "reviewer"], confirm: {},
    }),
    "13.5.4.2.N5": request({
      title: "Ask for an aim on looking answers up", from: "13.5.4.2", wants: Goal, subject: LOOK, reads: [KnowledgeArticle, Metric], mayRead: [MetricReading], prompt: prompts.lookFirst,
      due: (f) => (!worse(f) ? [] : [{
        inputs: { measure: show(some(usedMeasure(f)), "name", "measurement_function", "unit", "target"), last_reading: show(some(reading(f)), "value", "count", "as_of"), articles: show(approved(f), "title", "reuse_count") },
        basis: [...basisOf(MetricReading, some(counted(f))), ...basisOf(Metric, some(usedMeasure(f))), ...basisOf(KnowledgeArticle, approved(f))],
      }]),
    }),
    "13.5.4.2.N6": request({
      title: "Ask who may agree to the words", from: "13.5.4.2", wants: DecisionRights, subject: WORDS, reads: [KnowledgeArticle], mayRead: [TeamPlan], prompt: prompts.whoAgrees,
      due: (f) => (outside(f).length ? [{
        inputs: { articles: show(outside(f), "title", "audience"), seats: all(f, TeamPlan).flatMap((p) => entries(p, "roles")) }, basis: [...basisOf(KnowledgeArticle, outside(f)), ...basisOf(TeamPlan, all(f, TeamPlan))],
      }] : []),
    }),
  },
});
