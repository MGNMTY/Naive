// 13.6.1.4 "Develop core content management methodologies": the one procedure for content, who keeps each piece, and the
// measure that shows whether it works.

import { create, modify } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, both, task, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { PublicationPolicy } from "../../../../records/types/publication-policy.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestsFor } from "../../activity-parts.ts";
import { articleInUse, inUse, listOf, PROCEDURE, settled, show, strategy } from "./content-parts.ts";

export const prompts = {
  contentProcedure: {
    id: "contentProcedure",
    text: "Write the one procedure every piece of content follows. The purpose says what the business gets when every piece is treated the same way, and rests on what the content is for. The steps go from the need for a piece to taking it down: look for one that answers the need already, write it, have somebody who did not write it sign it off, make it easy to find by the words people would search for, and read it again on its day to keep, change or retire it. Give each step a short id in small letters and hyphens, what is done, and who does it. Mark the step that signs it off as a control point. Use the approvers and the checks each channel has already. With no channel on record, one person who did not write the piece reads it and signs it off.",
  },
  whatComesFirst: {
    id: "whatComesFirst",
    text: "Each article you are given is in use and nobody has ever used it. Ask for two rules: how to tell which content matters most and is dealt with first, and when a piece comes down and whether it is then kept in store or deleted. The first rests on what the content is for. Name the articles nobody has used.",
  },
  readFirst: {
    id: "readFirst",
    text: "Content can go out today without a person having read it. Ask for the checks each channel should make before a piece goes out: the facts, the law, the wording, and whether a real reader can use it. Say which channel has no check by a reader and what is checked there now. When there is no publication policy, say that no channel has a check on record. Say who reads the articles, and who should read which kind of piece first.",
  },
} as const;

const KEPT_UP = "content-kept-up-to-date";
const unkept = (r: Rec): boolean => r.value["status"] === "approved" && (r.value["owner"] === undefined || r.value["review_due"] === undefined);
/** An article nobody has used. One that does not say how often it was used is not taken for one. */
const unused = (f: Facts): readonly Rec[] => inUse(f).filter((r) => r.value["reuse_count"] === 0);
type Channel = { readonly checks?: readonly { readonly kind?: unknown }[] };
const channels = (f: Facts): readonly Channel[] => all(f, PublicationPolicy).flatMap((p) => listOf<Channel>(p, "channels"));
/** Whether something can go out that no person has read: there is no policy, or a channel in it has no review. */
const unread = (f: Facts): boolean => !all(f, PublicationPolicy).length || channels(f).some((c) => !c.checks?.some((k) => k.kind === "review"));

export const methods = activity({
  title: "Develop core content management methodologies",
  entry: both(settled, articleInUse),
  exit: leftBehind("one draft procedure says how content is looked after, and one measure shows whether it works", [
    { record: Process, which: (r) => r.id === PROCEDURE, fields: ["id", "name", "purpose", "owner", "trigger", "steps", "status"] },
    { record: KnowledgeArticle, which: (r) => r.value["status"] === "approved" && (r.value["owner"] !== undefined || r.value["review_due"] !== undefined), fields: ["owner", "review_due"], unless: "no article in use has an owner or a day to be read again" },
    { record: Metric, which: (r) => r.id === KEPT_UP, fields: ["id", "name", "information_need", "kind", "entity", "attribute", "unit", "measurement_function", "target"] },
    { record: Request, which: requestsFor(Policy, "which-content-comes-first"), fields: RAISED, unless: "every article in use has been used" },
    { record: Request, which: requestsFor(PublicationPolicy, "content-read-before-it-goes-out"), fields: RAISED, unless: "every channel has a check by a reader" },
  ], [PublicationPolicy]),
  tasks: {
    "13.6.1.4.N1": leaving(task.worker.generate({
      title: "Write the procedure for content", act: create(Process, "id", { ids: [PROCEDURE] }), reads: [DecisionRecord, KnowledgeArticle], mayRead: [PublicationPolicy], prompt: prompts.contentProcedure, fills: ["purpose", "steps"],
      each: (f) => [{
        about: PROCEDURE, inputs: { content_is_for: strategy(f)[0]?.value["answer"], articles: show(inUse(f), "keywords", "owner"), channels: channels(f) },
        fixed: { id: PROCEDURE, name: "Look after content", trigger: "somebody needs content that is not there, or a piece is due to be read again", status: "draft" },
      }],
    }), ["owner"]),
    "13.6.1.4.N2": task.person({
      title: "Say who answers for the procedure", act: create(Process, "id", { ids: [PROCEDURE] }), reads: [DecisionRecord],
      asks: { id: "procedureOwner", text: "Who answers for this procedure?" }, only: (r) => r.id === PROCEDURE, fill: ["owner"], confirm: {},
    }),
    "13.6.1.4.N3": task.person({
      title: "Say who keeps each article and when it is read again", act: modify(KnowledgeArticle, ["owner", "review_due"]), reads: [KnowledgeArticle],
      asks: { id: "keeper", text: "Who keeps each of these pieces right, and by what day must it be read again?" }, only: unkept, fill: ["owner", "review_due"], confirm: {},
    }),
    "13.6.1.4.N4": leaving(task.code.compute({
      title: "Define the measure of whether content is kept up to date", act: create(Metric, "id", { ids: [KEPT_UP] }), reads: [KnowledgeArticle],
      compute: () => [{ id: KEPT_UP, value: {
        id: KEPT_UP, name: "Content kept up to date", information_need: "Can a reader trust that what they find is still true?", kind: "indicator", entity: "knowledge articles", attribute: "owned and read again by its day", unit: "percent",
        measurement_function: "approved articles with an owner whose review_due has not passed, over all approved articles",
      } }],
    }), ["target"]),
    "13.6.1.4.N5": task.person({
      title: "Say how much of the content must be up to date", act: create(Metric, "id", { ids: [KEPT_UP] }), reads: [KnowledgeArticle],
      asks: { id: "target", text: "How much of the content must be up to date for you to trust it?" }, only: (r) => r.id === KEPT_UP, fill: ["target"], confirm: {},
    }),
    "13.6.1.4.N6": request({
      title: "Ask for the rule on what comes first and what comes down", from: "13.6.1.4", wants: Policy, subject: "which-content-comes-first", reads: [DecisionRecord, KnowledgeArticle], prompt: prompts.whatComesFirst,
      due: (f) => { const rs = unused(f); return rs.length ? [{ inputs: { content_is_for: strategy(f)[0]?.value["answer"], never_used: show(rs, "title", "reuse_count") }, basis: [...basisOf(DecisionRecord, strategy(f)), ...basisOf(KnowledgeArticle, rs)] }] : []; },
    }),
    "13.6.1.4.N7": request({
      title: "Ask for a reader before content goes out", from: "13.6.1.4", wants: PublicationPolicy, subject: "content-read-before-it-goes-out", reads: [KnowledgeArticle], mayRead: [PublicationPolicy], prompt: prompts.readFirst,
      due: (f) => (unread(f) ? [{ inputs: { articles: show(inUse(f), "title", "audience"), channels: channels(f) }, basis: [...basisOf(KnowledgeArticle, inUse(f)), ...basisOf(PublicationPolicy, all(f, PublicationPolicy))] }] : []),
    }),
  },
});
