import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, SourcingPolicyAndItsControlsControl } from "../../../../shared/owed.ts";
import { E4_2_4 } from "../../../handles.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { PurchaseOrder } from "../../../../../records/types/purchase-order.record.ts";
import { Requisition } from "../../../../../records/types/requisition.record.ts";

// APQC PCF 8.0, element 10293, name: "Approve requisitions"
// APQC PCF 8.0, element 10293, definition: "Approving requisitions for materials and services. Examine distributor-specific requests, and validate them individually."
// Ours, printed from the slots below, name: "Make the decision about whether to spend money on something a person asked for"
// Ours, printed from the slots below, definition: "Make the decision about whether to spend money on something a person asked for, so that the choice about whether to spend money on something a person asked for is made once, by the one who may make it, for reasons that can be read later. The question is stated by the requisition record. What could be chosen is stated by nothing, because the only choices are to approve the request or turn it down. The options are judged by the budget record and the policy record. What is known about each option is stated by the requisition record. Who may decide is stated by the decision rights record. What follows from it is stated by the purchase order record. It starts when a requisition is raised, a supplier confirms a date, a supplier misses a date, a receipt arrives or an invoice arrives. It reads the requisition and budget records. It is held to the sourcing policy and its controls and decision rights records. The founder performs it. It writes the requisition record."
export const e4_2_4_2: Element = {
  id: "4.2.4.2", level: 4, parent: E4_2_4,
  pcf_id: 10293,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Requisition, words: "whether to spend money on something a person asked for" }, {
    question: proposed({ record: Requisition }, TEMPLATE_DRAFT),
    options: proposed({ none: "the only choices are to approve the request or turn it down" }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Budget }, { record: Policy }], TEMPLATE_DRAFT),
    evidence: proposed({ record: Requisition }, TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Requisition, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Requisition, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: SourcingPolicyAndItsControlsControl, source: E4_2_4 },
    { ref: DecisionRights, source: E4_2_4 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
