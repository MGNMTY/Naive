import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { DispatchAttainment, DispatchAttainmentComputation, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_1_5, E4_1_5_8 } from "../../../handles.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";
import { Shipment } from "../../../../../records/types/shipment.record.ts";

// APQC PCF 8.0, element 10259, name: "Manage dispatch plan attainment"
// APQC PCF 8.0, element 10259, definition: "Accomplishing the dispatch plan. Strictly follow the schedule, and adjust for deviations. Coordinate with the concerned authorities at various destinations."
// Ours, printed from the slots below, name: "Manage the performance of sending products on the planned dates"
// Ours, printed from the slots below, definition: "Manage the performance of sending products on the planned dates, so that where sending products on the planned dates falls short is seen while there is still time to act. What was expected is stated by the procurement plan record. What happened is stated by the shipment record. How far apart the two are is dispatch attainment, which activity 4.1.5.8 computes. Why they differ is stated by the shipment record. What is done about it is stated by the procurement plan record. It starts when the procurement plan record is written. It reads the procurement plan and shipment records. It is held to the function switch record. The supply chain agent performs it. It computes dispatch attainment."
export const e4_1_5_8: Element = {
  id: "4.1.5.8", level: 4, parent: E4_1_5,
  pcf_id: 10259,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: Shipment, words: "sending products on the planned dates" }, {
    expected: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    happened: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    gap: proposed({ computed: DispatchAttainmentComputation, from: E4_1_5_8 }, TEMPLATE_DRAFT),
    causes: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    answer: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DispatchAttainment, type: "computed", place: "inside", by: DispatchAttainmentComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: Shipment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
