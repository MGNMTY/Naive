// What each activity of this function that writes no record should write: a proposal, not agreed yet, and no program
// reads it. The register (document-contents.json) counts 28 of them. An activity is in one of two lists:
//
//   SPECIFIED   the record type exists on main today, so what the activity writes can be said now: the type, the
//               fields and where each comes from, and what the activity does about each input that is missing, not good
//               enough, changed or taken back
//   LEFT        why it cannot be said yet
//
// silent-activities-test.ts holds both to the register and the schemas, and runs each specified activity's own program.
// Those runs fail until the program is written. No element changes here: what an activity writes is agreed by a person.
//
// Every specified write is a request to the record's owner or an open decision for a person, because that is what the
// element contracts name. A yes to a request, and the answer to a decision, are always a person's.

import type { RecordHandle } from "../../records/record-type.ts";
import { Contract } from "../../records/types/contract.record.ts";
import { DecisionRecord } from "../../records/types/decision-record.record.ts";
import { Delegation } from "../../records/types/delegation.record.ts";
import { IpAsset } from "../../records/types/ip-asset.record.ts";
import { LegalMatter } from "../../records/types/legal-matter.record.ts";
import { Obligation } from "../../records/types/obligation.record.ts";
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
  /** How its id is made, so a second run finds the first one's record and writes no second. */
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

export type Left = { readonly activity: string; readonly waits: "relationship" | "new-type" | "computed" | "written"; readonly why: string };

/** How many days ahead a date is acted on. An unvalidated prior. */
export const AHEAD_DAYS = 90;

/** What becomes of a request that is still open. One a person has answered is left as it stands: what a rerun does to an approved record is not decided. */
const REWORD = "the open request is reworded from the record as it stands now";
const DO_NOTHING = "the open request is reworded to say do nothing, because only a person may withdraw a request";
const ASK_AGAIN = "the open decision is worded again from the record as it stands now";
const PERSON_WITHDRAWS = "the open decision says its ground is gone, and a person withdraws it";

const request = (wants: string, id: string, about: string, basis: string): SilentWrite =>
  ({ record: Request, id, wants, fields: { wants: `always ${wants}`, about, from: "the activity's own number", basis, status: "always requested" } });

export const SPECIFIED: readonly Specified[] = [
  {
    activity: "12.2.1.2",
    when: "an obligation that is upcoming names an authority, and no decision says who leads the business's dealings with it",
    writes: [{ record: DecisionRecord, id: "who-leads-<obligation id>", fields: {
      question: "code: who leads the dealings with obligation.authority", options: "people.people[].id, everyone who could lead",
      reasons: "a context reason that cites the obligation", status: "always open; a person's answer decides it",
    } }],
    inputs: [
      { record: Obligation, required: true, reads: ["id", "authority", "status"],
        missing: "nothing opens: no authority is known to matter", poor: "one that is not upcoming names nobody to deal with, so it is passed over",
        changed: ASK_AGAIN, takenBack: PERSON_WITHDRAWS },
      { record: People, required: true, reads: ["people[].id", "people[].role"],
        missing: "the people record is asked for, because there is nobody to choose from", poor: "with one person the question is still put, because taking a duty on is that person's act",
        changed: ASK_AGAIN, takenBack: "a person who has left is no longer an option" },
    ],
    notOnTheElement: { obligation: "the element starts when an obligation names an authority, and names the owed relationship as what it reads" },
  },
  {
    activity: "12.2.3.1",
    when: "a trade group or standards body is proposed, and no decision about it exists",
    writes: [{ record: DecisionRecord, id: "join-<partner id>", fields: {
      question: "code: whether to join the group partner.party names", options: "always join and do not join",
      reasons: "partner.purpose for, partner.fee against, each citing the partner record", status: "always open; a person's answer decides it",
    } }],
    inputs: [
      { record: Partner, required: true, reads: ["id", "party", "kind", "status", "purpose", "fee"],
        missing: "nothing opens: no group is proposed", poor: "a group with no purpose is asked about once the purpose is stated, because nobody can judge a membership that is for nothing",
        changed: ASK_AGAIN, takenBack: PERSON_WITHDRAWS },
    ],
    notOnTheElement: { partner: "the element names the owed relationship, whose place partner holds until it folds into it" },
  },
  {
    activity: "12.2.3.3",
    when: "a person has decided to join or keep a membership",
    writes: [
      request("contract", "contract-<decision id>", "code: draw up the membership agreement the decision agreed to", "the decision"),
      request("payment", "payment-<decision id>", "code: pay the fee of the membership the decision agreed to", "the decision and the partner record that states the fee"),
    ],
    inputs: [
      { record: DecisionRecord, required: true, reads: ["id", "status", "answer"],
        missing: "nothing opens: nobody has decided", poor: "one still open, or answered no, asks for nothing",
        changed: REWORD, takenBack: DO_NOTHING },
      { record: Partner, required: true, reads: ["id", "party", "fee"],
        missing: "the record of the group is asked for", poor: "with no fee stated the agreement is asked for and the payment is not, because a sum is never guessed",
        changed: REWORD, takenBack: DO_NOTHING },
    ],
    notOnTheElement: { partner: "the element names the owed relationship, whose place partner holds until it folds into it" },
  },
  {
    activity: "12.4.1",
    when: "a value states behaviours, and no approved policy on ethics is in force",
    writes: [request("policy", "policy-ethics", "code: adopt a policy whose rules are the behaviours values.values[].behaviours states", "the values")],
    inputs: [
      { record: Values, required: true, reads: ["values[].name", "values[].behaviours"],
        missing: "the values are asked for: a code of ethics rests on nothing without them", poor: "a value with no behaviours gives no rule a person could keep or break, so nothing is asked for",
        changed: REWORD, takenBack: DO_NOTHING },
      { record: Policy, required: false, reads: ["topic", "status"],
        missing: "that is the finding, and the policy is asked for", poor: "a draft is not in force, so the request stands",
        changed: "once one is approved nothing more is asked for", takenBack: "a retired one is asked for again" },
    ],
  },
  {
    activity: "12.4.2",
    when: "a grant of authority has run past its last day and is still on the register",
    writes: [request("delegation", "delegation-<grant id>", "code: renew or remove the grant, naming who gave it, who holds it and the day it ran out", "the delegation register")],
    inputs: [
      { record: Delegation, required: true, reads: ["grants[].id", "grants[].from", "grants[].to", "grants[].expires"],
        missing: "the register is asked for: nobody can say who may act for whom", poor: "a grant with no id is named by who holds it, and one with no last day never runs out",
        changed: REWORD, takenBack: DO_NOTHING },
    ],
  },
  {
    activity: "12.4.3",
    when: "an open legal or regulatory risk is to be reduced or avoided",
    writes: [request("control", "control-<risk id>", "code: set up a check that prevents risk.cause", "the risk")],
    inputs: [
      { record: Risk, required: true, reads: ["id", "category", "cause", "treatment", "status"],
        missing: "nothing opens: no area of law is known to be at risk", poor: "one that is closed, accepted or insured asks for no program",
        changed: REWORD, takenBack: DO_NOTHING },
    ],
  },
  {
    activity: "12.4.4.1",
    when: "a duty owed to somebody outside was missed",
    writes: [request("corrective-action", "corrective-action-<obligation id>", "code: put right the duty obligation.title, owed to obligation.authority and missed on its due date", "the obligation")],
    inputs: [
      { record: Obligation, required: true, reads: ["id", "title", "authority", "due_date", "status"],
        missing: "nothing opens: no duty is on record", poor: "one with no answer yet is not a breach, so nothing is asked for until somebody says it was missed",
        changed: "once it is met " + DO_NOTHING, takenBack: DO_NOTHING },
    ],
  },
  {
    activity: "12.4.6.1",
    when: `a right in force falls due for renewal within ${AHEAD_DAYS} days`,
    writes: [request("ip-asset", "ip-asset-<asset id>", "code: renew the right ip-asset.title before ip-asset.renewal_due", "the asset")],
    inputs: [
      { record: IpAsset, required: true, reads: ["id", "title", "status", "renewal_due"],
        missing: "nothing opens: the business holds no right on record", poor: "one with no renewal date is passed over, and the register shows the date as missing",
        changed: REWORD, takenBack: DO_NOTHING },
    ],
  },
  {
    activity: "12.4.6.2",
    when: "a right in force states no limits on its use",
    writes: [request("policy", "policy-use-of-<asset id>", "code: say who may use the right ip-asset.title, for what, and what is forbidden", "the asset")],
    inputs: [
      { record: IpAsset, required: true, reads: ["id", "title", "status", "restrictions"],
        missing: "nothing opens: the business holds no right on record", poor: "one that is only proposed or is retired needs no rule",
        changed: "once limits are stated " + DO_NOTHING, takenBack: DO_NOTHING },
    ],
  },
  {
    activity: "12.4.6.3",
    when: `a licence in force ends within ${AHEAD_DAYS} days`,
    writes: [request("contract", "contract-after-<contract id>", "code: renew the licence contract.title or let it end on contract.ends", "the licence")],
    inputs: [
      { record: Contract, required: true, reads: ["id", "title", "contract_type", "status", "ends"],
        missing: "nothing opens: nothing is licensed", poor: "one with no end date never falls due, so it is passed over",
        changed: REWORD, takenBack: DO_NOTHING },
    ],
    notOnTheElement: { contract: "the element reads the right and the policy, and neither says that a licence exists or when it ends" },
  },
  {
    activity: "12.4.6.4",
    when: `an option not yet taken up can be taken up for ${AHEAD_DAYS} days or less`,
    writes: [request("contract", "contract-from-<contract id>", "code: take the option up or let it lapse, by contract.option.exercise_by", "the option")],
    inputs: [
      { record: Contract, required: true, reads: ["id", "title", "contract_type", "status", "option"],
        missing: "nothing opens: no option is held", poor: "one that states no last day is passed over, and the register shows the day as missing",
        changed: "once it is taken up " + DO_NOTHING, takenBack: DO_NOTHING },
    ],
    notOnTheElement: { contract: "the element reads the right and the policy, and neither says that an option exists or when it lapses" },
  },
  {
    activity: "12.4.7",
    when: "a dispute or lawsuit is open, what it could cost is stated, and no decision about it exists",
    writes: [{ record: DecisionRecord, id: "resolve-<matter id>", fields: {
      question: "code: how to resolve the matter legal-matter.name", options: "always settle, defend and do nothing",
      reasons: "a context reason that cites the matter and legal-matter.exposure", status: "always open; a person's answer decides it",
    } }],
    inputs: [
      { record: LegalMatter, required: true, reads: ["id", "name", "matter_type", "status", "exposure"],
        missing: "nothing opens: no dispute is on record", poor: "with no exposure stated the question is not put, because each option has to be weighed against a cost a record states",
        changed: ASK_AGAIN, takenBack: "once the matter is closed or withdrawn, " + PERSON_WITHDRAWS },
    ],
  },
];

const ON_RELATIONSHIP = "it writes the venture's relationship record and nothing else, and that type is drafted and not on main; partner folds into it, so partner is not written in its place";
const WRITTEN = "its program was written on December 23 with its tests and a running example, and waits on the types it writes and on Torian's word on the example; it is not specified a second time here";
const COMPUTED = "its output is worked out from other records each time it is read, so it stores nothing by design";

export const LEFT: readonly Left[] = [
  { activity: "12.2.1.1", waits: "relationship", why: `${ON_RELATIONSHIP}. The judgement itself is the drafted relationship-assessment` },
  { activity: "12.2.1.3", waits: "computed", why: COMPUTED },
  { activity: "12.2.1.4", waits: "new-type", why: "what an advisor inside the business says is the drafted advice-given; an interaction is only ever with somebody outside" },
  { activity: "12.2.1.5", waits: "new-type", why: "what an outside advisor says is the drafted advice-given; an interaction holds that they spoke, and not the question, their stake or what was done with the answer" },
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
  { activity: "12.4.8", waits: "new-type", why: "no record on main holds a legal question somebody asked, so nothing can open it; the answer is the drafted legal-opinion" },
  { activity: "12.4.9", waits: "new-type", why: "it writes the drafted stakeholder-agreement, and whether that is a type of its own or today's contract is a choice for a person" },
];

/**
 * The record types a request above asks for that the data model still gives to this function. The External relationships
 * view gives legal-matter to Risk and compliance, ip-asset to Products, and a contract to the function of the other
 * side's role. Until those owners move, such a request reaches this function's own lead.
 */
export const ASKED_OF_OURSELVES: readonly string[] = ["contract", "ip-asset"];
