// What more than one activity of 13.6.4 works out from the records: the rules content is held to, which checks are of content, and who looks after what.

import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { Audit } from "../../../../records/types/audit.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { KnowledgeSources } from "../../../../records/types/knowledge-sources.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { all, basisOf } from "../../activity-parts.ts";

/** The named fields of each record, with its id, as a worker is shown them. Pure. */
export const show = (rs: readonly Rec[], ...fields: readonly string[]) => rs.map((r) => Object.fromEntries(["id", ...fields].flatMap((k) => (r.value[k] === undefined ? [] : [[k, r.value[k]]]))));
/** A field that holds a list, or an empty list when it is not there. Pure. */
export const listOf = <T>(r: Rec, field: string): readonly T[] => (Array.isArray(r.value[field]) ? r.value[field] as readonly T[] : []);
/** The words of a field, or nothing. Pure. */
export const textOf = (r: Rec, field: string): string | undefined => (typeof r.value[field] === "string" ? r.value[field] : undefined);

/** The two decisions that say what content is held to. 13.6.3.1 and 13.6.3.2 write them, always with these ids. */
const RULES = ["who-may-reach-our-content", "how-long-we-keep-content"];
/** The ones a person has settled. */
export const contentRules = (f: Facts): readonly Rec[] => all(f, DecisionRecord).filter((r) => RULES.includes(r.id) && r.value["status"] === "decided");
/** Whether an audit is one of content: it is held against one of the two rules. */
export const ofContent = (audit: Rec): boolean => listOf<string>(audit, "criteria").some((c) => RULES.some((r) => c.includes(r)));
export const contentAudits = (f: Facts): readonly Rec[] => all(f, Audit).filter(ofContent);

/** The laws and contracts that apply to the business. */
export const duties = (f: Facts): readonly Rec[] => all(f, Obligation).filter((r) => r.value["status"] !== "not-applicable");
/** The laws as a worker is shown them: those that apply, and apart from them those that do not. */
export const laws = (f: Facts, ...fields: readonly string[]) => ({
  has_register: all(f, Obligation).length > 0, laws: show(duties(f), "title", "basis", ...fields),
  laws_that_do_not_apply: show(all(f, Obligation).filter((r) => !duties(f).includes(r)), "title", "basis", ...fields),
});
/** The articles people work from today. */
export const articles = (f: Facts): readonly Rec[] => all(f, KnowledgeArticle).filter((r) => r.value["status"] === "approved");
export const keptTooLong = (r: Rec, today: string): boolean => { const until = r.value["retain_until"] as { readonly on?: string } | undefined; return until?.on !== undefined && until.on < today; };

type Rule = { readonly record: string; readonly owner?: string; readonly system_of_record?: string };
/** Each kind of content on the map, with its keeper and its place. */
export const kinds = (f: Facts): readonly Rule[] => all(f, KnowledgeSources).flatMap((r) => listOf<Rule>(r, "rules"));
/** The kinds as a worker is shown them. */
export const map = (f: Facts) => ({ has_map: all(f, KnowledgeSources).length > 0, kinds: kinds(f).map((x) => ({ kind: x.record, kept_in: x.system_of_record, looked_after_by: x.owner })) });
/** The kind that articles are. */
export const articleKind = (f: Facts): Rule | undefined => kinds(f).find((x) => x.record === KnowledgeArticle.id);
/** The map as a request's basis names it, when it names some kind. An empty one settles nothing. */
export const mapBasis = (f: Facts): readonly string[] => (kinds(f).length ? basisOf(KnowledgeSources, all(f, KnowledgeSources)) : []);

/** What each prompt says of a law that is on the register and does not bind the business. */
export const NOT_OURS = "When has_register is false, say that no law was looked at. When there is a register and no law on it applies, say that no law on record applies. Rest nothing on a law that does not apply.";
