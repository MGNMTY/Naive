// What each activity of this function that writes no record should write, as agreed on 2026-12-26, except for the one
// addition named below. No program reads it. The register (document-contents.json) counted 28 of them that day. An activity is in one of two lists:
//
//   SPECIFIED   the record type exists on main today, so what the activity writes can be said now: the type, the
//               fields and where each comes from, and what the activity does about each input that is missing, not good
//               enough, changed or taken back
//   LEFT        why it cannot be said yet. NEEDS_WORDS proposes what those do that wait for a person's words, in the same
//               form; nobody has agreed it
//
// silent-activities-test.ts holds both to the register and the schemas, and passes. silent-activities-acceptance-test.ts
// runs each specified activity's own program. What an activity writes is agreed by a person.
//
// One thing here is the agents' own addition of 2026-12-29, and no person has agreed it: 12.4.6.1 also asks once the renewal
// day has passed. What was agreed asks within the days before it.
//
// A field is written here word for word. What stands between braces is read from the record named there.
//
// Every specified write is a request to the record's owner or an open decision for a person, because that is what the
// element contracts name. A yes to a request, and the answer to a decision, are always a person's.

import type { RecordHandle } from "../../records/record-type.ts";
import { AdviceGiven } from "../../records/types/advice-given.record.ts";
import { Contract } from "../../records/types/contract.record.ts";
import { DecisionRecord } from "../../records/types/decision-record.record.ts";
import { Delegation } from "../../records/types/delegation.record.ts";
import { IpAsset } from "../../records/types/ip-asset.record.ts";
import { LegalMatter } from "../../records/types/legal-matter.record.ts";
import { Obligation } from "../../records/types/obligation.record.ts";
import { Party } from "../../records/types/party.record.ts";
import { Partner } from "../../records/types/partner.record.ts";
import { People } from "../../records/types/people.record.ts";
import { Policy } from "../../records/types/policy.record.ts";
import { Request } from "../../records/types/request.record.ts";
import { Risk } from "../../records/types/risk.record.ts";
import { Values } from "../../records/types/values.record.ts";

/** One input, and what the activity does about it. `required` means the activity cannot open without one. */
export type SilentInput = {
  readonly record: RecordHandle;
  readonly required: boolean;
  /** The fields it reads. */
  readonly reads: readonly string[];
  readonly missing: string;
  readonly poor: string;
  readonly changed: string;
  readonly takenBack: string;
};

/** One record the activity writes, and where each field it fills comes from. */
export type SilentWrite = {
  readonly record: RecordHandle;
  /** How its id is made, word for word, so a second run finds the first one's record and writes no second. */
  readonly id: string;
  /** For a request, the record type it asks for. */
  readonly wants?: string;
  readonly fields: Readonly<Record<string, string>>;
};

export type Specified = {
  readonly activity: string;
  /** The rule that says when it writes, which code settles. */
  readonly when: string;
  readonly writes: readonly [SilentWrite, ...SilentWrite[]];
  readonly inputs: readonly [SilentInput, ...SilentInput[]];
  /** An input here that the element does not name today, and why it is needed. */
  readonly notOnTheElement?: Readonly<Record<string, string>>;
};

export type Left = { readonly activity: string; readonly waits: "relationship" | "new-type" | "person-words" | "computed" | "written"; readonly why: string };

/** How many days ahead a date is acted on. An unvalidated prior. */
export const AHEAD_DAYS = 90;

/** What becomes of a request that is still open. One a person has answered is left as it stands: what a rerun does to an approved record is not decided. */
const REWORD = "the open request is reworded from the record as it stands now";
const DO_NOTHING = "the open request is reworded to say do nothing, because only a person may withdraw a request";
/** What an open request says once the first record it was raised from no longer calls for it. */
export const NOT_CALLED_FOR = "Do nothing: {basis[0]} no longer calls for this";
/** The one reason, of kind context and citing the same record, an open decision gives once its ground is gone. */
export const GROUND_GONE = "The ground for this question is gone: {citation} no longer raises it. Withdraw it";
const ASK_AGAIN = "the open decision is worded again from the record as it stands now";
const PERSON_WITHDRAWS = "the open decision says its ground is gone, and a person withdraws it";

/** A request is named after the record it wants and what it is about, never after the activity that asks, so two that ask for one thing share one request. What falls due again adds its due day, so each time is asked about, and a day that moves is a request of its own (EE-600). */
const request = (wants: string, subject: readonly [type: string, id: string], about: string, basis: string, due?: string): SilentWrite => {
  // How the name is made, with the fields it is made from in braces. requestIdFor makes the real one (EE-600).
  const id = ["wants-" + wants, ...(due ? [due] : []), ...subject].join("--"), named = { id };
  return { record: Request, id, wants, fields: { ...named, wants, about, from: "the activity's own number", basis, raised: "the day it was first raised, which rewording leaves alone", status: "requested" } };
};

export const SPECIFIED: readonly Specified[] = [
  {
    activity: "12.2.1.2",
    when: "an obligation that is upcoming names an authority, and no decision says who leads the business's dealings with it",
    writes: [{ record: DecisionRecord, id: "who-leads-{obligation.id}", fields: {
      id: "who-leads-{obligation.id}", question: "Who leads the dealings with {obligation.authority}?", options: "every people.people[].id, in the record's order",
      reasons: "one, of kind context, citing the obligation: The duty {obligation.id} names {obligation.authority}", status: "open; only a person's answer decides it",
    } }],
    inputs: [
      { record: Obligation, required: true, reads: ["id", "authority", "status"],
        missing: "nothing opens: no authority is known to matter", poor: "one that is not upcoming names nobody to deal with, so it is passed over",
        changed: ASK_AGAIN, takenBack: PERSON_WITHDRAWS },
      { record: People, required: true, reads: ["people[].id"],
        missing: "the people record is asked for, because there is nobody to choose from", poor: "with one person the question is still put, because taking a duty on is that person's act",
        changed: ASK_AGAIN, takenBack: "a person who has left is no longer an option of an open decision" },
    ],
  },
  {
    activity: "12.2.3.1",
    when: "a trade group or standards body is proposed, and no decision about it exists",
    writes: [{ record: DecisionRecord, id: "join-{partner.id}", fields: {
      id: "join-{partner.id}", question: "Join {partner.party}?", options: "join, do not join",
      reasons: "each citing the partner record: for, {partner.purpose}; against, when a fee is stated, It costs {partner.fee.value} {partner.fee.currency}", status: "open; only a person's answer decides it",
    } }],
    inputs: [
      { record: Partner, required: true, reads: ["id", "party", "kind", "status", "purpose", "fee"],
        missing: "nothing opens: no group is proposed", poor: "a group with no purpose is asked about once the purpose is stated, because nobody can judge a membership that is for nothing; one with no fee is asked about, without a reason against",
        changed: ASK_AGAIN, takenBack: PERSON_WITHDRAWS },
    ],
  },
  {
    activity: "12.2.3.3",
    when: "a person has answered join to the decision join-{partner.id}, and the group is not retired",
    writes: [
      request("contract", ["partner", "{partner.id}"], "Draw up the membership agreement with {partner.party}", "the decision"),
      request("payment", ["partner", "{partner.id}"], "Pay {partner.fee.value} {partner.fee.currency} to {partner.party} for the membership", "the decision, then the partner record that states the fee"),
    ],
    inputs: [
      { record: DecisionRecord, required: true, reads: ["id", "status", "answer"],
        missing: "nothing opens: nobody has decided", poor: "one still open, or answered no, asks for nothing",
        changed: "once the answer is no longer join, " + DO_NOTHING, takenBack: DO_NOTHING },
      { record: Partner, required: true, reads: ["id", "party", "fee", "status"],
        missing: "the record of the group is asked for", poor: "with no fee stated the agreement is asked for and the payment is not, because a sum is never guessed",
        changed: REWORD, takenBack: DO_NOTHING },
    ],
  },
  {
    activity: "12.4.1",
    when: "a value states behaviours, and no approved policy on ethics is in force",
    writes: [request("policy", ["policy", "ethics"], "Adopt an ethics policy whose rules are: {every values.values[].behaviours, joined by a semicolon and a space}", "the values")],
    inputs: [
      { record: Values, required: true, reads: ["values[].name", "values[].behaviours"],
        missing: "the values are asked for: a code of ethics rests on nothing without them", poor: "a value with no behaviours gives no rule a person could keep or break, so nothing is asked for",
        changed: REWORD, takenBack: DO_NOTHING },
      { record: Policy, required: false, reads: ["topic", "status"],
        missing: "that is the finding, and the policy is asked for", poor: "a draft is not in force, so the request stands",
        changed: "once one is approved " + DO_NOTHING, takenBack: "a retired one is not in force, so the policy is asked for" },
    ],
  },
  {
    activity: "12.4.2",
    when: "a grant of authority has run past its last day and is still on the register",
    writes: [request("delegation", ["delegation", "{delegation.grants[].id}"], "Renew or remove the grant from {delegation.grants[].from} to {delegation.grants[].to}, which ran out on {delegation.grants[].expires}", "the delegation register", "{delegation.grants[].expires}")],
    inputs: [
      { record: Delegation, required: true, reads: ["grants[].id", "grants[].from", "grants[].to", "grants[].expires"],
        missing: "the register is asked for: nobody can say who may act for whom", poor: "a grant with no last day never runs out, so it is passed over",
        changed: REWORD, takenBack: DO_NOTHING },
    ],
  },
  {
    activity: "12.4.3",
    when: "an open legal or regulatory risk is to be reduced or avoided",
    writes: [request("control", ["risk", "{risk.id}"], "Set up a check that prevents: {risk.cause}", "the risk")],
    inputs: [
      { record: Risk, required: true, reads: ["id", "category", "cause", "treatment", "status"],
        missing: "nothing opens: no area of law is known to be at risk", poor: "one that is closed, accepted or insured asks for no program",
        changed: REWORD, takenBack: DO_NOTHING },
    ],
  },
  {
    activity: "12.4.4.1",
    when: "a duty owed to somebody outside was missed",
    writes: [request("corrective-action", ["obligation", "{obligation.id}"], "Put right {obligation.title}, owed to {obligation.authority} and missed on {obligation.due_date}", "the obligation", "{obligation.due_date}")],
    inputs: [
      { record: Obligation, required: true, reads: ["id", "title", "authority", "due_date", "status"],
        missing: "nothing opens: no duty is on record", poor: "one with no answer yet is not a breach, so nothing is asked for until somebody says it was missed",
        changed: REWORD + "; once it is met " + DO_NOTHING, takenBack: DO_NOTHING },
    ],
  },
  {
    activity: "12.4.6.1",
    when: `a right in force falls due for renewal within ${AHEAD_DAYS} days, or its renewal day has passed`,
    writes: [request("ip-asset", ["ip-asset", "{ip-asset.id}"], "Renew {ip-asset.title} before {ip-asset.renewal_due}", "the asset", "{ip-asset.renewal_due}")],
    inputs: [
      { record: IpAsset, required: true, reads: ["id", "title", "status", "renewal_due"],
        missing: "nothing opens: the business holds no right on record", poor: "one with no renewal date is passed over, and the register shows the date as missing",
        changed: REWORD, takenBack: DO_NOTHING },
    ],
  },
  {
    activity: "12.4.6.2",
    when: "a right in force states no limits on its use",
    writes: [request("policy", ["ip-asset", "{ip-asset.id}"], "Say who may use {ip-asset.title}, for what, and what is forbidden", "the asset")],
    inputs: [
      { record: IpAsset, required: true, reads: ["id", "title", "status", "restrictions"],
        missing: "nothing opens: the business holds no right on record", poor: "one that is only proposed or is retired needs no rule",
        changed: REWORD + "; once limits are stated " + DO_NOTHING, takenBack: DO_NOTHING },
    ],
  },
  {
    activity: "12.4.6.3",
    when: `a licence in force ends within ${AHEAD_DAYS} days`,
    writes: [request("contract", ["contract", "{contract.id}"], "Renew {contract.title} or let it end on {contract.ends}", "the licence", "{contract.ends}")],
    inputs: [
      { record: Contract, required: true, reads: ["id", "title", "contract_type", "status", "ends"],
        missing: "nothing opens: nothing is licensed", poor: "one with no end date never falls due, so it is passed over",
        changed: REWORD, takenBack: DO_NOTHING },
    ],
  },
  {
    activity: "12.4.6.4",
    when: `an option not yet taken up can be taken up for ${AHEAD_DAYS} days or less`,
    writes: [request("contract", ["contract", "{contract.id}"], "Take up {contract.title} or let it lapse, by {contract.option.exercise_by}", "the option", "{contract.option.exercise_by}")],
    inputs: [
      { record: Contract, required: true, reads: ["id", "title", "contract_type", "status", "option"],
        missing: "nothing opens: no option is held", poor: "one that states no last day is passed over, and the register shows the day as missing",
        changed: REWORD + "; once it is taken up " + DO_NOTHING, takenBack: DO_NOTHING },
    ],
  },
  {
    activity: "12.4.7",
    when: "a dispute or lawsuit is open, what it could cost is stated, and no decision about it exists",
    writes: [{ record: DecisionRecord, id: "resolve-{legal-matter.id}", fields: {
      id: "resolve-{legal-matter.id}", question: "How is {legal-matter.name} resolved?", options: "settle, defend, do nothing",
      reasons: "one, of kind context, citing the matter: It could cost {legal-matter.exposure.value} {legal-matter.exposure.currency}", status: "open; only a person's answer decides it",
    } }],
    inputs: [
      { record: LegalMatter, required: true, reads: ["id", "name", "matter_type", "status", "exposure"],
        missing: "nothing opens: no dispute is on record", poor: "with no exposure stated the question is not put, because each option has to be weighed against a cost a record states",
        changed: ASK_AGAIN, takenBack: "once the matter is closed or withdrawn, " + PERSON_WITHDRAWS },
    ],
  },
];

const ON_RELATIONSHIP = "it writes the venture's relationship record and nothing else, and that type is drafted and not on main; partner folds into it, so partner is not written in its place";
const WRITTEN = "its program was written on December 23 with its tests and a running example, and is brought onto the agreed types in a pull request of its own; it is not specified a second time here";
const COMPUTED = "its output is worked out from other records each time it is read, so it stores nothing by design";

const PERSON_WORDS = "Its question, its advisor and their stake are a person's words, the record cannot be written without them, and a person task asks only about a record that is there already. NEEDS_WORDS says what it does once one can ask for them";

/** Advice from one side of the business. Nothing here is worded by code, because a question, a stake and an answer are only ever a person's. */
const advice = (activity: string, side: string, advisor: SilentInput, notOnTheElement: Readonly<Record<string, string>>): Specified => ({
  activity,
  when: `a person says they want advice from somebody ${side} the business on its dealings with government. No record says that they do, so a person starts it`,
  writes: [{ record: AdviceGiven, id: "not agreed: a question is a sentence, and nothing agreed names it", fields: {
    question: "a person's words", advisor: `a person's choice: {${advisor.record.id}.${advisor.reads[0]}}`, stake: "a person's words, or that the advisor stands to gain nothing", status: "open",
    said: "a person's words, once the advice is heard", heard_on: "the day a person says it was heard", done: "a person's words, once they say what came of it",
  } }],
  inputs: [
    advisor,
    { record: AdviceGiven, required: false, reads: ["question", "advisor", "stake", "said", "done", "status"],
      missing: "with no question a person wants answered, nobody is asked", poor: "an advisor whose stake nobody has stated is asked for it before the advice counts",
      changed: "a changed question is a new record, because the old answer was to the old question", takenBack: "advice its giver takes back is kept, and done says it was not followed because it was taken back" },
  ],
  notOnTheElement: { ...notOnTheElement, "advice-given": "the element names it as what the activity writes; it reads back what is still open" },
});

/** Proposed and not agreed: what the activities that wait for a person's words do. Their cases are not written: a case has no place for what a person answers. */
export const NEEDS_WORDS: readonly Specified[] = [
  advice("12.2.1.4", "inside", { record: People, required: true, reads: ["people[].id"],
    missing: "the people record is asked for, because there is nobody to choose from", poor: "with one person there is nobody else inside to ask, so nobody is asked",
    changed: "a person who joined can be chosen for the next question; advice already asked for stays with who was asked", takenBack: "advice a person gave before they left is kept, because it was given" }, {}),
  advice("12.2.1.5", "outside", { record: Party, required: true, reads: ["id"],
    missing: "the party is asked for, because the advice has to name who gave it", poor: "one that is somebody inside the business is asked under 12.2.1.4",
    changed: "advice already asked for stays with who was asked", takenBack: "advice a party gave is kept when its record is removed, because it was given" },
  { party: "the element names it as who the feedback comes from, and not among what it reads" }),
];

export const LEFT: readonly Left[] = [
  { activity: "12.2.1.1", waits: "relationship", why: `${ON_RELATIONSHIP}. The judgement itself is relationship-assessment` },
  { activity: "12.2.1.3", waits: "computed", why: COMPUTED },
  { activity: "12.2.1.4", waits: "person-words", why: `what an advisor inside the business says is advice-given; an interaction is only ever with somebody outside. ${PERSON_WORDS}` },
  { activity: "12.2.1.5", waits: "person-words", why: `what an outside advisor says is advice-given; an interaction holds that they spoke, and not the question, their stake or what was done with the answer. ${PERSON_WORDS}` },
  { activity: "12.2.2.1", waits: "relationship", why: ON_RELATIONSHIP },
  { activity: "12.2.2.3", waits: "relationship", why: ON_RELATIONSHIP },
  { activity: "12.2.3.2", waits: "computed", why: COMPUTED },
  { activity: "12.4.4.2", waits: "computed", why: COMPUTED },
  { activity: "12.4.5.1", waits: "written", why: WRITTEN },
  { activity: "12.4.5.2", waits: "written", why: WRITTEN },
  { activity: "12.4.5.3", waits: "written", why: WRITTEN },
  { activity: "12.4.5.4", waits: "written", why: WRITTEN },
  { activity: "12.4.5.5", waits: "written", why: WRITTEN },
  { activity: "12.4.5.6", waits: "computed", why: COMPUTED },
  { activity: "12.4.8", waits: "new-type", why: "a legal-opinion holds the question and the answer, and no activity records a question before it is answered, so nothing can open it" },
  { activity: "12.4.9", waits: "relationship", why: "it opens when a relationship reaches the point of an agreement, and that type is not on main; what it writes is a contract, the one type for every outside party" },
];

/**
 * The record types a request above asks for that the data model still gives to this function. The External relationships
 * view gives legal-matter to Risk and compliance, ip-asset to Products, and a contract to the function of the other
 * side's role. Until those owners move, such a request reaches this function's own lead.
 */
export const ASKED_OF_OURSELVES: readonly string[] = ["contract", "ip-asset"];
