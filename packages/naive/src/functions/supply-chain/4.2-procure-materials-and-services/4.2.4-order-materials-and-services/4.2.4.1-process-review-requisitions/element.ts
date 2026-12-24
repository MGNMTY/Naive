import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { SourcingPolicyAndItsControlsControl, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_2_4 } from "../../../handles.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { InventoryItem } from "../../../../../records/types/inventory-item.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";
import { Requisition } from "../../../../../records/types/requisition.record.ts";

// APQC PCF 8.0, element 10292, name: "Process/Review requisitions"
// APQC PCF 8.0, element 10292, definition: "Handling operations related to processing/reviewing the requisitions. Establish and maintain procedures for the initiation, authorization, and processing of purchase requirements to procure products/services."
// Ours, printed from the slots below, name: "Review each request for something to be bought"
// Ours, printed from the slots below, definition: "Review each request for something to be bought, so that whoever asks for something to be bought gets a fair answer in time. Who asks is stated by the requisition record. What is asked is stated by the requisition record. What entitles them to it is stated by the policy record and the procurement plan record. Who may answer it is stated by the decision rights record. By when it is answered is stated by the requisition record. The answer, and why, is stated by the requisition record. It starts when a requisition is raised, a supplier confirms a date, a supplier misses a date, a receipt arrives or an invoice arrives. It reads the procurement plan and inventory item records. It is held to the sourcing policy and its controls record. The supply chain agent performs it. It writes the requisition record."
export const e4_2_4_1: Element = {
  id: "4.2.4.1", level: 4, parent: E4_2_4,
  pcf_id: 10292,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.44), content: proposed("review", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: Requisition, words: "something to be bought" }, {
    asker: proposed({ record: Requisition }, TEMPLATE_DRAFT),
    asked: proposed({ record: Requisition }, TEMPLATE_DRAFT),
    entitled: proposed([{ record: Policy }, { record: ProcurementPlan }], TEMPLATE_DRAFT),
    answered_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    due: proposed({ record: Requisition }, TEMPLATE_DRAFT),
    answer: proposed({ record: Requisition }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Requisition, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: InventoryItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: SourcingPolicyAndItsControlsControl, source: E4_2_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
