// 13.6.4.3 "Audit content compliance", as ./writes.ts says.

import { placeOf } from "../../../../engine/program/acts.ts";
import { activity, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { addDays } from "../../../../platform/clock.ts";
import { Audit } from "../../../../records/types/audit.record.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { ControlTest } from "../../../../records/types/control-test.record.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { KnowledgeSources } from "../../../../records/types/knowledge-sources.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { basisOf, leftBehind, RAISED, request, requestsFor } from "../../activity-parts.ts";
import { articleKind, articles, contentAudits, contentRules, duties, keptTooLong, laws, mapBasis, NOT_OURS, show, textOf } from "./parts.ts";

export const prompts = {
  resultOfTheCheck: {
    id: "resultOfTheCheck",
    text: `Write the result to put on the planned check you are given. It is the same check, so ask for no second one. Say what content was looked at and who looked, each rule and law it was held to, how many of them were met, and whether the whole is good enough. Use the counts you are given and count nothing again. The whole is good enough only when no article is late to be read again, none is kept past its day and no law was missed. When it falls short, say what has to happen first. ${NOT_OURS} The records do not show whether a person could open what they should not, so say that this was not looked at when a rule is about who sees content.`,
  },
  eachRuleAnswered: {
    id: "eachRuleAnswered",
    text: `Give an answer for each rule and each law: how many pieces were looked at, how many failed, and whether it is met, met in part or not met. Two rules hold for every article: it is read again by its day, and it is not kept past the day it may be deleted from. An article with no such day has not failed. A law is met unless its status says missed. Use the counts you are given and count nothing again. ${NOT_OURS} Mark a rule the records cannot settle as not looked at.`,
  },
  whatWasNotMet: {
    id: "whatWasNotMet",
    text: "Write up each rule or law that was not met: what it asks for, and what was there instead. Name each article and the day it passed. An article late to be read again breaks the rule that each is read by its day. One kept past its day breaks the rule on how long content is kept. For a missed law, say what the law asks for and that it was not done. Give no cause that the records do not show.",
  },
  closeEachGap: {
    id: "closeEachGap",
    text: "For each gap, ask for the one change that would close it, who makes it, and that it is done by the day in wanted_by. An article late to be read again is read again. One kept past its day is deleted, unless a law still asks for it. The keeper of articles closes a gap in an article. When has_keeper is false, the founder does, and you say that no keeper of articles is on record or named yet. The person who answers for a missed law puts that right.",
  },
  gapThatStays: {
    id: "gapThatStays",
    text: "These laws were missed and that cannot be put right. For each, say what was not done, why it cannot be cured, what the authority named could do about it, and what the business does to live with it from now on. Claim no penalty that the records do not name.",
  },
} as const;

/** How long somebody gets to close a gap. */
const DAYS_TO_CLOSE = 14;
/** The checks of content that are planned or under way. */
const open = (f: Facts): readonly Rec[] => contentAudits(f).filter((r) => r.value["status"] !== "completed" && r.value["status"] !== "cancelled");
const late = (r: Rec, today: string): boolean => (textOf(r, "review_due") ?? today) < today;
const gaps = (f: Facts): readonly Rec[] => articles(f).filter((r) => late(r, f.today) || keptTooLong(r, f.today));
const missed = (f: Facts): readonly Rec[] => duties(f).filter((r) => r.value["status"] === "missed");
const stays = (r: Rec): boolean => r.value["cure"] === "not-curable";
const curable = (f: Facts): readonly Rec[] => missed(f).filter((r) => !stays(r));

const pieces = (f: Facts, rs: readonly Rec[]) => rs.map((r) => ({ ...show([r], "title", "review_due", "retain_until")[0], late_to_be_read: late(r, f.today), kept_too_long: keptTooLong(r, f.today) }));
const held = (f: Facts) => ({
  today: f.today, rules: show(contentRules(f), "question", "answer"), ...laws(f, "status", "owner"), articles: pieces(f, articles(f)),
  counts: { articles: articles(f).length, late_to_be_read: articles(f).filter((r) => late(r, f.today)).length, kept_too_long: articles(f).filter((r) => keptTooLong(r, f.today)).length, laws: duties(f).length, laws_missed: missed(f).length },
});
const heldBasis = (f: Facts) => [...basisOf(DecisionRecord, contentRules(f)), ...basisOf(Obligation, duties(f)), ...basisOf(KnowledgeArticle, articles(f))];

const CHECK = "content-check", RESULT = "result-of-content-check";
const NEEDS = [Audit, DecisionRecord, KnowledgeArticle];

export const checkTheContent = activity({
  title: "Audit content compliance",
  entry: {
    says: `${placeOf(Audit)} holds a check of content that is not over, ${placeOf(DecisionRecord)} holds a rule on content that was decided, and ${placeOf(KnowledgeArticle)} holds an article in use`,
    reads: NEEDS.map(placeOf), holds: (f) => open(f).length > 0 && contentRules(f).length > 0 && articles(f).length > 0,
  },
  exit: leftBehind("every rule and law the content is held to has an answer, and each gap is asked to be closed or carried knowingly", [
    { record: Request, which: requestsFor(Audit, RESULT), fields: RAISED },
    { record: Request, which: requestsFor(ControlTest, CHECK), fields: RAISED },
    { record: Request, which: requestsFor(AuditFinding, CHECK), fields: RAISED, unless: "every rule and law is met" },
    { record: Request, which: requestsFor(CorrectiveAction, CHECK), fields: RAISED, unless: "there is no gap that can be closed" },
    { record: Request, which: requestsFor(Risk, CHECK), fields: RAISED, unless: "every gap can be closed" },
  ], [Obligation, KnowledgeSources]),
  tasks: {
    "13.6.4.3.N1": request({
      title: "Ask for the result on the planned check", from: "13.6.4.3", wants: Audit, subject: RESULT, reads: NEEDS, mayRead: [Obligation], prompt: prompts.resultOfTheCheck,
      due: (f) => open(f).map((a) => ({ of: a.id, inputs: { check: show([a], "title", "scope", "criteria", "auditor", "period_start", "period_end"), ...held(f) }, basis: [...basisOf(Audit, [a]), ...heldBasis(f)] })),
    }),
    "13.6.4.3.N2": request({
      title: "Ask for an answer on each rule and law", from: "13.6.4.3", wants: ControlTest, subject: CHECK, reads: NEEDS, mayRead: [Obligation], prompt: prompts.eachRuleAnswered,
      due: (f) => open(f).map((a) => ({ of: a.id, inputs: held(f), basis: heldBasis(f) })),
    }),
    "13.6.4.3.N3": request({
      title: "Ask for each gap to be put on file", from: "13.6.4.3", wants: AuditFinding, subject: CHECK, reads: NEEDS, mayRead: [Obligation], prompt: prompts.whatWasNotMet,
      due: (f) => (gaps(f).length + missed(f).length ? open(f).map((a) => ({
        of: a.id, inputs: { today: f.today, rules: show(contentRules(f), "question", "answer"), articles: pieces(f, gaps(f)), missed_laws: show(missed(f), "title", "basis", "status") },
        basis: [...basisOf(KnowledgeArticle, gaps(f)), ...basisOf(Obligation, missed(f))],
      })) : []),
    }),
    "13.6.4.3.N4": request({
      title: "Ask for the change that closes each gap", from: "13.6.4.3", wants: CorrectiveAction, subject: CHECK, reads: NEEDS, mayRead: [Obligation, KnowledgeSources], prompt: prompts.closeEachGap,
      due: (f) => (gaps(f).length + curable(f).length ? open(f).map((a) => ({
        of: a.id,
        inputs: {
          today: f.today, wanted_by: addDays(f.today, DAYS_TO_CLOSE), articles: pieces(f, gaps(f)), missed_laws: show(curable(f), "title", "owner"),
          has_keeper: articleKind(f)?.owner !== undefined, keeper_of_articles: articleKind(f)?.owner,
        },
        basis: [...basisOf(KnowledgeArticle, gaps(f)), ...(gaps(f).length && articleKind(f) ? mapBasis(f) : []), ...basisOf(Obligation, curable(f))],
      })) : []),
    }),
    "13.6.4.3.N5": request({
      title: "Ask for each gap that stays to be carried knowingly", from: "13.6.4.3", wants: Risk, subject: CHECK, reads: [...NEEDS], mayRead: [Obligation], prompt: prompts.gapThatStays,
      due: (f) => { const lost = missed(f).filter(stays); return lost.length ? open(f).map((a) => ({ of: a.id, inputs: { laws: show(lost, "title", "basis", "authority", "cure") }, basis: basisOf(Obligation, lost) })) : []; },
    }),
  },
});
