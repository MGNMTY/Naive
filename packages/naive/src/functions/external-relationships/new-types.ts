// The record types this function's documents need and main does not have: a proposal, not agreed yet. None of them is
// written into record-types.json until a person agrees this page. All were drafted on 2026-12-23, and each draft is held
// here to one rule: a record is a fact the business asserts, never a document, a section of one, a grouping of other
// records or a number worked out from them.
//
//   NEW_TYPES     passes the rule, and no type on main holds it: its class, its fields, who writes it and what it closes
//   NOT_A_TYPE    fails the rule, and which records already hold it
//   CHOICES       two answers both work, so a person picks; nothing here picks
//   ELSEWHERE     another function's draft, or a shared one, that our documents wait for; we do not add it
//
// new-types-test.ts holds this page to the register, the schemas and the data model, and fails for each new type until
// its schema, its class and its writer are there and the contents it closes are held.

/** One content of a document in document-contents.json that the type closes. */
export type Closes = {
  readonly activity: string;
  /** The content, word for word. */
  readonly item: string;
  /** The fields of the new type that hold it. */
  readonly fields: readonly [string, ...string[]];
  /** held or partly where the activity writes the type; named where it only reads it, so the register names it as the holder. */
  readonly as: "held" | "partly" | "named";
};

export type NewType = {
  readonly id: string;
  /** Why it is a fact and not a document or a computation. */
  readonly fact: string;
  readonly data: "master" | "transactional" | "reference";
  /** The shape of its status, as record-types.json names it; null for a record that is written once and never moves. */
  readonly lifecycle: "document" | "case" | null;
  readonly required: readonly string[];
  /** Every field path and what it holds. One marked "added" was not in the draft, and a content below needs it. */
  readonly fields: Readonly<Record<string, string>>;
  readonly writers: readonly [string, ...string[]];
  /** What its writer does when what it is made from is missing, not good enough, changed or taken back. */
  readonly inputs: { readonly missing: string; readonly poor: string; readonly changed: string; readonly takenBack: string };
  readonly closes: readonly [Closes, ...Closes[]];
  /** Each type on main that comes near it, and a path that type would need and does not define. */
  readonly near: Readonly<Record<string, { readonly lacks: string; readonly why: string }>>;
};

export const NEW_TYPES: readonly NewType[] = [
  {
    id: "relationship-assessment",
    fact: "what a named person judged on one day, with the records that show it; a later judgement is a new record, and the review of a relationship is worked out from them",
    data: "transactional", lifecycle: null,
    required: ["relationship", "assessed_on", "assessed_by", "influence", "standing", "shown_by"],
    fields: {
      relationship: "the relationship it is about",
      assessed_on: "the day it was judged",
      assessed_by: "added: the person who judged it, because a judgement nobody owns is not a fact",
      influence: "low, medium or high: how much the body can help or harm the business",
      can_help: "how it can help",
      can_harm: "how it can harm",
      standing: "none, weak, sound or strong: how good the tie is",
      "shown_by[]": "the records that show it, or that none does",
      meets_purpose: "added: yes, partly or no: whether the relationship does what it is for",
      "works[]": "added: what is good about it",
      "gaps[]": "where it is weak or missing",
      "signs[].sign": "added: one sign the engagement program set",
      "signs[].seen": "added: whether it was seen",
      "takes.people": "who it would take to better it",
      "takes.hours": "the working time that would take",
      "takes.cost.value": "the money that would take",
      "takes.cost.currency": "its currency",
    },
    writers: ["12.2.1.1"],
    inputs: {
      missing: "with no relationship on record there is nothing to judge, so nothing is written",
      poor: "with no meeting or interaction behind it, the standing is none and shown_by says that no record shows it",
      changed: "a new assessment is written for the new day; the old one stays as it was judged",
      takenBack: "the assessment stays, because it was the judgement on that day",
    },
    closes: [
      { activity: "12.2.1.1", item: "How strong the relationship is now", fields: ["standing", "shown_by[]", "assessed_on"], as: "held" },
      { activity: "12.2.1.1", item: "How much each body can affect the business", fields: ["influence", "can_help", "can_harm"], as: "held" },
      { activity: "12.2.1.3", item: "Whether the relationship is achieving what it is for", fields: ["meets_purpose"], as: "named" },
      { activity: "12.2.1.3", item: "Its strengths and weaknesses", fields: ["works[]", "gaps[]"], as: "named" },
      { activity: "12.2.3.2", item: "Whether each goal was met", fields: ["signs[].sign", "signs[].seen"], as: "named" },
      { activity: "12.2.3.2", item: "What got in the way and what has changed since the last review", fields: ["gaps[]", "assessed_on"], as: "named" },
    ],
    near: { partner: { lacks: "standing", why: "it holds how strong the tie should be, and nothing about how strong it was found to be or when" } },
  },
  {
    id: "engagement-program",
    fact: "what the business decided it wants from one relationship, what will show it, and the contacts it planned; how far it has come is read from the meetings held and is never stored here",
    data: "transactional", lifecycle: "document",
    required: ["relationship", "purpose", "signs"],
    fields: {
      relationship: "the relationship it is for; one plan serves one",
      purpose: "what the business wants from it, set before any contact",
      "signs[]": "what will show that it works, set before it starts",
      "opening.by": "the person who makes the first contact",
      "opening.through": "the party who introduces them",
      "steps[].id": "a short name for one contact",
      "steps[].means": "meeting, call, letter, email, paper, event, teaching or trade-group",
      "steps[].purpose": "what this contact is for",
      "steps[].by": "the person who makes it",
      "steps[].planned_for": "the day it is planned for",
      "steps[].prepare[]": "what must be read or sent first",
      "steps[].answer": "added: what the other side gives back",
      "steps[].answer_by": "added: the day their answer is due",
      "spacing.wait": "the least time between two contacts",
      "spacing.set_by": "the person who set it",
      "most_contacts.count": "the most contacts to make",
      "most_contacts.set_by": "the person who set it",
    },
    writers: ["12.1.1", "12.1.3", "12.2.2.4", "12.5.1"],
    inputs: {
      missing: "with no relationship on record nothing is planned",
      poor: "a relationship with no purpose is asked about first, because a plan for nothing has no sign to look for",
      changed: "a draft is worded again; an approved plan is left as it stands, because what a rerun does to an approved record is not decided",
      takenBack: "the plan is put to a person to retire, and no further contact is made from it",
    },
    closes: [
      { activity: "12.2.2.4", item: "What people should read beforehand", fields: ["steps[].prepare[]"], as: "held" },
      { activity: "12.2.2.1", item: "The points at which the business and the agency must deal with each other", fields: ["steps[].id", "steps[].means", "steps[].purpose"], as: "named" },
      { activity: "12.2.2.1", item: "At each point, what the business sends and what the agency gives back", fields: ["steps[].prepare[]", "steps[].answer"], as: "named" },
      { activity: "12.2.2.1", item: "The date each side's part is due", fields: ["steps[].planned_for", "steps[].answer_by"], as: "named" },
      { activity: "12.2.3.1", item: "The benefits the business expects from belonging", fields: ["purpose", "signs[]"], as: "named" },
      { activity: "12.2.3.2", item: "The goals set for the partnership and the measure of success for each", fields: ["purpose", "signs[]"], as: "named" },
    ],
    near: {
      campaign: { lacks: "relationship", why: "it speaks to an audience through channels, and not to one party in one role" },
      meeting: { lacks: "relationship", why: "it is one contact, and nothing says what the contacts are for together" },
    },
  },
  {
    id: "advice-given",
    fact: "that somebody was asked one question, what they said, what they stood to gain, and what was done with it",
    data: "transactional", lifecycle: "case",
    required: ["question", "advisor", "stake"],
    fields: {
      question: "the question put to them",
      relationship: "the relationship it bears on, where it bears on one",
      advisor: "the person, or the party outside",
      knows: "what they know of the matter, and what qualifies them",
      told: "what they were told",
      keep_private: "what they were asked to keep to themselves",
      stake: "what they stand to gain from the answer, or that they stand to gain nothing",
      said: "what they advised, in writing",
      "differs[].advice": "another advice that says something else",
      "differs[].how": "how it differs",
      heard_on: "the day they gave it",
      heard_in: "the meeting or interaction it was given in",
      ask_again_on: "when they are asked again",
      done: "what was done with it, and why where it was not followed",
    },
    // 11.3.2, where Risk and compliance asks an expert, writes it too, so its owner is the venture and not this function.
    writers: ["12.2.1.4", "12.2.1.5", "11.3.2"],
    inputs: {
      missing: "with no question a person wants answered, nobody is asked",
      poor: "an advisor whose stake nobody has stated is asked for it before the advice counts",
      changed: "a changed question is a new record, because the old answer was to the old question",
      takenBack: "advice its giver takes back is kept, and done says it was not followed because it was taken back",
    },
    closes: [
      { activity: "12.2.1.4", item: "What advice is being sought on", fields: ["question"], as: "held" },
      { activity: "12.2.1.4", item: "Which people inside the business were consulted", fields: ["advisor"], as: "held" },
      { activity: "12.2.1.4", item: "Who gave each piece of advice and when", fields: ["advisor", "heard_on"], as: "held" },
      { activity: "12.2.1.4", item: "What each adviser said, with the concerns and changes they raised", fields: ["said"], as: "held" },
      { activity: "12.2.1.4", item: "Whether each suggestion was taken up or turned down, and why", fields: ["done"], as: "held" },
      { activity: "12.2.1.5", item: "The questions put to the advisers", fields: ["question"], as: "held" },
      { activity: "12.2.1.5", item: "What the advisers said on each question, and how widely each view was held", fields: ["said", "differs[].how"], as: "partly" },
    ],
    near: {
      interaction: { lacks: "question", why: "it holds that two sides spoke, only with somebody outside, and never their stake" },
      meeting: { lacks: "minutes[].stake", why: "it holds what was said in the room, and not what the speaker stood to gain or what became of it" },
      "decision-record": { lacks: "advisor", why: "it holds what was chosen, and advice is kept even when nothing is chosen" },
    },
  },
  {
    id: "interest-declaration",
    fact: "that one person said, on one day, that they or someone close stands to gain from a matter, and what was done about it",
    data: "transactional", lifecycle: "case",
    required: ["person", "capacity", "matter", "interest", "whose", "declared_on"],
    fields: {
      person: "the person, or the party outside",
      capacity: "director, manager, outside-counsel or other: in what capacity they act for the business",
      matter: "the record it bears on, such as a legal matter, a contract or a decision",
      interest: "what they stand to gain or lose, and how they are connected to the other side",
      whose: "their-own, someone-close or another-client",
      declared_on: "the day they said so",
      handled_by: "nothing-needed, left-the-room, did-not-vote, gave-up-the-work, gave-up-the-interest or consent-in-writing",
      reason: "why that was enough",
      answered_by: "added: the person who said it was enough, who is never the one who declared it",
    },
    writers: ["12.4.5.2"],
    inputs: {
      missing: "a lawyer who has said nothing about conflicts is asked, and is not engaged until they answer",
      poor: "one that does not say whose interest it is goes back to whoever declared it",
      changed: "a changed interest is a new declaration; the first stays as it was made",
      takenBack: "it is kept and dropped with the reason, because it was said",
    },
    closes: [
      { activity: "12.4.5.2", item: "Any conflict of interest the firm disclosed, and whether the business agreed to it", fields: ["interest", "whose", "handled_by", "answered_by"], as: "held" },
      { activity: "12.4.2", item: "Every deal with a related party, how they are related and who approved it", fields: ["person", "interest", "matter", "answered_by"], as: "named" },
      { activity: "12.4.9", item: "Any conflict of interest a side declares", fields: ["interest", "matter", "handled_by"], as: "named" },
    ],
    near: {
      people: { lacks: "people[].interests", why: "it says what a person does for the business, and one version of it is kept, so a dated declaration would be written over" },
      contract: { lacks: "interest", why: "it holds what the two sides promised, and a declaration is made by one person about themselves" },
    },
  },
  {
    id: "matter-budget",
    fact: "what one firm said on one day its work on one matter would cost, stage by stage, and whether a person agreed; the total is the sum of the stages and is never stored",
    data: "transactional", lifecycle: "document",
    required: ["matter", "from", "version", "stages"],
    fields: {
      matter: "the legal matter",
      from: "the firm that sent it",
      version: "its number among those sent for this matter",
      sent_on: "the day it was sent",
      plan: "how they mean to handle the matter",
      expected_result: "the result they expect",
      "stages[].name": "one stage of the work",
      "stages[].task_code": "the UTBMS code its hours are billed under",
      "stages[].hours": "added: the hours expected",
      "stages[].cost.value": "what the stage's fees will come to",
      "stages[].cost.currency": "their currency",
      "stages[].expenses[].what": "added: travel, an expert, an investigator or another cost beside the fees",
      "stages[].expenses[].amount.value": "added: what it will come to",
      "stages[].expenses[].amount.currency": "added: its currency",
      "stages[].by": "when it will be done",
      "rates[].who": "the lawyer, or their level",
      "rates[].rate.value": "what an hour costs",
      "rates[].rate.currency": "its currency",
      "assumptions[]": "the guesses the figures rest on",
      finance_found: "what Finance found when it read it",
      "serves[].function": "a function the work serves",
      "serves[].backs": "whether it stands behind the cost",
      "questions[]": "what the business asked before it answered",
      change_rule: "how a later change is told and agreed",
      document: "the budget as it was sent",
    },
    writers: ["12.4.5.3"],
    inputs: {
      missing: "a firm that has sent none is asked for one, and no work is agreed to",
      poor: "one with a stage and no cost goes back to the firm, because a sum is never guessed",
      changed: "a changed budget is a new version; the one a person agreed to stays until the new one is agreed",
      takenBack: "the version the firm takes back is put to a person to retire, and the one before it is not revived by itself",
    },
    closes: [
      { activity: "12.4.5.3", item: "The approach to the matter: how long it needs and the position on each main step", fields: ["plan", "stages[].name", "stages[].by"], as: "held" },
      { activity: "12.4.5.3", item: "The work split into stages with the hours expected for each", fields: ["stages[].name", "stages[].hours"], as: "held" },
      { activity: "12.4.5.3", item: "Travel, experts, investigators and other costs expected at each stage", fields: ["stages[].expenses[].what", "stages[].expenses[].amount.value"], as: "held" },
      { activity: "12.4.5.3", item: "The hourly rate of each person on the work, and why it is fair", fields: ["rates[].who", "rates[].rate.value"], as: "partly" },
    ],
    near: {
      quote: { lacks: "matter", why: "it is an offer at a price that can be taken up, and a budget is an estimate with its guesses, sent again as the matter moves" },
      budget: { lacks: "matter", why: "it is what the business plans to spend, by category and month" },
      "legal-matter": { lacks: "budget.stages", why: "it holds the one sum a person agreed for the whole matter" },
    },
  },
  {
    id: "counsel-work",
    fact: "that one piece of work was asked of a lawyer on one matter, what came back and when, and what it said",
    data: "transactional", lifecycle: "case",
    required: ["matter", "from", "kind", "asked"],
    fields: {
      matter: "the legal matter",
      from: "the lawyer or expert",
      kind: "advice, filing, paper, status-report, expert-report or other",
      asked: "what was asked for",
      asked_on: "the day it was asked for",
      due: "the day it is wanted",
      received_on: "the day it was handed over",
      stands: "where the case stands, as it says",
      next: "what comes next",
      "choices[].choice": "what the business must choose",
      "choices[].by": "the day it must be chosen",
      likely_end: "how they think it will end, and how strong each side's case is",
      "could_cost.value": "what that end could cost",
      "could_cost.currency": "its currency",
      "unbilled.value": "added: work done and not yet billed, on the day it reports",
      "unbilled.currency": "added: its currency",
      "next_cost.value": "added: what the next period is expected to cost",
      "next_cost.currency": "added: its currency",
      check_found: "whether it answers what was asked, and what is missing",
      document: "the work itself",
      "readers[]": "the people who may read it",
    },
    writers: ["12.4.5.4"],
    inputs: {
      missing: "work not in by its day is asked after, and the record stays open",
      poor: "work that does not answer what was asked goes back, and check_found says what is missing",
      changed: "a corrected piece is a new record that says what it corrects",
      takenBack: "it is kept and marked dropped, because the business may already have acted on it",
    },
    closes: [
      { activity: "12.4.5.4", item: "Work done but not yet billed", fields: ["unbilled.value", "unbilled.currency"], as: "held" },
      { activity: "12.4.5.4", item: "What the next period is expected to cost", fields: ["next_cost.value", "next_cost.currency"], as: "held" },
      { activity: "12.4.5.4", item: "Where the matter stands today", fields: ["stands"], as: "held" },
      { activity: "12.4.5.4", item: "What is coming that matters, and what it could mean", fields: ["next", "likely_end", "could_cost.value"], as: "held" },
      { activity: "12.4.5.4", item: "Each piece of finished work counsel delivered, and when it arrived", fields: ["document", "received_on"], as: "held" },
      { activity: "12.4.7", item: "How strong each side's case is, and how likely the business is to lose", fields: ["likely_end", "could_cost.value"], as: "named" },
    ],
    near: {
      "legal-matter": { lacks: "work", why: "it is the matter as a whole, and one matter has many pieces of work" },
      "purchase-order": { lacks: "matter", why: "it orders goods or services at a price, and holds nothing of what came back or who may read it" },
    },
  },
  {
    id: "ip-use",
    fact: "that one right of the business was seen in use by somebody on one day, whether they may, and what was done",
    data: "transactional", lifecycle: "case",
    required: ["right", "used_by", "where", "found_on", "allowed"],
    fields: {
      right: "the intellectual property asset",
      used_by: "who uses it, by the name they use it under",
      party: "the party, once the business holds a record of them",
      where: "where it was seen",
      since: "since when, as far as is known",
      found_on: "the day it was found",
      found_by: "who found it",
      searched: "where they looked",
      allowed: "unknown, licensed, allowed-by-law or not-allowed",
      licence: "the contract that allows it",
      terms_kept: "unknown, kept or broken",
      done: "what was done about it",
      matter: "the legal matter it became",
    },
    writers: ["12.4.6.1"],
    inputs: {
      missing: "with no right on record nothing is looked for",
      poor: "a use nobody can place stays unknown, and unknown is never read as allowed",
      changed: "a licence granted or ended since is checked again, and the use is marked from what the contract says now",
      takenBack: "a right given up closes every open use of it, with that as the reason",
    },
    closes: [
      { activity: "12.4.6.1", item: "Whether someone is infringing it, or it infringes someone else's right, and what is being done", fields: ["used_by", "allowed", "done", "matter"], as: "partly" },
    ],
    near: {
      "ip-asset": { lacks: "uses", why: "it is the right itself, one version of it is kept, and a right has many uses, each found on its own day" },
      "legal-matter": { lacks: "right", why: "most uses never become a matter" },
    },
  },
];

/** A draft that fails the rule. `heldBy` names, for each part of it, a field on main that already holds that part. */
export const NOT_A_TYPE: Readonly<Record<string, { readonly why: string; readonly heldBy: Readonly<Record<string, string>> }>> = {
  "compliance-program": {
    why: "it groups other records: every part of it is a duty, a risk, a rule, a check, a training or an audit that has its own record, so the program is read from those and never written",
    heldBy: {
      "the laws it covers": "obligation.basis", "where the business could break them": "risk.cause", "the rules it sets": "policy.rules[].text",
      "the checks it sets up": "control.frequency", "the training it sets up": "training-plan.actions", "who answers for it": "policy.owner",
      "when it is next reviewed": "policy.review_date", "who reviews it": "audit.auditor",
    },
  },
};

/** Two answers both work. What each one means is said, and neither is picked. */
export const CHOICES: Readonly<Record<string, { readonly question: string; readonly options: readonly [string, string, ...string[]] }>> = {
  "stakeholder-agreement": {
    question: "Is an agreement with a lender, an investor, an agency or a trade group a type of its own, or today's contract?",
    options: [
      "Its own type: the External relationships view says contracts split by the other side's role, so contract is renamed for our roles and the other roles' contracts leave it",
      "Today's contract: it already holds the parties, the terms, the signers and the dates, and gains its later changes and what must stay confidential; the view's split is then given up",
    ],
  },
  "legal-brief": {
    question: "Is a legal problem written down before a lawyer sees it a record of its own, or the first part of a legal matter?",
    options: [
      "Its own type: outside counsel's program was written that way on December 23, and Risk and compliance reads its dates",
      "Fields of legal-matter: the facts, the question, what it turns on and its dates belong to the matter, which then opens before a lawyer is chosen; each task becomes a piece of counsel-work, and that program is changed",
    ],
  },
  "civic-support": {
    question: "Is a public program the business backs worth a type today, when no document in the register needs one?",
    options: ["Add it: it is a fact, and nothing else says why the business backs a cause or how it stays fair", "Leave it out until a document needs it: the position, the risk and the spending already have records"],
  },
  "outside-gift": {
    question: "Is a gift to somebody outside worth a type today, when no document in the register needs one?",
    options: ["Add it: it is a fact, and a gift to an official that nobody wrote down is a legal risk", "Leave it out until a document needs it: a policy can forbid it and an expense shows it was paid"],
  },
};

/** Types our documents wait for and do not own. */
export const ELSEWHERE: Readonly<Record<string, { readonly owner: string; readonly why: string; readonly stillLacks?: string }>> = {
  relationship: { owner: "shared", why: "partner folds into it, and three of our activities write nothing until it is there", stillLacks: "the level of government a body works at, a lasting fact about the body that the drafted assessment repeated each time" },
  "legal-opinion": { owner: "risk-and-compliance", why: "it specifies the type for its own 11.3.4 and for our 12.4.8, whose six contents it holds, with the place whose law applies and the best argument against the answer" },
  "rights-of-others": { owner: "shared", why: "the other half of the one content ip-use closes in part: whether we infringe somebody else's right" },
  "meeting-obligation": { owner: "shared", why: "12.1.1, 12.1.2 and 12.1.3 write it, and no content of ours names it" },
  "variance-explanation": { owner: "finance", why: "why each large variance happened, for the board in 12.3.1" },
};
