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
 * given. That part is kept on purpose: the ontology's competitor is what the same customers can choose instead (EE-495).
 */
export const CompetitorTemplate = headNoun({
  noun: "competitor",
  purpose: "the business sees whom its customers could choose in its place, and why they would",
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

/**
 * The nine templates below are drafted for the nouns EE-495 admits, for the elements of Strategy 1.1 that wait on them. A
 * person admitted the nouns; no person has read these templates. Each is a suggestion until one does, as is every object
 * built from it. The template for market, the twelfth noun, is the last one below.
 */

/**
 * A business environment. Derived from what describing it is for: the business sees what can help or hinder it early
 * enough to act. To do that it must state what is true, which way it moves, what that could do to the business, what shows
 * it, what the business does about it and when it looks again. The side (outside or inside) and the dimension (the
 * economy, society, the business's finances) go in the subject, so one template serves every part of the environment. Held
 * against an example afterwards: the market study record holds factors, trends, effects and sources, which are the first
 * four. It has no answer and no review date. Both are kept on purpose: a description nobody answers or reads again helps nobody.
 */
export const BusinessEnvironment = headNoun({
  noun: "business environment",
  purpose: "the business sees what in {subject} can help or hinder its objectives, early enough to act on it",
  phrase: "the business environment in {subject}",
  parts: {
    conditions: { states: "what is true now", says: "The conditions now are stated by {x}." },
    direction: { states: "which way each condition moves: the trends and the changes", says: "Which way each condition moves is stated by {x}." },
    effect: { states: "what each condition could do to the business", says: "What each could do to the business is stated by {x}." },
    evidence: { states: "what shows that it is so", says: "What shows that it is so is stated by {x}." },
    answer: { states: "what the business does about it", says: "What the business does about it is stated by {x}." },
    review: { states: "when it is read again", says: "When it is read again is stated by {x}." },
  },
});

/**
 * A vision. Derived from what it is for: people who were not in the room can tell which choices bring the end closer. To do
 * that it must state the end, when it is meant for, why this end, how it is seen to come closer, and who settled it. Held
 * against an example afterwards: the vision record holds a statement, an end state and a horizon, which are the first two
 * parts. It holds no grounds. That part is kept on purpose: an end with no reason cannot be weighed against another.
 */
export const VisionTemplate = headNoun({
  noun: "vision",
  purpose: "anyone who chooses for {subject} can tell which choice brings the end it is meant to reach closer",
  phrase: "the vision of {subject}",
  parts: {
    end_state: { states: "what it means to become", says: "What it means to become is stated by {x}." },
    horizon: { states: "the date the end is meant for", says: "The date it is meant for is stated by {x}." },
    grounds: { states: "why this end and not another", says: "Why this end was chosen is stated by {x}." },
    progress: { states: "how the end is seen to come closer", says: "How it is seen to come closer is {x}." },
    settled_by: { states: "who settles it and may change it", says: "It is settled, and changed, only by {x}." },
  },
});

/**
 * A competence. Derived from what naming one is for: the business knows what it can rely on itself to do, what it must buy
 * or learn, and what sets it apart. To see that, it must state whose ability it is, the result it reaches, what proves it,
 * what makes it hard to copy, what it rests on and how it is kept up. Held against an example afterwards: Prahalad and
 * Hamel's three tests (1990) are access to many markets, benefit to the customer and difficulty of imitation. The first two
 * are read from the result, and the third is a part. They ask for no proof. That part is kept on purpose: an ability nobody
 * has seen is a hope.
 */
export const CompetenceTemplate = headNoun({
  noun: "competence",
  purpose: "the business knows what {subject} can be relied on to do, what must be bought or learned, and what others cannot easily copy",
  phrase: "each competence of {subject}",
  parts: {
    holder: { states: "whose ability it is", says: "Whose ability it is is stated by {x}." },
    result: { states: "the result it reaches", says: "The result it reaches is stated by {x}." },
    proof: { states: "what has shown it", says: "It has been shown by {x}." },
    hard_to_copy: { states: "for a core competence, what keeps others from copying it", says: "What keeps others from copying it is stated by {x}." },
    rests_on: { states: "the people, training and tools it rests on", says: "It rests on {x}." },
    upkeep: { states: "how it is kept up", says: "It is kept up by {x}." },
  },
});

/**
 * A stakeholder, a role a party holds and never a record class of its own (the Nouns view, section 6a). Derived from what
 * naming one is for: the business meets those it depends on or affects before they act on their own. To do that it must
 * state which party, in which role, what it stands to gain or lose, how much it can do, where it stands today and what the
 * business owes it. Held against an example afterwards: the project stakeholder register holds a party or person, a role,
 * an interest, an influence, an attitude and an engagement, which are the six parts, for one project and not for the whole
 * business. Its needs and frequency say how to work with a stakeholder, so they are read under what it is owed. The role is
 * the part role_held, because the key role is taken: it names who performs an element.
 */
export const StakeholderTemplate = headNoun({
  noun: "stakeholder",
  purpose: "those who can affect {subject}, or are affected by it, are known and answered in time",
  phrase: "each stakeholder of {subject}",
  parts: {
    party: { states: "the person or organization", says: "Who it is is stated by {x}." },
    role_held: { states: "the role it holds, such as investor, customer or employee", says: "The role it holds is stated by {x}." },
    interest: { states: "what it stands to gain or lose", says: "What it stands to gain or lose is stated by {x}." },
    influence: { states: "how much it can do", says: "How much it can do is stated by {x}." },
    position: { states: "how far it agrees today", says: "How far it agrees today is {x}." },
    owed: { states: "what the business owes it", says: "What the business owes it is stated by {x}." },
  },
});

/**
 * A decision. Derived from what it is for: a choice is made once, by the one who may make it, and can be understood later.
 * To do that it must state the question, what could be chosen, what the choice is judged by, what is known, who decides and
 * what follows. An option, an opportunity to take and the work of due diligence are its parts, not things of their own
 * (EE-495). Held against an example afterwards: the decision record holds a question, options, the requirements it must
 * satisfy, reasons with their citations, a decision maker and outcomes, which are the six parts.
 */
export const DecisionTemplate = headNoun({
  noun: "decision",
  purpose: "the choice about {subject} is made once, by the one who may make it, for reasons that can be read later",
  phrase: "the decision about {subject}",
  parts: {
    question: { states: "what is being decided", says: "The question is stated by {x}." },
    options: { states: "what could be chosen", says: "What could be chosen is stated by {x}." },
    criteria: { states: "what the options are judged by", says: "The options are judged by {x}." },
    evidence: { states: "what is known about each option", says: "What is known about each option is stated by {x}." },
    decider: { states: "who may decide", says: "Who may decide is stated by {x}." },
    consequences: { states: "what follows once it is made", says: "What follows from it is stated by {x}." },
  },
});

/**
 * A need. Derived from what knowing one is for: the business can tell a need worth meeting from one that is not, and can
 * tell when it has met it. To do that it must state who has it, what is lacking, whether it is needed or only wanted, how
 * much it weighs, how it is met today, what shows it is real and what would count as met. A want is a kind of need, so it
 * fills a part (EE-495). Held against an example afterwards: the validation problem record holds a segment, a statement, a
 * frequency, a cost and workarounds. It holds no kind. That part is kept on purpose: people pay differently for the two.
 */
export const NeedTemplate = headNoun({
  noun: "need",
  purpose: "the business can tell which needs of {subject} are worth meeting, and when one has been met",
  phrase: "each need of {subject}",
  parts: {
    who: { states: "who has it", says: "Who has it is stated by {x}." },
    lack: { states: "what is lacking", says: "What is lacking is stated by {x}." },
    kind: { states: "whether it is needed or wanted", says: "Whether it is needed or wanted is stated by {x}." },
    weight: { states: "how often it is felt and what it costs", says: "How often it is felt, and what it costs, is stated by {x}." },
    met_today: { states: "how it is met today", says: "How it is met today is stated by {x}." },
    evidence: { states: "what shows that the need is real", says: "That it is real is shown by {x}." },
    met_when: { states: "what would count as met", says: "What would count as met is stated by {x}." },
  },
});

/**
 * A business concept. Derived from what it is for: every later choice can be held against what the business is. To do that
 * it must state whom it serves, which need it meets, how it meets it, how it earns, what it will not do and who settled it.
 * Held against an example afterwards: Abell's three dimensions (1980) are the first three parts. He has no earning, limits
 * or settling. All three are kept on purpose: a business that earns nothing is not one, and a concept that rules nothing
 * out, or that nobody settled, cannot refuse a choice.
 */
export const BusinessConcept = headNoun({
  noun: "business concept",
  purpose: "every later choice can be held against what {subject} is, and what it is not",
  phrase: "the business concept of {subject}",
  parts: {
    customers: { states: "which customers it serves", says: "Which customers it serves is stated by {x}." },
    need: { states: "which of their needs it meets", says: "The need it meets is stated by {x}." },
    means: { states: "how it meets the need", says: "How it meets the need is stated by {x}." },
    earning: { states: "how it earns", says: "How it earns is stated by {x}." },
    limits: { states: "what it will not do", says: "What it will not do is stated by {x}." },
    settled_by: { states: "who settled it", says: "It is settled only by {x}." },
  },
});

/**
 * A metric. Derived from what it is for: a figure answers one question, means the same thing each time and asks someone to
 * act. To do that it must state the question, what is measured, how it is worked out, the latest reading, the reading it is
 * compared with, the target and who answers for it. A baseline is that compared reading, a part and not a thing of its own
 * (EE-495). Held against an example afterwards: the metric record holds an information need, an entity, an attribute, a
 * target, bands and an owner. It does not say which reading is the baseline. That part is kept on purpose: without it a
 * change has nothing to be a change from.
 */
export const MetricTemplate = headNoun({
  noun: "metric",
  purpose: "how {subject} is doing is seen in a figure that means the same thing each time and asks someone to act",
  phrase: "each metric of {subject}",
  parts: {
    question: { states: "the question it answers", says: "The question it answers is stated by {x}." },
    measured: { states: "what is measured", says: "What is measured is stated by {x}." },
    calculation: { states: "how it is worked out", says: "It is worked out by {x}." },
    latest: { states: "the latest reading", says: "The latest reading is {x}." },
    baseline: { states: "the reading later ones are compared with", says: "Later readings are compared with {x}." },
    target: { states: "the target and the bands around it, set by a person", says: "The target, and the bands around it, are stated by {x}." },
    owner: { states: "who answers for it", says: "Who answers for it is stated by {x}." },
  },
});

/**
 * Intellectual property. Derived from what looking at it is for: the business knows what it may use, what it may keep others
 * from using and where it may be infringing. To see that, it must state what is protected, who holds the right and how they
 * came to, where and for what it holds, until when, what uses it and whose right stands in the way. Held against an example
 * afterwards: the record of an intellectual property asset holds a title, a holder, a jurisdiction, dates and products. It
 * holds only what the business itself holds or claims, so it has no conflict. That part is kept on purpose: 1.1.1.10 mostly
 * asks about rights that others hold.
 */
export const IntellectualProperty = headNoun({
  noun: "intellectual property",
  purpose: "the business knows what in {subject} it may use, what it may keep others from using and whose right it may be infringing",
  phrase: "the intellectual property in {subject}",
  parts: {
    protects: { states: "what the right protects", says: "What each right protects is stated by {x}." },
    holder: { states: "who holds it and how they came to", says: "Who holds it, and how they came to, is stated by {x}." },
    scope: { states: "for what and where it holds", says: "For what, and where, it holds is stated by {x}." },
    term: { states: "until when it holds", says: "Until when it holds is stated by {x}." },
    use: { states: "what uses it, by the business or under licence", says: "What uses it is stated by {x}." },
    conflict: { states: "whose right may be infringed", says: "Whose right may be infringed is asked by {x}." },
  },
});

/**
 * A market, drafted for Strategy 1.1.2 and 1.1.2.1: a suggestion until a person reads it, as is every object built from it.
 * The ontology's market is who a product serves (Abell's customer groups, 1980). Derived from what looking at one is for: the
 * business chooses whom to serve, and can tell whether there are enough of them to live on. To do that it must state who is
 * in it, how many they are and what they spend, which way it moves, what they choose between today and what shows all of it.
 * Held against an example afterwards: the market analysis record holds sizes, segments and trends, which are the first three
 * parts. It holds no choices, and its sizes may stand with no source. Both parts are kept on purpose: a market where nobody
 * chooses anything today may be no market, and a size nobody can trace is a guess.
 */
export const MarketTemplate = headNoun({
  noun: "market",
  purpose: "the business can choose whom {subject} serves, and tell whether there are enough of them to live on",
  phrase: "the market of {subject}",
  parts: {
    customers: { states: "the types of customer in it, and where they are", says: "Who is in it is stated by {x}." },
    size: { states: "how many they are and what they spend", says: "How many they are, and what they spend, is stated by {x}." },
    movement: { states: "which way it moves: what grows, shrinks or changes", says: "Which way it moves is stated by {x}." },
    choices: { states: "what its customers choose between today", says: "What its customers choose between today is stated by {x}." },
    evidence: { states: "what shows that it is so", says: "What shows that it is so is stated by {x}." },
  },
});

/** Every head noun template, the catalog an element's object picks from. */
export const HEAD_NOUNS: readonly AnyHeadNoun[] = [
  Governance, CompetitorTemplate, TechnologyTemplate, BusinessEnvironment, VisionTemplate, CompetenceTemplate, StakeholderTemplate,
  DecisionTemplate, NeedTemplate, BusinessConcept, MetricTemplate, IntellectualProperty, MarketTemplate,
];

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
