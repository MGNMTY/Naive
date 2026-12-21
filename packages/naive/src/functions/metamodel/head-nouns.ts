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

/** Every head noun template, the catalog an element's object picks from. */
export const HEAD_NOUNS: readonly AnyHeadNoun[] = [Governance];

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
