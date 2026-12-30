// 13.6.1.8 "Manage content intelligence and insights": how often written content settles a question, and what to write,
// put right or take down next.

import { create, modify, placeOf } from "../../../../engine/program/acts.ts";
import { activity, both, task, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Publications } from "../../../../records/types/publications.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestsFor } from "../../activity-parts.ts";
import { COUNTED_FROM, inUse, listOf, show } from "./content-parts.ts";

export const prompts = {
  answerMissing: {
    id: "answerMissing",
    text: "People asked these questions last month, all for the same reason, and no article in use answers them. Ask for the one piece that would. Say whether a new article is to be written or which of the articles you are given is to be corrected, and name the questions that show why. Do not write the answer itself. When a page that is out in public shows an older version, its entry says stale: name that page and say that it comes first. When nothing is stale, say that what is out is up to date. When no pages are given, say nothing about pages.",
  },
  putRight: {
    id: "putRight",
    text: "Ask for this one article to be corrected or taken down, and say what shows it. When another article names it under supersedes, that one is kept, so ask for this one to be taken down. When its review_due is before today, ask for it to be read again and put right. When nobody ever used it, ask for it to be corrected or taken down. When a page that is out in public shows an older version, its entry says stale: name that page and say that it comes first. When nothing is stale, say that what is out is up to date. When no pages are given, say nothing about pages.",
  },
} as const;

/** What the measure of content use counts, as its record says it. The reading is of the measure with this attribute. */
export const ATTRIBUTE = "settled by an article";
/** The first and the last day of the month before a day. */
const monthBefore = (day: string): { readonly first: string; readonly last: string } => {
  const last = new Date(`${day.slice(0, 7)}-01T00:00:00Z`);
  last.setUTCDate(0);
  const end = last.toISOString().slice(0, 10);
  return { first: `${end.slice(0, 7)}-01`, last: end };
};
/** The cases opened in the month before this one. */
const asked = (f: Facts): readonly Rec[] => { const m = monthBefore(f.today).first.slice(0, 7); return all(f, SupportCase).filter((r) => String(r.value["opened"]).startsWith(m)); };
const measure = (f: Facts): Rec | undefined => all(f, Metric).find((r) => r.value["status"] === "active" && r.value["attribute"] === ATTRIBUTE);
/** The id of last month's reading. */
const readingId = (f: Facts): string => `${measure(f)?.id}-${monthBefore(f.today).last}`;
const somebodyAsked: Guard = { says: `${placeOf(SupportCase)} holds a case opened last month (${SupportCase.id})`, reads: [placeOf(SupportCase)], holds: (f) => asked(f).length > 0 };
const agreed: Guard = { says: `${placeOf(Metric)} holds an active measure (${Metric.id}) whose attribute is "${ATTRIBUTE}"`, reads: [placeOf(Metric)], holds: (f) => measure(f) !== undefined };

const casesOf = (r: Rec): readonly string[] => listOf<string>(r, "cases");
const answered = (f: Facts, c: Rec): boolean => inUse(f).some((a) => casesOf(a).includes(c.id));
const settledCase = (c: Rec): boolean => c.value["status"] === "resolved" || c.value["status"] === "closed";
/** The other articles in use that name a case this one names too. */
const twins = (f: Facts, r: Rec): readonly Rec[] => inUse(f).filter((a) => a.id !== r.id && casesOf(a).some((c) => casesOf(r).includes(c)));
const replaces = (a: Rec, b: Rec): boolean => a.value["supersedes"] === b.id;
/** Whether two articles that say the same thing still wait for a person to say which one stays. */
const doubled = (r: Rec, f: Facts): boolean => inUse(f).some((a) => a.id === r.id) && twins(f, r).some((a) => !replaces(a, r) && !replaces(r, a));

/** The questions no article answers, by the reason people gave. One with no known reason tells nobody what to write. */
const unanswered = (f: Facts): readonly { readonly reason: string; readonly cases: readonly Rec[] }[] => {
  const open = asked(f).filter((c) => typeof c.value["reason"] === "string" && c.value["reason"] !== "unknown" && !answered(f, c));
  return [...new Set(open.map((c) => String(c.value["reason"])))].map((reason) => ({ reason, cases: open.filter((c) => c.value["reason"] === reason) }));
};
/** The articles in use that nobody used, whose day has passed, or that another replaced. */
const toPutRight = (f: Facts): readonly Rec[] => inUse(f).filter((r) => r.value["reuse_count"] === 0 || (typeof r.value["review_due"] === "string" && r.value["review_due"] < f.today) || inUse(f).some((a) => replaces(a, r)));
const pages = (f: Facts) => all(f, Publications).flatMap((p) => listOf(p, "entries"));
const FIELDS = ["title", "issue", "reuse_count", "review_due", "supersedes"] as const;

export const intelligence = activity({
  title: "Manage content intelligence and insights",
  entry: both(somebodyAsked, agreed),
  exit: leftBehind("one reading says how often content settled a question last month, and what to write or put right is asked for", [
    { record: MetricReading, which: (r, f) => r.id === readingId(f), fields: ["id", "metric", "period_start", "as_of", "value", "count", "components", "source"] },
    { record: Request, which: requestsFor(KnowledgeArticle, "unanswered-questions"), fields: RAISED, unless: "an article names every question with a known reason" },
    { record: Request, which: requestsFor(KnowledgeArticle, "to-put-right"), fields: RAISED, unless: "every article in use is used, on time and the only one of its kind" },
  ], [Publications]),
  tasks: {
    "13.6.1.8.N1": task.code.compute({
      title: "Read how often content settled a question", act: create(MetricReading), reads: [SupportCase, Metric], mayRead: [KnowledgeArticle],
      compute: (f) => {
        const m = measure(f), cases = asked(f), { first, last } = monthBefore(f.today);
        if (!m || !cases.length) return [];
        const settled = cases.filter((c) => settledCase(c) && answered(f, c)).length, id = readingId(f);
        return [{ id, value: {
          id, metric: m.id, period_start: first, as_of: last, value: Math.round(settled / cases.length * 100), count: cases.length, source: COUNTED_FROM,
          components: [{ name: "settled cases an article names", value: settled }, { name: "times the articles were used in all", value: inUse(f).reduce((n, a) => n + Number(a.value["reuse_count"] ?? 0), 0) }],
        } }];
      },
    }),
    "13.6.1.8.N2": task.person({
      title: "Say which of two articles stays", act: modify(KnowledgeArticle, ["supersedes"]), reads: [], mayRead: [KnowledgeArticle],
      asks: { id: "whichStays", text: "These articles say they settled the same question. Which one do you keep, and which does it replace? Say yes to the one you keep and name the other, and say no to the other." },
      only: doubled, fill: ["supersedes"], confirm: {},
      shows: (r, f) => `it settled the same question as ${twins(f, r).map((a) => a.id).join(" and ")}`,
      refuses: (r, f) => (twins(f, r).some((a) => replaces(r, a)) ? null : `it can replace only an article that settled the same question: ${twins(f, r).map((a) => a.id).join(" or ")}`),
    }),
    "13.6.1.8.N3": request({
      title: "Ask for what no article answers", from: "13.6.1.8", wants: KnowledgeArticle, subject: "unanswered-questions", reads: [SupportCase], mayRead: [KnowledgeArticle, Publications], prompt: prompts.answerMissing,
      due: (f) => unanswered(f).map(({ reason, cases }) => ({
        of: reason, inputs: { cases: show(cases, "opened", "summary", "reason"), articles: show(inUse(f), "title", "issue"), pages_out: pages(f) },
        basis: [...basisOf(SupportCase, cases), ...basisOf(KnowledgeArticle, inUse(f)), ...basisOf(Publications, all(f, Publications))],
      })),
    }),
    "13.6.1.8.N4": request({
      title: "Ask for each article to be put right or taken down", from: "13.6.1.8", wants: KnowledgeArticle, subject: "to-put-right", reads: [], mayRead: [KnowledgeArticle, Publications], prompt: prompts.putRight,
      due: (f) => toPutRight(f).map((r) => ({
        of: r.id, inputs: { today: f.today, article: show([r], ...FIELDS), kept_instead: show(inUse(f).filter((a) => replaces(a, r)), "title", "supersedes"), pages_out: pages(f) },
        basis: [...basisOf(KnowledgeArticle, [r]), ...basisOf(Publications, all(f, Publications))],
      })),
    }),
  },
});
