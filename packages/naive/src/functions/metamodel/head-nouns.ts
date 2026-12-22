// Head noun templates (EE-483): what every object of one kind states, derived from what that kind of thing is for.
// Each template is keyed to a noun of the ontology, packages/naive/src/terms/ontology.json, so a template is never a
// free word: `headNounProblems` fails a template whose noun the ontology does not hold, or holds retired or rejected,
// and check-pcf-elements runs it on every pull request. The noun itself enters the ontology only through the EE-095
// term engine's path (the terms README): proposed by pull request, admitted only by a person's decision.
//
// A template is plain data. The wording of every definition printed for an object of this kind lives here, in each
// part's sentence, so a better sentence is a change to one template (the rewritten element page, section 4).

/** One part of a template: what it states, and the sentence a definition says for it, with `{x}` where the value goes. */
export interface NounPart { readonly states: string; readonly says: string }

/**
 * A head noun's template: the ontology noun it is keyed to, what a thing of this kind is for and the phrase that
 * names one (in both, `{subject}` is where the subject's words go), and its parts in the order a definition states them.
 */
export interface HeadNoun<Part extends string> {
  readonly noun: string;
  readonly purpose: string;
  readonly phrase: string;
  readonly parts: { readonly [K in Part]: NounPart };
}
export type AnyHeadNoun = HeadNoun<string>;

/** A template whose part names TypeScript knows, so an object built from it must fill each one. */
export const headNoun = <const Part extends string>(t: HeadNoun<Part>): HeadNoun<Part> => t;

const isObj = (u: unknown): u is Record<string, unknown> => typeof u === "object" && u !== null;
export const isHeadNoun = (u: unknown): u is AnyHeadNoun =>
  isObj(u) && typeof u["noun"] === "string" && typeof u["purpose"] === "string" && typeof u["phrase"] === "string" && isObj(u["parts"]);

/**
 * Governance, the first template. Derived from what governance is for: decisions about a subject are made by the right
 * party, under known rules, and can be checked and changed. Held against examples afterwards: ISO 37000 has an
 * organization directed, overseen and held to account, which covers decisions, rights, rules and watching, and so do
 * APQC's four activities under 5.1.1. Neither has remedy or amendment. Both are kept on purpose: a rule with no
 * consequence and no way to change is not governed.
 */
export const Governance = headNoun({
  noun: "governance",
  purpose: "decisions about {subject} are made by the right party, under known rules, and can be checked and changed",
  phrase: "the governance of {subject}",
  parts: {
    decisions: { states: "which decisions exist for the subject", says: "The decisions it governs are {x}." },
    rights: { states: "who holds each decision", says: "Who holds each decision is stated by {x}." },
    rules: { states: "what each decision is held to", says: "Each decision is held to {x}." },
    watching: { states: "how it is seen whether the rules are kept", says: "Whether the rules are kept is seen from {x}." },
    remedy: { states: "what follows when a rule is broken", says: "A broken rule is answered by {x}." },
    amendment: { states: "how the governance itself changes, and who may change it", says: "The governance itself changes only by {x}." },
  },
});

/**
 * A competitor, drafted for Strategy 1.1.1.1 and 1.1.1.2: a suggestion until a person reads it, as is every object built
 * from it. Derived from what naming competitors is for: the business sees whom its customers could choose in its place,
 * and why they would. To see that, it must state whom both serve, what the other offers them, how that stands beside the
 * business's own product, and what the other is likely to do next. Held against an example afterwards: Porter's competitor
 * analysis (1980) asks for a competitor's goals, assumptions, strategy and capabilities, which are what the next move is
 * read from, so they are not four parts of their own. It has no part for the customers, because it takes the market as
 * given. That part is kept on purpose: the ontology's competitor is one that serves the same customers.
 */
export const CompetitorTemplate = headNoun({
  noun: "competitor",
  purpose: "{subject} sees whom its customers could choose in its place, and why they would",
  phrase: "each competitor of {subject}",
  parts: {
    customers: { states: "the customers both serve", says: "The customers both serve are stated by {x}." },
    offering: { states: "what it offers those customers", says: "What it offers them is stated by {x}." },
    comparison: { states: "how its offering stands beside the business's own product", says: "What it does and does not do beside the product is stated by {x}." },
    next_move: { states: "what it is likely to do next", says: "What it is likely to do next is stated by {x}." },
  },
});

/**
 * A technology, drafted for Strategy 1.1.1.8: a suggestion until a person reads it. The ontology's technology is how a
 * product meets the need (Abell 1980). Derived from what assessing one is for: the business keeps meeting the need in the
 * way that serves its customers best, and sees a better way coming. To see that, it must state the need, how the product
 * meets it today, how fast that way of meeting it changes, and what could replace it. Held against an example afterwards:
 * APQC's own text asks for the technologies in use, the new ones and the disruptive ones, which are the last three parts.
 * It never names the need. That part is kept on purpose: a technology that meets no need of the customer is not one to assess.
 */
export const TechnologyTemplate = headNoun({
  noun: "technology",
  purpose: "{subject} keeps meeting its customers' need in the way that serves them best, and sees a better way coming",
  phrase: "each technology open to {subject}",
  parts: {
    need: { states: "the need it meets", says: "The need it meets is stated by {x}." },
    today: { states: "how the product meets that need today", says: "How the product meets that need today is stated by {x}." },
    pace: { states: "how fast the technology changes", says: "How fast it changes is stated by {x}." },
    replacement: { states: "what could replace the way the product meets the need", says: "What could replace it is stated by {x}." },
  },
});

/** Every head noun template, the catalog an element's object picks from. */
export const HEAD_NOUNS: readonly AnyHeadNoun[] = [Governance, CompetitorTemplate, TechnologyTemplate];

/** One noun of the ontology as this check reads it: its word and its status. */
export interface OntologyEntry { readonly noun: string; readonly status: string }

/**
 * What is wrong with the templates against the ontology: a template whose noun the ontology does not hold, or holds
 * only retired or rejected, and two templates keyed to one noun. Pure.
 */
export const headNounProblems = (templates: readonly AnyHeadNoun[], ontology: readonly OntologyEntry[]): string[] => {
  const status = new Map(ontology.map((n) => [n.noun, n.status]));
  const seen = new Set<string>();
  return templates.flatMap((t) => {
    const out: string[] = [];
    const s = status.get(t.noun);
    if (s === undefined) out.push(`the head noun template ${t.noun} names a noun packages/naive/src/terms/ontology.json does not hold; propose the noun there first`);
    else if (s === "retired" || s === "rejected") out.push(`the head noun template ${t.noun} names a noun the ontology holds as ${s}`);
    if (seen.has(t.noun)) out.push(`two head noun templates are keyed to ${t.noun}`);
    seen.add(t.noun);
    return out;
  });
};
