import { E9_6_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ExpensePolicyControl, Founder } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { ExpenseClaim } from "../../../../../records/types/expense-claim.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 10882, name: "Approve reimbursements and advances"
// APQC PCF 8.0, element 10882, definition: "Permitting expense reimbursement requests from employees."
// Ours, printed from the slots below, name: "Make the decision about paying a claim or an advance that someone on staff asks for"
// Ours, printed from the slots below, definition: "Make the decision about paying a claim or an advance that someone on staff asks for, so that the choice about paying a claim or an advance that someone on staff asks for is made once, by the one who may make it, for reasons that can be read later. The question is stated by the expense claim record. What could be chosen is stated by the expense claim record. The options are judged by the policy record. What is known about each option is stated by the expense claim record. Who may decide is stated by the decision rights record and the delegation record. What follows from it is stated by the expense claim record. It starts when a person submits an expense claim. It reads the expense claim and people records. It is held to the expense policy and delegation records. The founder performs it. It writes the expense claim record."
export const e9_6_2_3: Element = {
  id: "9.6.2.3", level: 4, parent: E9_6_2,
  pcf_id: 10882,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: ExpenseClaim, words: "paying a claim or an advance that someone on staff asks for" }, {
    question: proposed({ record: ExpenseClaim }, TEMPLATE_DRAFT),
    options: proposed({ record: ExpenseClaim }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Policy }, TEMPLATE_DRAFT),
    evidence: proposed({ record: ExpenseClaim }, TEMPLATE_DRAFT),
    decider: proposed([{ record: DecisionRights }, { record: Delegation }], TEMPLATE_DRAFT),
    consequences: proposed({ record: ExpenseClaim }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ExpenseClaim, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ExpenseClaim, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: ExpensePolicyControl, source: E9_6_2 },
    { ref: Delegation, source: E9_6_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
