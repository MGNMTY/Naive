import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { LastMileQuality, LastMileQualityComputation, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_4_5, E4_4_5_4 } from "../../../handles.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Shipment } from "../../../../../records/types/shipment.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 21629, name: "Ensure quality of last mile delivery"
// APQC PCF 8.0, element 21629, definition: "Guaranteeing the quality of service provided to customers. Identify the successful and unsuccessful orders along with the service failures. Collect customer feedback. Process the feedback to ensure the quality of service in the future."
// Ours, printed from the slots below, name: "Watch and improve the performance of each door delivery"
// Ours, printed from the slots below, definition: "Watch and improve the performance of each door delivery, so that where each door delivery falls short is seen while there is still time to act. What was expected is stated by the shipment record and the policy record. What happened is stated by the shipment record. How far apart the two are is last mile quality, which activity 4.4.5.4 computes. Why they differ is stated by the support case record. What is done about it is stated by nothing, because the design works out the figure and records no change made because of it. It starts when the shipment record is written. It reads the shipment and support case records. It is held to the function switch record. The supply chain agent performs it. It computes last mile quality."
export const e4_4_5_4: Element = {
  id: "4.4.5.4", level: 4, parent: E4_4_5,
  pcf_id: 21629,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.58), content: proposed("watch and improve", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: Shipment, words: "each door delivery" }, {
    expected: proposed([{ record: Shipment }, { record: Policy }], TEMPLATE_DRAFT),
    happened: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    gap: proposed({ computed: LastMileQualityComputation, from: E4_4_5_4 }, TEMPLATE_DRAFT),
    causes: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    answer: proposed({ none: "the design works out the figure and records no change made because of it" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: LastMileQuality, type: "computed", place: "inside", by: LastMileQualityComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Shipment, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure the quality of service in the future", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
