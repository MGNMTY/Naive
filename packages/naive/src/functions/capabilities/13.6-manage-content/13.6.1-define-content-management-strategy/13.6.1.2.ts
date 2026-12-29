// 13.6.1.2 "Develop content management governance model": who looks after the content, how strictly, and the rules that follow.

import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { OrgUnit } from "../../../../records/types/org-unit.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { PublicationPolicy } from "../../../../records/types/publication-policy.record.ts";
import { Publications } from "../../../../records/types/publications.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { activity, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { all, basisOf, leftBehind, RAISED, request, requestsFor } from "../../activity-parts.ts";
import { articleInUse, decided, decision, inUse, listOf, show } from "./content-parts.ts";

export const prompts = {
  waysToLookAfter: {
    id: "waysToLookAfter",
    text: "Read who keeps each article in use, the roles there are, and what has been published. List at least two ways of looking after this content that these people could keep up, each in one plain sentence that says who approves what. Do not say which is best, because a person chooses. When nothing is published, say so in each way. A role that is not filled can do nothing until it is: offer a way that needs it only from the day it is filled. When no other role is filled, the founder does all of it.",
  },
  contentRules: {
    id: "contentRules",
    text: "Ask for the rules on content that follow from what was decided. Say what they are for and whom they bind, what a writer and a keeper of content must do, that this decision settled them, and the day they are read again, a year from today. When nothing is published, say that all of it is read inside only. Rules on wording and approvers that bind already stay as they are, so name them and ask for none of them again. When there is no publication policy, say that nothing covers publishing yet. When it names no guideline, ask for rules on wording as new ones. Promise no work of a role that is not filled.",
  },
  whoOversees: {
    id: "whoOversees",
    text: "Ask for the body that oversees the content as a whole: one person or a small group, and who sits on it. Name only roles that are filled and owners you are given, and follow the way of looking after content that was decided.",
  },
  whoDecides: {
    id: "whoDecides",
    text: "Nothing on record says who approves what goes out. Ask for the rights to decide on content: who decides what is written, what is published, where it is kept and when it comes down. Follow the way of looking after content that was decided, and name only the owners you are given and the founder.",
  },
  whereToAsk: {
    id: "whereToAsk",
    text: "Ask for a place to go for help with content: whom somebody asks when they are stuck with a piece, and who hears of it when that does not settle it. Name only roles that are filled and owners you are given.",
  },
  rulesKept: {
    id: "rulesKept",
    text: "Each article you are given is in use and has no owner or no day to be read again. Ask for a check that the rules on content are kept: what is looked at, who looks, how often, and what they leave as proof. Name the articles and say what each one lacks.",
  },
} as const;

type Role = { readonly id?: unknown; readonly occupant?: unknown; readonly status?: unknown };
const roles = (f: Facts): readonly Role[] => all(f, TeamPlan).flatMap((p) => listOf<Role>(p, "roles"));
/** Whether a person beside the founder holds a role today. */
const others = (f: Facts): boolean => roles(f).some((r) => r.status === "filled" && r.occupant === "person" && r.id !== "founder");
/** The list of what has gone out, when anything has. */
const published = (f: Facts): readonly Rec[] => all(f, Publications).filter((r) => listOf(r, "entries").length > 0);
const out = (f: Facts) => published(f).flatMap((r) => listOf(r, "entries"));
const unkept = (f: Facts): readonly Rec[] => inUse(f).filter((r) => r.value["owner"] === undefined || r.value["review_due"] === undefined);
const LOOKED_AFTER = "how-content-is-looked-after";
const chosen = (f: Facts) => all(f, DecisionRecord).find((r) => r.id === LOOKED_AFTER)?.value["answer"];

const [ways, choose] = decision({
  title: "List the ways the content could be looked after", begins: LOOKED_AFTER, id: () => LOOKED_AFTER, question: "Who looks after what we write, and how strictly?", ways: "options",
  reads: [KnowledgeArticle], mayRead: [TeamPlan, Publications], prompt: prompts.waysToLookAfter,
  inputs: (f) => ({ articles: show(inUse(f), "title", "owner", "audience"), roles: roles(f), published: out(f) }),
  asks: { id: "lookedAfter", text: "Which of these ways do you choose, why is it strict enough and not too strict, and who made this decision?" },
});
/** One ask that is due only while a person beside the founder can take it on. */
const forOthers = (f: Facts) => (others(f) ? [{ inputs: { decided: chosen(f), articles: show(inUse(f), "owner"), roles: roles(f) }, basis: [...basisOf(KnowledgeArticle, inUse(f)), ...basisOf(TeamPlan, all(f, TeamPlan))] }] : []);

export const governance = activity({
  title: "Develop content management governance model",
  entry: articleInUse,
  exit: leftBehind("a person decided how content is looked after, and the rules that follow are asked for", [
    { record: DecisionRecord, which: (r) => r.id === LOOKED_AFTER, fields: decided("options") },
    { record: Request, which: requestsFor(Policy, "looking-after-content"), fields: RAISED },
    { record: Request, which: requestsFor(OrgUnit, "overseeing-content"), fields: RAISED, unless: "nobody beside the founder holds a role" },
    { record: Request, which: requestsFor(DecisionRights, "decisions-on-content"), fields: RAISED, unless: "the publication policy says who approves what goes out" },
    { record: Request, which: requestsFor(Service, "help-with-content"), fields: RAISED, unless: "nobody beside the founder holds a role" },
    { record: Request, which: requestsFor(Control, "rules-on-content-are-kept"), fields: RAISED, unless: "every article in use has an owner and a day to be read again" },
  ], [Publications, PublicationPolicy, TeamPlan]),
  tasks: {
    "13.6.1.2.N1": ways,
    "13.6.1.2.N2": choose,
    "13.6.1.2.N3": request({
      title: "Ask for the rules on content", from: "13.6.1.2", wants: Policy, subject: "looking-after-content", reads: [KnowledgeArticle, DecisionRecord], mayRead: [Publications, PublicationPolicy, TeamPlan], prompt: prompts.contentRules,
      due: (f) => [{
        inputs: { today: f.today, decided: chosen(f), articles: show(inUse(f), "audience", "owner"), published: out(f), publication_policy: show(all(f, PublicationPolicy), "guidelines", "channels"), roles: roles(f) },
        basis: [...basisOf(KnowledgeArticle, inUse(f)), ...basisOf(Publications, published(f)), ...basisOf(PublicationPolicy, all(f, PublicationPolicy)), ...basisOf(TeamPlan, all(f, TeamPlan))],
      }],
    }),
    "13.6.1.2.N4": request({
      title: "Ask for a body that oversees the content", from: "13.6.1.2", wants: OrgUnit, subject: "overseeing-content", reads: [KnowledgeArticle, DecisionRecord], mayRead: [TeamPlan], prompt: prompts.whoOversees, due: forOthers,
    }),
    "13.6.1.2.N5": request({
      title: "Ask who decides on content", from: "13.6.1.2", wants: DecisionRights, subject: "decisions-on-content", reads: [KnowledgeArticle, DecisionRecord], mayRead: [Publications, PublicationPolicy], prompt: prompts.whoDecides,
      due: (f) => (all(f, PublicationPolicy).length ? [] : [{ inputs: { decided: chosen(f), articles: show(inUse(f), "owner"), published: out(f) }, basis: [...basisOf(KnowledgeArticle, inUse(f)), ...basisOf(Publications, published(f))] }]),
    }),
    "13.6.1.2.N6": request({
      title: "Ask for a place to get help with content", from: "13.6.1.2", wants: Service, subject: "help-with-content", reads: [KnowledgeArticle, DecisionRecord], mayRead: [TeamPlan], prompt: prompts.whereToAsk, due: forOthers,
    }),
    "13.6.1.2.N7": request({
      title: "Ask for a check that the rules are kept", from: "13.6.1.2", wants: Control, subject: "rules-on-content-are-kept", reads: [KnowledgeArticle, DecisionRecord], prompt: prompts.rulesKept,
      due: (f) => { const rs = unkept(f); return rs.length ? [{ inputs: { decided: chosen(f), articles: show(rs, "title", "owner", "review_due") }, basis: basisOf(KnowledgeArticle, rs) }] : []; },
    }),
  },
});
