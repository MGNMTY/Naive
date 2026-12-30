// 13.6.4.5 "Perform content audits", as ./writes.ts says.

import { create, modify, placeOf } from "../../../../engine/program/acts.ts";
import { activity, task, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { ContentReview } from "../../../../records/types/content-review.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { KnowledgeSources } from "../../../../records/types/knowledge-sources.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestsFor } from "../../activity-parts.ts";
import { articleKind, articles, contentRules, keptTooLong, mapBasis, show, textOf } from "./parts.ts";

export const prompts = {
  readTheArticle: {
    id: "readTheArticle",
    text: "Read this article and say how each check comes out. Check true, current, complete, duplicate, plain and findable. True: what it says agrees with the rules and the other articles you are given. Current: no day set for it has passed. Complete: it says all that somebody needs to do what the issue asks. Duplicate: it passes when no other article in the list answers the same question. Plain: a reader can follow each step at once. Findable: its title and search words are the ones a person would use. Give pass, fail or not-checked, and what you saw. Mark a check as not-checked when the records you are given cannot settle it, and say what is missing. Never pass what you could not check. Then advise use, change, merge or retire, and give the reason in one or two plain sentences. Advise merge only when you name the other article. A person decides on your advice.",
  },
  articleBreaksARule: {
    id: "articleBreaksARule",
    text: "Put on file which rule this article breaks. When no_owner is true, the rule is that each article names the person who looks after it, and this one names nobody. Say who is asked about it: the keeper of articles, or the founder when has_keeper is false, and then say that no keeper is on record or named yet. When kept_too_long is true, the rule is the one on how long content is kept: say what it asks and the day the article could have gone. When both are true, say both. Say how serious it is. An article with no owner that can still be used is minor. One kept past its day and still open to customers or the public is serious.",
  },
} as const;

const CHECK = "content-check-", BREAKS = "article-that-breaks-a-rule";
/** The articles in use that can be opened. When the map says articles are kept in an outside tool, none can be unless that tool is connected. */
const readable = (f: Facts): readonly Rec[] => {
  const place = articleKind(f)?.system_of_record ?? "venture";
  return place === "venture" || all(f, Connection).some((c) => c.id === place && c.value["status"] === "connected") ? articles(f) : [];
};
const reviewId = (article: Rec, day: string): string => `${CHECK}${article.id}-${day}`;
/** The days on which this check read an article. */
const readOn = (article: Rec, f: Facts): readonly string[] => all(f, ContentReview).filter((r) => r.value["article"] === article.id && r.id.startsWith(CHECK)).flatMap((r) => textOf(r, "reviewed_on") ?? []).toSorted();
const noOwner = (r: Rec): boolean => r.value["owner"] === undefined;
/** The decision that says how long this article is kept. */
const keptBy = (r: Rec, f: Facts): readonly Rec[] => contentRules(f).filter((d) => d.id === (r.value["retain_until"] as { readonly rule?: string } | undefined)?.rule);

export const readTheContent = activity({
  title: "Perform content audits",
  entry: {
    says: `${placeOf(KnowledgeArticle)} holds an article in use that can be opened, and ${placeOf(DecisionRecord)} holds a rule on content that was decided`,
    reads: [KnowledgeArticle, DecisionRecord, KnowledgeSources, Connection].map(placeOf), holds: (f) => readable(f).length > 0 && contentRules(f).length > 0,
  },
  exit: leftBehind("every article in use has been read and carries the day, with a review that says what was found, and each one that breaks a rule is asked to be put on file", [
    { record: ContentReview, which: (r) => r.id.startsWith(CHECK), fields: ["id", "article", "reviewed_on", "reviewer", "read_as", "checks", "advice", "reason"] },
    {
      record: KnowledgeArticle, which: (r, f) => readable(f).includes(r), fields: ["reviewed"],
      wrong: (r, f) => { const day = readOn(r, f).at(-1); return day === undefined ? "has no review that says what was found" : (textOf(r, "reviewed") ?? "") < day ? "does not carry the day it was read" : null; },
    },
    { record: Request, which: requestsFor(AuditFinding, BREAKS), fields: RAISED, unless: "no article breaks a rule" },
  ], [KnowledgeSources, Connection]),
  tasks: {
    "13.6.4.5.N1": task.worker.generate({
      title: "Read each article and say what was found", act: create(ContentReview, "id", { ids: [CHECK] }), reads: [KnowledgeArticle, DecisionRecord], mayRead: [KnowledgeSources, Connection], prompt: prompts.readTheArticle, fills: ["checks", "advice", "reason"],
      each: (f) => readable(f).map((a) => ({
        about: reviewId(a, f.today),
        inputs: {
          today: f.today, article: show([a], "title", "issue", "environment", "cause", "resolution", "keywords", "audience", "review_due", "retain_until"),
          other_articles: show(articles(f).filter((x) => x !== a), "title", "issue"), rules: show(contentRules(f), "question", "answer"),
        },
        fixed: { id: reviewId(a, f.today), article: a.id, reviewed_on: f.today, reviewer: "capabilities-agent", read_as: "program" },
      })),
    }),
    // Only an article whose review was written gets the date, so one that nobody read never looks read.
    "13.6.4.5.N2": task.code.compute({
      title: "Put the day of reading on each article read", act: modify(KnowledgeArticle, ["reviewed"]), reads: [KnowledgeArticle, ContentReview], mayRead: [KnowledgeSources, Connection],
      compute: (f) => readable(f).filter((a) => readOn(a, f).includes(f.today)).map((a) => ({ id: a.id, value: { ...a.value, reviewed: f.today } })),
    }),
    "13.6.4.5.N3": request({
      title: "Ask for each article that breaks a rule to be put on file", from: "13.6.4.5", wants: AuditFinding, subject: BREAKS, reads: [KnowledgeArticle, DecisionRecord], mayRead: [KnowledgeSources, Connection], prompt: prompts.articleBreaksARule,
      due: (f) => readable(f).filter((a) => noOwner(a) || keptTooLong(a, f.today)).map((a) => ({
        of: a.id,
        inputs: {
          today: f.today, article: show([a], "title", "owner", "audience", "retain_until"), no_owner: noOwner(a), kept_too_long: keptTooLong(a, f.today),
          has_keeper: articleKind(f)?.owner !== undefined, keeper_of_articles: articleKind(f)?.owner, rules: show(keptTooLong(a, f.today) ? keptBy(a, f) : [], "question", "answer"),
        },
        basis: [...basisOf(KnowledgeArticle, [a]), ...(noOwner(a) && articleKind(f) ? mapBasis(f) : []), ...(keptTooLong(a, f.today) ? basisOf(DecisionRecord, keptBy(a, f)) : [])],
      })),
    }),
  },
});
