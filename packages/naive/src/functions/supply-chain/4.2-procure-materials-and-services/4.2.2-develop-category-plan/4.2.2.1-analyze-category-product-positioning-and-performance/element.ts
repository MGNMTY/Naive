import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { SpendProfile, SpendProfileComputation, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_2_1_5, E4_2_2 } from "../../../handles.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";
import { PurchaseOrder } from "../../../../../records/types/purchase-order.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 11470, name: "Analyze category/product positioning and performance"
// APQC PCF 8.0, element 11470, definition: "Analyzing the position and performance of sourcing categories or products based on spend, supplier dynamics, market conditions, and value contribution to inform category planning decisions."
// Ours, printed from the slots below, name: "Make the assessment of each group of similar purchases and its suppliers"
// Ours, printed from the slots below, definition: "Make the assessment of each group of similar purchases and its suppliers, so that whether each group of similar purchases and its suppliers is good enough is known from evidence, and something is done about it. What is looked at is stated by the procurement plan record and the supplier record. It is held against the budget record. The evidence is stated by spend profile, which activity 4.2.1.5 computes and the purchase order record. What was found is stated by the procurement plan record. Who judges is stated by the procurement plan record. What is done about it is stated by the procurement plan record. It starts when a category's spend crosses the line set in the procurement plan or a category's review falls due. It reads the spend profile, purchase order and supplier records. It is held to the function switch record. The supply chain agent performs it. It writes the procurement plan record."
export const e4_2_2_1: Element = {
  id: "4.2.2.1", level: 4, parent: E4_2_2,
  pcf_id: 11470,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: SpendProfile, words: "each group of similar purchases and its suppliers" }, {
    of: proposed([{ record: ProcurementPlan }, { record: Supplier }], TEMPLATE_DRAFT),
    against: proposed({ record: Budget }, TEMPLATE_DRAFT),
    evidence: proposed([{ computed: SpendProfileComputation, from: E4_2_1_5 }, { record: PurchaseOrder }], TEMPLATE_DRAFT),
    found: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    by: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    next: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SpendProfile, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to inform category planning decisions", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
