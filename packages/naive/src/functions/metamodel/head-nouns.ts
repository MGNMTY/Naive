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
    holder: { states: "whose ability it is", says: "The one who has the ability is stated by {x}." },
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
    party: { states: "the person or organization", says: "The person or organization is stated by {x}." },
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

/**
 * The five templates below are drafted for the nouns the most elements act on (strategy, plan, requirement, performance and
 * policy): 294 of the 2,018. Each is a suggestion until a person reads it, as is every object built from it.
 */

/**
 * A policy. Derived from what it is for: people and agents decide the same case the same way without asking each time. To do
 * that it must state the rules, whom they bind, the figures they fix, who may allow an exception, how a broken rule is seen,
 * who approves it and when it is read again. Held against an example afterwards: the policy record holds rules, a scope,
 * limits, a decision and a review date. It holds no exception and no breach, which the policy exception record and the
 * controls hold. Both are kept on purpose: a rule nobody checks, or that cannot bend by a known hand, gets ignored.
 */
export const PolicyTemplate = headNoun({
  noun: "policy",
  purpose: "every case of {subject} is decided the same way, without asking each time",
  phrase: "the policy on {subject}",
  parts: {
    rules: { states: "the rules it sets", says: "The rules are stated by {x}." },
    binds: { states: "whom and what the rules bind", says: "Whom and what they bind is stated by {x}." },
    limits: { states: "the figures it fixes", says: "The figures it fixes are stated by {x}." },
    exceptions: { states: "who may allow a departure, and until when", says: "A departure from a rule is allowed only by {x}." },
    breach: { states: "how a broken rule is seen", says: "A broken rule is seen from {x}." },
    settled_by: { states: "who approves it and may change it", says: "It is approved, and changed, only by {x}." },
    review: { states: "when it is read again", says: "When it is read again is stated by {x}." },
  },
});

/**
 * A plan. Derived from what it is for: several people reach one result by a date without stopping to ask who does what. To do
 * that it must state the result, the work, who does each part, by when, what it costs, what it takes for granted, how it is
 * seen to be on course and who approves it. Held against examples afterwards: the marketing, procurement and training plan
 * records hold objectives, actions, an owner, a period and a budget. Only one says what would make the plan change. That is
 * the part assumptions, kept on purpose: a plan that names nothing it relies on cannot say when it has stopped being true.
 */
export const PlanTemplate = headNoun({
  noun: "plan",
  purpose: "those who work on {subject} reach one result by a date, and each knows their part",
  phrase: "the plan for {subject}",
  parts: {
    result: { states: "the result it is meant to reach", says: "The result it is meant to reach is stated by {x}." },
    work: { states: "the work that gets there", says: "The work that gets there is stated by {x}." },
    who: { states: "who does each part", says: "Who does each part is stated by {x}." },
    dates: { states: "by when each part is done", says: "By when each part is done is stated by {x}." },
    cost: { states: "the money and hours it may use", says: "The money and hours it may use are stated by {x}." },
    assumptions: { states: "what it takes for granted, and what would change it", says: "What it takes for granted is stated by {x}." },
    progress: { states: "how it is seen to be on course", says: "Whether it is on course is seen from {x}." },
    settled_by: { states: "who approves it", says: "It is approved only by {x}." },
  },
});

/**
 * A requirement. Derived from what it is for: whoever makes something, and whoever checks it, mean the same thing by done. To do
 * that it must state what must hold, who asked for it, what must meet it, by when, how it is checked and who may change it.
 * Held against an example afterwards: the requirement record holds a statement, what it derives from, a phase, the functions
 * it constrains, a verification and an owner, which are the six parts.
 */
export const RequirementTemplate = headNoun({
  noun: "requirement",
  purpose: "whoever makes {subject}, and whoever checks it, mean the same thing by done",
  phrase: "each requirement of {subject}",
  parts: {
    must_hold: { states: "what must hold", says: "What must hold is stated by {x}." },
    asked_by: { states: "the need, goal or law it comes from", says: "Where it comes from is stated by {x}." },
    met_by: { states: "what must meet it", says: "What must meet it is stated by {x}." },
    due: { states: "by when it must hold", says: "By when it must hold is stated by {x}." },
    check: { states: "how it is shown to hold", says: "That it holds is shown by {x}." },
    changed_by: { states: "who may change or drop it", says: "It is changed or dropped only by {x}." },
  },
});

/**
 * A strategy. Derived from what it is for: many separate choices pull the same way when no one is there to coordinate them. To
 * do that it must state the end it serves, the problem in the way, the approach chosen, what it gives up, why it should work,
 * what shows that it does and who settled it. Held against an example afterwards: Rumelt's kernel (2011) is a diagnosis, a
 * guiding policy and coherent action. The first two are parts; the third is the plan that follows, a thing of its own. He
 * names no sacrifice and no sign that it fails. Both are kept on purpose: an approach that gives nothing up is not a choice.
 */
export const StrategyTemplate = headNoun({
  noun: "strategy (choice)",
  purpose: "the separate choices about {subject} pull the same way",
  phrase: "the strategy for {subject}",
  parts: {
    end: { states: "the goal it serves", says: "The goal it serves is stated by {x}." },
    obstacle: { states: "the problem in the way", says: "What stands in the way is stated by {x}." },
    approach: { states: "the approach chosen", says: "The approach chosen is stated by {x}." },
    gives_up: { states: "what it chooses not to do", says: "What it chooses not to do is stated by {x}." },
    grounds: { states: "why it should work", says: "Why it should work is stated by {x}." },
    progress: { states: "what shows whether it works", says: "Whether it works is seen from {x}." },
    settled_by: { states: "who settles it", says: "It is settled, and changed, only by {x}." },
  },
});

/**
 * Performance: how something did against what was expected of it. Derived from what looking at it is for: the business sees
 * where it falls short while it can still act. To do that it must state what was expected, what happened, how far apart they
 * are, why, and what is done about it. It is not a metric: a metric says what one figure means, and performance is read from
 * the figures. Held against an example afterwards: ISO 9000 calls performance a measurable result, which is the second part
 * alone. The rest are kept on purpose: a result beside no expectation and with no answer asks nothing of anyone.
 */
export const PerformanceTemplate = headNoun({
  noun: "performance",
  purpose: "where {subject} falls short is seen while there is still time to act",
  phrase: "the performance of {subject}",
  parts: {
    expected: { states: "what was expected", says: "What was expected is stated by {x}." },
    happened: { states: "what happened", says: "What happened is stated by {x}." },
    gap: { states: "how far apart the two are", says: "How far apart the two are is {x}." },
    causes: { states: "why they differ", says: "Why they differ is stated by {x}." },
    answer: { states: "what is done about it", says: "What is done about it is stated by {x}." },
  },
});

/**
 * The templates below are drafted for the other nouns the elements act on, one for each kind of thing, so a word that means
 * the same is read as one of them (a contract is an agreement). Each comment says what the parts are held against and which
 * part we keep that the example lacks. Each is a suggestion until a person reads it, as is every object built from it.
 */

/**
 * A process. IDEF0 gives work its inputs, controls, outputs and mechanisms, which are four of the parts. It has no owner
 * and no sign that the work goes wrong. Both are kept on purpose: work nobody answers for drifts.
 */
export const ProcessTemplate = headNoun({
  noun: "process (repeated work)",
  purpose: "{subject} comes out the same way each time, whoever does the work",
  phrase: "the process for {subject}",
  parts: {
    start: { states: "what starts it", says: "What starts it is stated by {x}." },
    uses: { states: "what it takes in", says: "What it takes in is stated by {x}." },
    steps: { states: "the steps, in order", says: "The steps are stated by {x}." },
    rules: { states: "the rules it is held to", says: "The rules it is held to are stated by {x}." },
    result: { states: "what comes out, and who uses it", says: "What comes out is stated by {x}." },
    watched: { states: "how it is seen to go right or wrong", says: "Whether it goes right is seen from {x}." },
    owner: { states: "who answers for it", says: "Who answers for it is stated by {x}." },
  },
});

/**
 * A program. PMI's program is related projects managed together for benefits they would not give apart, which is the
 * benefit and the work. It does not ask who takes part. That part is kept on purpose: loyalty, referral and training
 * programs live or die by who joins.
 */
export const ProgramTemplate = headNoun({
  noun: "program",
  purpose: "the separate work on {subject} adds up to one lasting benefit",
  phrase: "the program for {subject}",
  parts: {
    benefit: { states: "the lasting benefit it serves", says: "The benefit it serves is stated by {x}." },
    work: { states: "the work it holds together", says: "The work it holds together is stated by {x}." },
    members: { states: "who takes part, and how they join and leave", says: "Who takes part is stated by {x}." },
    rules: { states: "the rules it runs by", says: "The rules it runs by are stated by {x}." },
    cost: { states: "the money it may use", says: "The money it may use is stated by {x}." },
    progress: { states: "how the benefit is seen to come", says: "Whether the benefit comes is seen from {x}." },
    ends: { states: "who may change it or end it", says: "It is changed or ended only by {x}." },
  },
});

/**
 * A project. The classic three limits are scope, time and cost, which are three of the parts. They do not say who receives
 * the result. That part is kept on purpose: a project nobody accepts never ends.
 */
export const ProjectTemplate = headNoun({
  noun: "project",
  purpose: "{subject} is finished once, on time, for what was agreed",
  phrase: "the project for {subject}",
  parts: {
    result: { states: "what it makes", says: "What it makes is stated by {x}." },
    scope: { states: "what it leaves out", says: "What is in it and out of it is stated by {x}." },
    dates: { states: "when it starts and ends", says: "When it starts and ends is stated by {x}." },
    cost: { states: "the money and hours it may use", says: "The money and hours it may use are stated by {x}." },
    people: { states: "who works on it", says: "Who works on it is stated by {x}." },
    risks: { states: "what could stop it", says: "What could stop it is stated by {x}." },
    accepted_by: { states: "who accepts the result", says: "The result is accepted only by {x}." },
  },
});

/**
 * A risk. ISO 31000 speaks of sources, events, consequences and likelihood, which are the first four parts. The answer and
 * its owner are kept beside them on purpose: a risk with no answer is only a worry.
 */
export const RiskTemplate = headNoun({
  noun: "risk",
  purpose: "what could harm {subject} is answered before it happens",
  phrase: "each risk to {subject}",
  parts: {
    event: { states: "what could happen", says: "What could happen is stated by {x}." },
    source: { states: "what would cause it", says: "What would cause it is stated by {x}." },
    likelihood: { states: "how likely it is", says: "Its likelihood is stated by {x}." },
    effect: { states: "what it would do", says: "What it would do is stated by {x}." },
    answer: { states: "what is done about it", says: "What is done about it is stated by {x}." },
    owner: { states: "who answers for it", says: "Who answers for it is stated by {x}." },
    review: { states: "when it is looked at again", says: "When it is looked at again is stated by {x}." },
  },
});

/**
 * An issue. ISO 9001 asks a business to react, find the cause, act and see whether it worked, which are four of the parts.
 * Who is harmed is kept beside them on purpose: it decides what is put right first.
 */
export const IssueTemplate = headNoun({
  noun: "issue",
  purpose: "what has gone wrong with {subject} is put right, and does not come back",
  phrase: "each issue with {subject}",
  parts: {
    what: { states: "what went wrong", says: "What went wrong is stated by {x}." },
    harmed: { states: "who or what it harms, and how badly", says: "Whom it harms, and how badly, is stated by {x}." },
    cause: { states: "why it happened", says: "Why it happened is stated by {x}." },
    fix: { states: "what puts it right", says: "What puts it right is stated by {x}." },
    owner: { states: "who answers for it", says: "Who answers for it is stated by {x}." },
    closed_when: { states: "what shows it is over", says: "That it is over is shown by {x}." },
  },
});

/**
 * A request. A service desk ticket holds who asks, what they ask, a priority and a status. It seldom says what entitles
 * them. That part is kept on purpose: a warranty claim and a favour are answered differently.
 */
export const RequestTemplate = headNoun({
  noun: "request",
  purpose: "whoever asks for {subject} gets a fair answer in time",
  phrase: "each request for {subject}",
  parts: {
    asker: { states: "who asks", says: "Who asks is stated by {x}." },
    asked: { states: "what is asked", says: "What is asked is stated by {x}." },
    entitled: { states: "what entitles them to it", says: "What entitles them to it is stated by {x}." },
    answered_by: { states: "who answers it", says: "Who may answer it is stated by {x}." },
    due: { states: "by when it is answered", says: "By when it is answered is stated by {x}." },
    answer: { states: "what the answer was, and why", says: "The answer, and why, is stated by {x}." },
  },
});

/**
 * A capability. TOGAF builds a capability from people, process, information and resources, which are read under what it
 * rests on. It asks how mature it is but not what the shortfall costs. That part is kept on purpose: it decides which one
 * to build.
 */
export const CapabilityTemplate = headNoun({
  noun: "capability",
  purpose: "the business can do what {subject} asks of it when it is needed",
  phrase: "the capability for {subject}",
  parts: {
    does: { states: "what it lets the business do", says: "What it lets the business do is stated by {x}." },
    level: { states: "how well and how much it can do today", says: "How well it can do it today is stated by {x}." },
    needed: { states: "how well and how much is needed", says: "How well it needs to is stated by {x}." },
    rests_on: { states: "the people, processes and tools it rests on", says: "It rests on {x}." },
    shortfall: { states: "what the shortfall costs", says: "What the shortfall costs is stated by {x}." },
    owner: { states: "who answers for it", says: "Who answers for it is stated by {x}." },
  },
});

/**
 * A relationship. A customer relationship system holds the party, the contacts and the history. It holds what the business
 * wants and seldom what the other side is owed. That part is kept on purpose: a relationship with one side ends.
 */
export const RelationshipTemplate = headNoun({
  noun: "relationship",
  purpose: "{subject} and the business both keep getting what they stay for",
  phrase: "the relationship with {subject}",
  parts: {
    party: { states: "who the other side is", says: "The other side is stated by {x}." },
    gives: { states: "what the business gets from it", says: "What the business gets from it is stated by {x}." },
    owed: { states: "what the business owes them", says: "What the business owes them is stated by {x}." },
    contact: { states: "who speaks to them, and how often", says: "Who speaks to them, and how often, is stated by {x}." },
    history: { states: "what has passed between them", says: "What has passed between them is stated by {x}." },
    health: { states: "how it stands now", says: "How it stands now is seen from {x}." },
  },
});

/**
 * A schedule. An iCalendar event has a start, an end, a place and attendees, which are read under the first three parts. It
 * does not say what gives way when two collide. That part is kept on purpose: a schedule is only tested by a clash.
 */
export const ScheduleTemplate = headNoun({
  noun: "schedule",
  purpose: "everyone and everything {subject} needs is there at the right time, and nothing is booked twice",
  phrase: "the schedule for {subject}",
  parts: {
    items: { states: "what is scheduled", says: "What is scheduled is stated by {x}." },
    times: { states: "when each item starts and ends", says: "When each item starts and ends is stated by {x}." },
    uses: { states: "who and what each item needs", says: "Who and what each item needs is stated by {x}." },
    order: { states: "what must come before what", says: "What must come before what is stated by {x}." },
    clash: { states: "what gives way when two collide", says: "What gives way when two collide is stated by {x}." },
    changed_by: { states: "who may move an item", says: "An item is moved only by {x}." },
  },
});

/**
 * Information. DAMA asks for a steward, quality, security and retention, which are four of the parts. What it is used for
 * is kept beside them on purpose: information nobody uses should not be kept.
 */
export const InformationTemplate = headNoun({
  noun: "information",
  purpose: "anyone who may see it can rely on what is on record about {subject}",
  phrase: "the information about {subject}",
  parts: {
    holds: { states: "what it says", says: "What it says is stated by {x}." },
    source: { states: "where it comes from", says: "Where it comes from is stated by {x}." },
    used_for: { states: "what it is used for", says: "What it is used for is stated by {x}." },
    correct: { states: "how it is known to be right", says: "That it is right is shown by {x}." },
    access: { states: "who may see and change it", says: "Who may see and change it is stated by {x}." },
    kept_until: { states: "how long it is kept", says: "How long it is kept is stated by {x}." },
  },
});

/**
 * Communication. Lasswell's five questions (1948) are the first five parts. He does not ask who approves it. That part is
 * kept on purpose: words sent in the business's name cannot be taken back.
 */
export const CommunicationTemplate = headNoun({
  noun: "communication",
  purpose: "the people {subject} matters to know what they need to know, in time to use it",
  phrase: "the communication about {subject}",
  parts: {
    audience: { states: "whom it is for", says: "Whom it is for is stated by {x}." },
    message: { states: "what it says", says: "What it says is stated by {x}." },
    sender: { states: "in whose name it is sent", says: "In whose name it is sent is stated by {x}." },
    channel: { states: "where and when it reaches them", says: "Where and when it reaches them is stated by {x}." },
    effect: { states: "what it should change, and whether it did", says: "What it changed is seen from {x}." },
    approved_by: { states: "who approves it before it goes out", says: "It goes out only once approved by {x}." },
  },
});

/**
 * Knowledge. A lessons learned register holds what happened, the cause and a recommendation, which are read under the first
 * three parts. It rarely says when the lesson stops being true. That part is kept on purpose: old knowledge misleads
 * quietly.
 */
export const KnowledgeTemplate = headNoun({
  noun: "knowledge",
  purpose: "what was learned about {subject} is used by those who were not there",
  phrase: "the knowledge about {subject}",
  parts: {
    learned: { states: "what was learned", says: "What was learned is stated by {x}." },
    shown_by: { states: "what shows it is so", says: "That it is so is shown by {x}." },
    applies: { states: "when it applies", says: "When it applies is stated by {x}." },
    holder: { states: "who knows it", says: "Who knows it is stated by {x}." },
    reached: { states: "how others find it", says: "Others find it through {x}." },
    stale_when: { states: "when it stops being true", says: "When it stops being true is stated by {x}." },
  },
});

/**
 * A sales opportunity. The sales rule of thumb known as BANT asks for budget, authority, need and timing, which are read
 * under the need, the buyer and the terms. It does not ask whether the business wants the sale. That part is kept on
 * purpose: a sale can be won and still lose money.
 */
export const SalesOpportunity = headNoun({
  noun: "sales opportunity",
  purpose: "the business spends its selling time on the sales to {subject} it can win and wants to win",
  phrase: "each sales opportunity with {subject}",
  parts: {
    customer: { states: "who may buy", says: "Who may buy is stated by {x}." },
    need: { states: "what they want to solve", says: "What they want to solve is stated by {x}." },
    offer: { states: "what is offered, and at what price", says: "What is offered, and at what price, is stated by {x}." },
    buyer: { states: "who decides on their side, and by when", says: "Who decides on their side, and by when, is stated by {x}." },
    chance: { states: "how likely it is", says: "Its likelihood is stated by {x}." },
    worth: { states: "what it is worth to the business", says: "What it is worth to the business is stated by {x}." },
    next: { states: "what happens next", says: "What happens next is stated by {x}." },
  },
});

/**
 * A system. ISO/IEC/IEEE 15288 gives a system elements, a boundary and stated purposes, which are the first three parts.
 * How it fails is kept beside them on purpose: users meet a system's failures before they read its purpose.
 */
export const SystemTemplate = headNoun({
  noun: "system",
  purpose: "those who rely on {subject} can count on it to work, and know what happens when it does not",
  phrase: "the system for {subject}",
  parts: {
    does: { states: "what it does for its users", says: "What it does for its users is stated by {x}." },
    parts: { states: "what it is made of", says: "What it is made of is stated by {x}." },
    connects: { states: "what it is connected to", says: "What it is connected to is stated by {x}." },
    users: { states: "who uses it", says: "Who uses it is stated by {x}." },
    state: { states: "how well it is working", says: "How well it is working is seen from {x}." },
    failure: { states: "what happens when it fails", says: "What happens when it fails is stated by {x}." },
    owner: { states: "who answers for it", says: "Who answers for it is stated by {x}." },
  },
});

/**
 * A goal. SMART asks for a goal that is specific, measurable, assigned, realistic and dated, which are read under the first
 * four parts. It does not ask which larger goal it serves. That part is kept on purpose: a goal that serves nothing can be
 * met for nothing.
 */
export const GoalTemplate = headNoun({
  noun: "goal",
  purpose: "everyone working on {subject} can tell what is meant to become true, and whether it has",
  phrase: "each goal for {subject}",
  parts: {
    true_when: { states: "what is true once it is met", says: "What is true once it is met is stated by {x}." },
    measure: { states: "the figure that shows it", says: "The figure that shows it is stated by {x}." },
    due: { states: "the date it is meant for", says: "The date it is meant for is stated by {x}." },
    owner: { states: "who answers for it", says: "Who answers for it is stated by {x}." },
    serves: { states: "the larger goal it serves", says: "The larger goal it serves is stated by {x}." },
    settled_by: { states: "who sets it and may change it", says: "It is set, and changed, only by {x}." },
  },
});

/**
 * A resource. ISA-95 describes personnel, equipment and material by what each can do, which is the first part. It does not
 * ask what happens when one runs short. That part is kept on purpose: the scarce one sets the pace.
 */
export const ResourceTemplate = headNoun({
  noun: "resource",
  purpose: "the work of {subject} is not stopped or slowed for want of something it needs",
  phrase: "the resources for {subject}",
  parts: {
    what: { states: "what is needed, and how much", says: "What is needed, and how much, is stated by {x}." },
    have: { states: "what there is", says: "What is there is stated by {x}." },
    when: { states: "when it is needed", says: "When it is needed is stated by {x}." },
    from: { states: "where it comes from", says: "Where it comes from is stated by {x}." },
    cost: { states: "what it costs", says: "What it costs is stated by {x}." },
    short: { states: "what happens when there is not enough", says: "What happens when there is not enough is stated by {x}." },
  },
});

/**
 * An asset. A fixed asset register holds the item, its cost, its life and its place, which are read under four of the
 * parts. It does not say how fit the item is. That part is kept on purpose: worth on paper does not keep a machine running.
 */
export const AssetTemplate = headNoun({
  noun: "asset",
  purpose: "the business gets the use of what it owns for {subject}, for longer than it cost to have",
  phrase: "the assets for {subject}",
  parts: {
    what: { states: "what it is, and where", says: "What it is, and where, is stated by {x}." },
    use: { states: "what it is used for", says: "What it is used for is stated by {x}." },
    worth: { states: "what it cost and what it is worth now", says: "What it cost, and what it is worth now, is stated by {x}." },
    condition: { states: "how fit it is", says: "Its fitness is stated by {x}." },
    upkeep: { states: "how it is kept fit", says: "It is kept fit by {x}." },
    keeper: { states: "who answers for it", says: "Who answers for it is stated by {x}." },
    end: { states: "when and how it is let go", says: "When and how it is let go is stated by {x}." },
  },
});

/**
 * A control. An auditor's control matrix holds the risk, the control, who performs it, how often and the evidence, which
 * are five of the parts. What follows when it fails is kept beside them on purpose: a control with no consequence is a
 * habit.
 */
export const ControlTemplate = headNoun({
  noun: "control",
  purpose: "a mistake or a fraud in {subject} is stopped, or seen soon after",
  phrase: "the controls on {subject}",
  parts: {
    risk: { states: "the risk it holds down", says: "The risk it holds down is stated by {x}." },
    check: { states: "what it checks or limits", says: "What it checks or limits is stated by {x}." },
    by: { states: "who or what performs it", says: "It is performed by {x}." },
    when: { states: "when it runs", says: "When it runs is stated by {x}." },
    evidence: { states: "what shows that it ran", says: "That it ran is shown by {x}." },
    failed: { states: "what follows when it fails", says: "What follows when it fails is stated by {x}." },
  },
});

/**
 * A report. A financial statement has a period, a preparer, figures and a sign-off, which are four of the parts. What its
 * readers decide with it is kept beside them on purpose: a report nobody decides with can stop.
 */
export const ReportTemplate = headNoun({
  noun: "report",
  purpose: "its readers know how {subject} stands, and can trust the figures without asking again",
  phrase: "the report on {subject}",
  parts: {
    readers: { states: "who reads it", says: "Who reads it is stated by {x}." },
    decides: { states: "what they decide with it", says: "What they decide with it is stated by {x}." },
    period: { states: "the period it covers", says: "The period it covers is stated by {x}." },
    content: { states: "what it says", says: "What it says is stated by {x}." },
    source: { states: "what its figures come from", says: "Its figures come from {x}." },
    due: { states: "when it is due", says: "When it is due is stated by {x}." },
    signed_by: { states: "who stands behind it", says: "Who stands behind it is stated by {x}." },
  },
});

/**
 * A product. Kotler's core product is the benefit the customer buys, which is the second part. The state it is in is kept
 * beside it on purpose: a product is sold, changed and withdrawn, and each asks for other work.
 */
export const ProductTemplate = headNoun({
  noun: "product",
  purpose: "the customers {subject} is for get what they pay for, and the business earns from it",
  phrase: "each product or service in {subject}",
  parts: {
    for: { states: "which customers it is for", says: "Which customers it is for is stated by {x}." },
    benefit: { states: "what it does for them", says: "What it does for them is stated by {x}." },
    made_of: { states: "what it is made of", says: "What it is made of is stated by {x}." },
    price: { states: "what it costs them", says: "What it costs them is stated by {x}." },
    delivered: { states: "how it reaches them", says: "How it reaches them is stated by {x}." },
    stage: { states: "whether it is being made, sold or withdrawn", says: "Whether it is being made, sold or withdrawn is stated by {x}." },
    earns: { states: "what it earns", says: "What it earns is seen from {x}." },
  },
});

/**
 * A change. ITIL's request for change states a reason, a risk and a way back, which are three of the parts. Whom it touches
 * is kept beside them on purpose: most changes fail with people and not with things.
 */
export const ChangeTemplate = headNoun({
  noun: "change",
  purpose: "{subject} is altered on purpose, and what depended on the old way still works",
  phrase: "each change to {subject}",
  parts: {
    from_to: { states: "what is altered, from what to what", says: "What is altered is stated by {x}." },
    reason: { states: "why", says: "Why it is made is stated by {x}." },
    touches: { states: "whom and what it touches", says: "Whom and what it touches is stated by {x}." },
    risk: { states: "what could go wrong", says: "What could go wrong is stated by {x}." },
    back: { states: "how it is undone", says: "How it is undone is stated by {x}." },
    approved_by: { states: "who approves it", says: "It is approved only by {x}." },
    done: { states: "what shows it took hold", says: "That it took hold is shown by {x}." },
  },
});

/**
 * A role. A job description lists duties, requirements and a manager, which are read under three of the parts. It rarely
 * says what the holder may decide. That part is kept on purpose: duties without authority are errands.
 */
export const RoleTemplate = headNoun({
  noun: "role",
  purpose: "every part of {subject} has one holder who knows it is theirs",
  phrase: "each role in {subject}",
  parts: {
    does: { states: "what its holder answers for", says: "What its holder answers for is stated by {x}." },
    may: { states: "what its holder may decide", says: "What its holder may decide is stated by {x}." },
    needs: { states: "what its holder must be able to do", says: "What its holder must be able to do is stated by {x}." },
    holder: { states: "who holds it", says: "Who holds it is stated by {x}." },
    reports_to: { states: "who oversees it", says: "Who oversees it is stated by {x}." },
    cover: { states: "who stands in", says: "Who stands in is stated by {x}." },
  },
});

/**
 * An account. A chart of accounts gives each account a number, a type and a balance, which are read under the first and
 * third parts. What proves the balance is kept beside them on purpose: a balance nobody can prove is an opinion.
 */
export const LedgerAccountTemplate = headNoun({
  noun: "account (ledger)",
  purpose: "what came in and went out for {subject} can be added up, and agrees with the evidence",
  phrase: "the accounts for {subject}",
  parts: {
    holds: { states: "what kind of amount it gathers", says: "What kind of amount it gathers is stated by {x}." },
    entries: { states: "what is posted to it", says: "What is posted to it is stated by {x}." },
    balance: { states: "what it stands at", says: "What it stands at is {x}." },
    proof: { states: "what it is agreed with", says: "It is agreed with {x}." },
    closed: { states: "when it is closed for a period", says: "When it is closed is stated by {x}." },
    keeper: { states: "who may post to it", says: "Who may post to it is stated by {x}." },
  },
});

/**
 * An agreement. Contract law asks for parties, promises on both sides and consent, which are the first three parts. How it
 * ends is kept beside them on purpose: the end is where agreements are read again.
 */
export const AgreementTemplate = headNoun({
  noun: "agreement",
  purpose: "each side knows what it promised about {subject}, and can hold the other to it",
  phrase: "the agreement on {subject}",
  parts: {
    parties: { states: "who is bound", says: "Who is bound is stated by {x}." },
    promises: { states: "what each side must do", says: "What each side must do is stated by {x}." },
    signed: { states: "who signed for the business", says: "It binds the business only once signed by {x}." },
    term: { states: "when it starts and ends", says: "When it starts and ends is stated by {x}." },
    kept: { states: "how it is seen to be kept", says: "Whether it is kept is seen from {x}." },
    broken: { states: "what follows when it is not kept", says: "What follows when it is not kept is stated by {x}." },
  },
});

/**
 * An order. A UBL order holds a buyer, a seller, lines, prices and a delivery, which are the first four parts. What happens
 * when it falls short is kept beside them on purpose: most of the work on orders is about the ones that go wrong.
 */
export const OrderTemplate = headNoun({
  noun: "order",
  purpose: "what was ordered of {subject} arrives, complete and on time, and is paid for once",
  phrase: "each order for {subject}",
  parts: {
    parties: { states: "who orders, and from whom", says: "Who orders, and from whom, is stated by {x}." },
    items: { states: "what is ordered, and how much", says: "What is ordered, and how much, is stated by {x}." },
    price: { states: "what it costs", says: "What it costs is stated by {x}." },
    delivery: { states: "where and by when it arrives", says: "Where and by when it arrives is stated by {x}." },
    state: { states: "how far along it is", says: "Its progress is stated by {x}." },
    short: { states: "what happens when it is late, wrong or sent back", says: "What happens when it is late, wrong or sent back is stated by {x}." },
  },
});

/**
 * A transaction. A journal entry holds a date, an amount, a debit and a credit, which are three of the parts. What entitles
 * it is kept beside them on purpose: a payment with no invoice behind it is how money is lost.
 */
export const TransactionTemplate = headNoun({
  noun: "transaction",
  purpose: "the money for {subject} moves once, to the right party, for a reason anyone can check",
  phrase: "each transaction for {subject}",
  parts: {
    parties: { states: "who pays and who is paid", says: "Who pays, and who is paid, is stated by {x}." },
    amount: { states: "how much", says: "How much is stated by {x}." },
    reason: { states: "what entitles it", says: "What entitles it is stated by {x}." },
    date: { states: "when it is due and when it moved", says: "When it is due, and when it moved, is stated by {x}." },
    approved_by: { states: "who approves it", says: "It is approved only by {x}." },
    booked: { states: "where it is booked", says: "Where it is booked is stated by {x}." },
  },
});

/**
 * A forecast. A forecast usually holds a figure and a date. How sure it is and how far off the last one was are kept beside
 * them on purpose: a figure with no doubt is taken for a promise.
 */
export const ForecastTemplate = headNoun({
  noun: "forecast",
  purpose: "the business prepares for the {subject} it is likely to see, and learns how far off it was",
  phrase: "the forecast of {subject}",
  parts: {
    figure: { states: "what is expected", says: "What is expected is stated by {x}." },
    horizon: { states: "the date or period it is for", says: "The period it is for is stated by {x}." },
    basis: { states: "what it is worked out from", says: "It is worked out from {x}." },
    assumes: { states: "what it takes for granted", says: "What it takes for granted is stated by {x}." },
    sure: { states: "how sure it is", says: "The certainty is stated by {x}." },
    error: { states: "how far off it turned out", says: "How far off it turned out is seen from {x}." },
  },
});

/**
 * A budget. A budget holds lines, amounts and a period, which are the first three parts. What follows when it is overspent
 * is kept beside them on purpose: without it a budget is a forecast.
 */
export const BudgetTemplate = headNoun({
  noun: "budget",
  purpose: "what is spent on {subject} is decided before it is spent",
  phrase: "the budget for {subject}",
  parts: {
    for: { states: "what the money is for", says: "What the money is for is stated by {x}." },
    amount: { states: "how much", says: "How much is stated by {x}." },
    period: { states: "the period it covers", says: "The period it covers is stated by {x}." },
    spent: { states: "what has been spent", says: "What has been spent is seen from {x}." },
    over: { states: "what follows when it is overspent", says: "What follows when it is overspent is stated by {x}." },
    approved_by: { states: "who approves it", says: "It is approved, and changed, only by {x}." },
  },
});

/**
 * A cost. Activity based costing traces an amount to the work that causes it, which is the amount and the cause. What it
 * buys is kept beside them on purpose: a cost can only be cut or kept against what it buys.
 */
export const CostTemplate = headNoun({
  noun: "cost",
  purpose: "the business knows what {subject} really takes, and whether it is worth it",
  phrase: "the cost of {subject}",
  parts: {
    amount: { states: "how much it is", says: "The amount is stated by {x}." },
    cause: { states: "what makes it go up or down", says: "What makes it go up or down is stated by {x}." },
    buys: { states: "what it buys", says: "What it buys is stated by {x}." },
    charged_to: { states: "what it is charged to", says: "What it is charged to is stated by {x}." },
    answer: { states: "what is done about it", says: "What is done about it is stated by {x}." },
  },
});

/**
 * A design. Gero's function, behaviour and structure (1990) are the first three parts. Why this and not another is kept
 * beside them on purpose: without it the next person undoes the choice.
 */
export const DesignTemplate = headNoun({
  noun: "design",
  purpose: "whoever makes {subject} knows what to make, and it does what it is for once made",
  phrase: "the design of {subject}",
  parts: {
    does: { states: "what the thing must do", says: "What it must do is stated by {x}." },
    made_of: { states: "its parts and how they fit", says: "Its parts, and how they fit, are stated by {x}." },
    behaves: { states: "how it behaves in use", says: "How it behaves in use is stated by {x}." },
    limits: { states: "what it must stay within", says: "What it must stay within is stated by {x}." },
    why: { states: "why this and not another", says: "Why this was chosen is stated by {x}." },
    shown_by: { states: "what shows that it works", says: "That it works is shown by {x}." },
    approved_by: { states: "who approves it", says: "It is approved only by {x}." },
  },
});

/**
 * Training. Kirkpatrick's four levels are reaction, learning, behaviour and results, all read under what shows it worked.
 * The gap it closes is kept beside them on purpose: training for a gap nobody has is a day lost.
 */
export const TrainingTemplate = headNoun({
  noun: "training",
  purpose: "people can do what {subject} asks of them, and not only recall it",
  phrase: "the training in {subject}",
  parts: {
    gap: { states: "what people cannot do yet", says: "What people cannot do yet is stated by {x}." },
    who: { states: "who is trained", says: "Who is trained is stated by {x}." },
    content: { states: "what they learn and practise", says: "What they learn is stated by {x}." },
    when: { states: "when, and by whom", says: "When it happens, and who gives it, is stated by {x}." },
    worked: { states: "what shows they can do it now", says: "That they can do it now is shown by {x}." },
  },
});

/**
 * An assessment. ISO 19011 gives an audit criteria, evidence, findings and a conclusion, which are the middle parts. What
 * is done next is kept beside them on purpose: a finding nobody acts on was not worth finding.
 */
export const AssessmentTemplate = headNoun({
  noun: "assessment",
  purpose: "whether {subject} is good enough is known from evidence, and something is done about it",
  phrase: "the assessment of {subject}",
  parts: {
    of: { states: "what is looked at", says: "What is looked at is stated by {x}." },
    against: { states: "what it is held against", says: "It is held against {x}." },
    evidence: { states: "what was looked at to tell", says: "The evidence is stated by {x}." },
    found: { states: "what was found", says: "What was found is stated by {x}." },
    by: { states: "who judges", says: "Who judges is stated by {x}." },
    next: { states: "what is done about it", says: "What is done about it is stated by {x}." },
  },
});

/**
 * A customer. A customer record holds who they are, what they bought and what they owe, which are read under three of the
 * parts. Why they might leave is kept beside them on purpose: it is seen too late when nobody asks.
 */
export const CustomerTemplate = headNoun({
  noun: "customer (party)",
  purpose: "the business knows whom {subject} serves, and gives them reason to stay",
  phrase: "each customer of {subject}",
  parts: {
    who: { states: "who they are", says: "Who they are is stated by {x}." },
    need: { states: "what they need", says: "What they need is stated by {x}." },
    bought: { states: "what they have bought", says: "What they have bought is stated by {x}." },
    worth: { states: "what they are worth to the business", says: "What they are worth to the business is seen from {x}." },
    content: { states: "how content they are", says: "How content they are is seen from {x}." },
    promised: { states: "what they were promised", says: "What they were promised is stated by {x}." },
  },
});

/**
 * A worker. A personnel file holds identity, position, pay and history, which are read under four of the parts. What they
 * want is kept beside them on purpose: people leave over what nobody asked.
 */
export const WorkerTemplate = headNoun({
  noun: "worker",
  purpose: "the right person does the work of {subject}, is treated fairly and knows where they stand",
  phrase: "each worker in {subject}",
  parts: {
    who: { states: "who they are", says: "Who they are is stated by {x}." },
    stage: { states: "whether they are a candidate, employed or leaving", says: "The stage they are at is stated by {x}." },
    work: { states: "what work they do or would do", says: "What work they do is stated by {x}." },
    able: { states: "what they can do", says: "What they can do is stated by {x}." },
    terms: { states: "what they are promised", says: "What they are promised is stated by {x}." },
    wants: { states: "what they want next", says: "What they want next is stated by {x}." },
  },
});

/**
 * A supplier. A supplier scorecard holds price, quality and delivery, all read under how well it does. What happens when it
 * fails is kept beside them on purpose: the business learns how much it relied on one when it stops.
 */
export const SupplierTemplate = headNoun({
  noun: "supplier",
  purpose: "the business can count on where {subject} comes from, and on what it pays for it",
  phrase: "each supplier of {subject}",
  parts: {
    who: { states: "who it is", says: "The person or organization is stated by {x}." },
    supplies: { states: "what it supplies", says: "What it supplies is stated by {x}." },
    terms: { states: "on what terms", says: "On what terms is stated by {x}." },
    does: { states: "how well it does", says: "How well it does is seen from {x}." },
    relied_on: { states: "how far the business relies on it", says: "How far the business relies on it is stated by {x}." },
    instead: { states: "who could replace it", says: "Who could replace it is stated by {x}." },
  },
});

/**
 * Positioning. Moore's statement (1991) names the customer, the need, the category, the benefit and the alternative, which
 * are the first four parts. Proof is kept beside them on purpose: a claim customers cannot check does not hold.
 */
export const PositioningTemplate = headNoun({
  noun: "positioning",
  purpose: "the customers {subject} is for know why to choose it over the alternatives",
  phrase: "the positioning of {subject}",
  parts: {
    for: { states: "which customers it speaks to", says: "Which customers it speaks to is stated by {x}." },
    need: { states: "the need it speaks to", says: "The need it speaks to is stated by {x}." },
    promise: { states: "what it promises them", says: "What it promises them is stated by {x}." },
    instead_of: { states: "what they would choose otherwise", says: "What they would choose otherwise is stated by {x}." },
    proof: { states: "why they should believe it", says: "Why they should believe it is stated by {x}." },
    look: { states: "how it is recognized", says: "How it is recognized is stated by {x}." },
  },
});

/**
 * An organization structure. An organization chart holds units and reporting lines, which are the first two parts. How the
 * units work together is kept beside them on purpose: work crosses the lines a chart draws.
 */
export const OrganizationStructure = headNoun({
  noun: "organization structure",
  purpose: "everyone in {subject} knows whom they work with, who decides and where to turn",
  phrase: "the organization structure for {subject}",
  parts: {
    units: { states: "the groups people are in", says: "The groups are stated by {x}." },
    lines: { states: "who answers to whom", says: "Who answers to whom is stated by {x}." },
    roles: { states: "the roles in each group", says: "The roles in each group are stated by {x}." },
    together: { states: "how the groups work together", says: "How the groups work together is stated by {x}." },
    settled_by: { states: "who may change it", says: "It is settled, and changed, only by {x}." },
  },
});

/**
 * A tax. Tax law sets a taxpayer, a base, a rate and a period, which are the first three parts. What proves the figure is
 * kept beside them on purpose: a tax authority asks for it years later.
 */
export const TaxTemplate = headNoun({
  noun: "tax",
  purpose: "the right tax on {subject} is paid on time, and no more than is owed",
  phrase: "the taxes on {subject}",
  parts: {
    owed_to: { states: "which authority it is owed to", says: "Which authority it is owed to is stated by {x}." },
    base: { states: "what it is worked out on", says: "What it is worked out on is stated by {x}." },
    amount: { states: "how much is owed", says: "How much is owed is stated by {x}." },
    due: { states: "when it is filed and paid", says: "When it is filed and paid is stated by {x}." },
    proof: { states: "what proves the figure", says: "The figure is proved by {x}." },
    signed_by: { states: "who signs the return", says: "The return is signed only by {x}." },
  },
});

/**
 * Compensation. Total rewards lists pay, benefits, recognition and development, all read under what is given. The rule that
 * sets it is kept beside them on purpose: people compare, and an unexplained difference is unfair.
 */
export const CompensationTemplate = headNoun({
  noun: "compensation",
  purpose: "people are paid fairly and on time for {subject}, in a way the business can afford",
  phrase: "the compensation for {subject}",
  parts: {
    who: { states: "who receives it", says: "Who receives it is stated by {x}." },
    what: { states: "what is given, and how much", says: "What is given, and how much, is stated by {x}." },
    for: { states: "what earns it", says: "What earns it is stated by {x}." },
    rule: { states: "the rule that sets it", says: "The rule that sets it is stated by {x}." },
    when: { states: "when it is given", says: "When it is given is stated by {x}." },
    approved_by: { states: "who approves it", says: "It is approved only by {x}." },
  },
});

/**
 * A price. A price list holds an item, an amount and a currency, which are read under the first two parts. Who may discount
 * it is kept beside them on purpose: the price paid is the one after the discount.
 */
export const PriceTemplate = headNoun({
  noun: "price",
  purpose: "customers find {subject} worth paying for, and the business earns enough to keep offering it",
  phrase: "the price of {subject}",
  parts: {
    amount: { states: "how much, for what unit", says: "How much, and for what unit, is stated by {x}." },
    for: { states: "which customers it holds for", says: "Which customers it holds for is stated by {x}." },
    covers: { states: "the costs it must cover", says: "The costs it must cover are stated by {x}." },
    compared: { states: "what customers compare it with", says: "What customers compare it with is stated by {x}." },
    discount: { states: "when it may be lower, and who may allow it", says: "A lower price is allowed only by {x}." },
    worked: { states: "how customers answer it", says: "How customers answer it is seen from {x}." },
  },
});

/**
 * An access right. Role based access control has users, roles and permissions, which are the first three parts. When it
 * ends is kept beside them on purpose: old rights nobody removed are how outsiders get in.
 */
export const AccessRight = headNoun({
  noun: "access right",
  purpose: "only those who need {subject} can reach it, and only while they need it",
  phrase: "the access rights to {subject}",
  parts: {
    who: { states: "who holds it", says: "Who holds it is stated by {x}." },
    may: { states: "what they may do", says: "What they may do is stated by {x}." },
    because: { states: "what they need it for", says: "What they need it for is stated by {x}." },
    proved: { states: "how they prove who they are", says: "They prove who they are by {x}." },
    granted_by: { states: "who grants it", says: "It is granted only by {x}." },
    ends: { states: "when it ends", says: "When it ends is stated by {x}." },
  },
});

/**
 * A classification. SKOS gives concepts, labels and broader terms, which are the first two parts. The test for belonging is
 * kept beside them on purpose: a group with no test is filled by taste.
 */
export const ClassificationTemplate = headNoun({
  noun: "classification",
  purpose: "two people put the same {subject} in the same group",
  phrase: "the classification of {subject}",
  parts: {
    groups: { states: "the groups", says: "The groups are stated by {x}." },
    order: { states: "which group is part of which", says: "Which group is part of which is stated by {x}." },
    test: { states: "what puts a thing in a group", says: "What puts a thing in a group is stated by {x}." },
    used_by: { states: "who relies on it", says: "Who relies on it is stated by {x}." },
    changed_by: { states: "who may change it", says: "It is changed only by {x}." },
  },
});

/**
 * A portfolio. PMI's portfolio is components managed together to meet strategic objectives, which are the first two parts.
 * What is stopped is kept beside them on purpose: a portfolio that only grows was not chosen.
 */
export const InvestmentPortfolio = headNoun({
  noun: "portfolio (investments)",
  purpose: "money and time go to the {subject} that serve the business best, and stop going to the rest",
  phrase: "the portfolio of {subject}",
  parts: {
    members: { states: "what is in it", says: "What is in it is stated by {x}." },
    judged_by: { states: "what each is judged by", says: "Each is judged by {x}." },
    share: { states: "how much each one gets", says: "How much each one gets is stated by {x}." },
    balance: { states: "how the whole is balanced", says: "How the whole is balanced is stated by {x}." },
    dropped: { states: "what leaves it, and why", says: "What leaves it, and why, is stated by {x}." },
    settled_by: { states: "who decides", says: "Who decides is stated by {x}." },
  },
});

/**
 * Feedback. A survey holds who answered, what was asked and the answer, which are the first three parts. What was done with
 * it is kept beside them on purpose: people stop answering a business that never does anything.
 */
export const FeedbackTemplate = headNoun({
  noun: "feedback",
  purpose: "what people think of {subject} changes what the business does next",
  phrase: "the feedback on {subject}",
  parts: {
    from: { states: "who gave it", says: "Who gave it is stated by {x}." },
    about: { states: "what it is about", says: "What it is about is stated by {x}." },
    says: { states: "what they said", says: "What they said is stated by {x}." },
    means: { states: "what it adds up to", says: "What it adds up to is stated by {x}." },
    answer: { states: "what was done with it, and whether they were told", says: "What was done with it is stated by {x}." },
  },
});

/**
 * An obligation. ISO 37301 has a business find its obligations, keep them and watch that it does, which are read under
 * three of the parts. What follows when one is broken is kept beside them on purpose: it says which one comes first.
 */
export const ObligationTemplate = headNoun({
  noun: "obligation",
  purpose: "the business does what it must about {subject}, and can show that it did",
  phrase: "the obligations on {subject}",
  parts: {
    says: { states: "what must or must not be done", says: "What must or must not be done is stated by {x}." },
    source: { states: "the law, contract or promise it comes from", says: "Where it comes from is stated by {x}." },
    bound: { states: "who in the business must do it", says: "Who must do it is stated by {x}." },
    due: { states: "by when", says: "By when is stated by {x}." },
    shown: { states: "what shows it was kept", says: "That it was kept is shown by {x}." },
    broken: { states: "what follows when it is not", says: "What follows when it is not kept is stated by {x}." },
  },
});

/**
 * An event. schema.org's Event has a time, a place and attendees, which are read under two of the parts. What must come out
 * of it is kept beside them on purpose: a meeting with no outcome is a cost.
 */
export const EventTemplate = headNoun({
  noun: "event",
  purpose: "the people {subject} needs settle in one sitting what they could not settle apart",
  phrase: "each event for {subject}",
  parts: {
    purpose: { states: "what it is for", says: "What it is for is stated by {x}." },
    people: { states: "who must be there", says: "Who must be there is stated by {x}." },
    when: { states: "when and where", says: "When and where is stated by {x}." },
    agenda: { states: "what is gone through", says: "What is gone through is stated by {x}." },
    outcome: { states: "what came out of it", says: "What came out of it is stated by {x}." },
  },
});

/**
 * A mission. Drucker asks what the business is, who the customer is and what they value, which are the first three parts.
 * What it rules out is kept beside them on purpose: a mission everything fits says nothing.
 */
export const MissionTemplate = headNoun({
  noun: "mission",
  purpose: "anyone in {subject} can tell what is their work and what is not",
  phrase: "the mission of {subject}",
  parts: {
    for: { states: "whom it serves", says: "Whom it serves is stated by {x}." },
    does: { states: "what it does for them", says: "What it does for them is stated by {x}." },
    why: { states: "why that matters", says: "Why that matters is stated by {x}." },
    not: { states: "what it rules out", says: "What it rules out is stated by {x}." },
    settled_by: { states: "who settles it", says: "It is settled, and changed, only by {x}." },
  },
});

/**
 * A financial position. A treasurer's position report holds amounts, currencies and dates, which are the first two parts.
 * The limit is kept beside them on purpose: a position is only too large against a limit.
 */
export const FinancialPosition = headNoun({
  noun: "financial position",
  purpose: "the business can pay what it owes, and is not surprised by a move in {subject}",
  phrase: "the financial position in {subject}",
  parts: {
    amount: { states: "how much is held or owed", says: "How much is held or owed is stated by {x}." },
    date: { states: "when it falls due", says: "When it falls due is stated by {x}." },
    with: { states: "with whom", says: "With whom is stated by {x}." },
    moves: { states: "what could change its worth", says: "What could change its worth is stated by {x}." },
    limit: { states: "the limit it stays within", says: "The limit it stays within is stated by {x}." },
    answer: { states: "what is done to hold it there", says: "What is done to hold it there is stated by {x}." },
  },
});

/**
 * An idea. An idea register holds the idea, who had it and a score, which are read under three of the parts. The cheapest
 * test is kept beside them on purpose: an idea is weighed by trying it.
 */
export const IdeaTemplate = headNoun({
  noun: "idea",
  purpose: "a good idea for {subject} is not lost, and a weak one is dropped early",
  phrase: "each idea for {subject}",
  parts: {
    what: { states: "what it is", says: "The thing itself is stated by {x}." },
    from: { states: "who had it", says: "Who had it is stated by {x}." },
    need: { states: "the need it would meet", says: "The need it would meet is stated by {x}." },
    worth: { states: "what it could be worth", says: "What it could be worth is stated by {x}." },
    test: { states: "the cheapest way to find out", says: "The cheapest way to find out is stated by {x}." },
    fate: { states: "whether it is taken up, kept or dropped", says: "Whether it is taken up, kept or dropped is stated by {x}." },
  },
});

/**
 * Inventory. Stock control holds a quantity, a place and a reorder point, which are three of the parts. What is spoiled or
 * lost is kept beside them on purpose: the books and the shelf drift apart.
 */
export const InventoryTemplate = headNoun({
  noun: "inventory",
  purpose: "there is enough {subject} when it is needed, and no money sits in what is not",
  phrase: "the inventory of {subject}",
  parts: {
    what: { states: "what is held, and how much", says: "What is held, and how much, is stated by {x}." },
    where: { states: "where it is", says: "Its place is stated by {x}." },
    moves: { states: "what comes in and goes out", says: "What comes in and goes out is stated by {x}." },
    reorder: { states: "when more is ordered", says: "When more is ordered is stated by {x}." },
    worth: { states: "what it is worth", says: "What it is worth is stated by {x}." },
    checked: { states: "how the count is known to be right", says: "That the count is right is shown by {x}." },
  },
});

/**
 * A business model. Osterwalder's canvas (2010) has nine blocks: customers, value, channels, relationships, revenue,
 * resources, activities, partners and costs, which are read under the first five parts. What must be true is kept beside
 * them on purpose: a canvas can be full and wrong.
 */
export const BusinessModelTemplate = headNoun({
  noun: "business model",
  purpose: "{subject} can be seen to earn more than it costs before it is built out",
  phrase: "the business model of {subject}",
  parts: {
    customers: { states: "who pays, and who uses", says: "Who pays, and who uses, is stated by {x}." },
    value: { states: "what they get", says: "What they get is stated by {x}." },
    reaches: { states: "how it reaches them", says: "How it reaches them is stated by {x}." },
    earns: { states: "how it earns", says: "How it earns is stated by {x}." },
    takes: { states: "what it takes to run, and what that costs", says: "What it takes to run is stated by {x}." },
    must_be_true: { states: "what must be true for it to work", says: "What must be true for it to work is stated by {x}." },
  },
});

/**
 * A customer experience. A journey map holds stages, touchpoints and feelings, which are the first three parts. What the
 * business must do behind each is kept beside them on purpose: the map changes nothing without it.
 */
export const CustomerExperience = headNoun({
  noun: "customer experience",
  purpose: "{subject} find dealing with the business easy, and come back",
  phrase: "the customer experience of {subject}",
  parts: {
    who: { states: "whose it is", says: "The one it belongs to is stated by {x}." },
    stages: { states: "what they go through", says: "What they go through is stated by {x}." },
    feels: { states: "how it goes for them", says: "How it goes for them is seen from {x}." },
    breaks: { states: "where it fails them", says: "Where it fails them is stated by {x}." },
    behind: { states: "what the business does behind each stage", says: "What the business does behind each stage is stated by {x}." },
  },
});

/**
 * Continuity. ISO 22301 asks for the vital work, how long it may stop and tested plans, which are read under four of the
 * parts. Who may declare a disruption is kept beside them on purpose: hours are lost while nobody says so.
 */
export const ContinuityTemplate = headNoun({
  noun: "continuity",
  purpose: "{subject} keeps going, or comes back in time, when something breaks",
  phrase: "the continuity of {subject}",
  parts: {
    vital: { states: "what must not stop", says: "What must not stop is stated by {x}." },
    threats: { states: "what could stop it", says: "What could stop it is stated by {x}." },
    time: { states: "how long it may stop", says: "How long it may stop is stated by {x}." },
    way: { states: "how it is kept going or brought back", says: "How it is brought back is stated by {x}." },
    declared_by: { states: "who may say that it has begun", says: "It is set in motion only by {x}." },
    tested: { states: "what shows that it works", says: "That it works is shown by {x}." },
  },
});

/** Every head noun template, the catalog an element's object picks from. */
export const HEAD_NOUNS: readonly AnyHeadNoun[] = [
  Governance, CompetitorTemplate, TechnologyTemplate, BusinessEnvironment, VisionTemplate, CompetenceTemplate, StakeholderTemplate,
  DecisionTemplate, NeedTemplate, BusinessConcept, MetricTemplate, IntellectualProperty, MarketTemplate,
  PolicyTemplate, PlanTemplate, RequirementTemplate, StrategyTemplate, PerformanceTemplate,
  ProcessTemplate, ProgramTemplate, ProjectTemplate, RiskTemplate, IssueTemplate, RequestTemplate,
  CapabilityTemplate, RelationshipTemplate, ScheduleTemplate, InformationTemplate, CommunicationTemplate, KnowledgeTemplate,
  SalesOpportunity, SystemTemplate, GoalTemplate, ResourceTemplate, AssetTemplate, ControlTemplate,
  ReportTemplate, ProductTemplate, ChangeTemplate, RoleTemplate, LedgerAccountTemplate, AgreementTemplate,
  OrderTemplate, TransactionTemplate, ForecastTemplate, BudgetTemplate, CostTemplate, DesignTemplate,
  TrainingTemplate, AssessmentTemplate, CustomerTemplate, WorkerTemplate, SupplierTemplate, PositioningTemplate,
  OrganizationStructure, TaxTemplate, CompensationTemplate, PriceTemplate, AccessRight, ClassificationTemplate,
  InvestmentPortfolio, FeedbackTemplate, ObligationTemplate, EventTemplate, MissionTemplate, FinancialPosition,
  IdeaTemplate, InventoryTemplate, BusinessModelTemplate, CustomerExperience, ContinuityTemplate,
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
