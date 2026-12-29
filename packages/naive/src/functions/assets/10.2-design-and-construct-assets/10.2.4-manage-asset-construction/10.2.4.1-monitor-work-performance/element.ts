import { E10_2_4, E10_2_4_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetsAgent, ConstructionProgress, ConstructionProgressComputation } from "../../../../shared/owed.ts";
import { ConstructionPlan } from "../../../../../records/types/construction-plan.record.ts";
import { Permit } from "../../../../../records/types/permit.record.ts";
import { WorkOrder } from "../../../../../records/types/work-order.record.ts";

// APQC PCF 8.0, element 19225, name: "Monitor work performance"
// APQC PCF 8.0, element 19225, definition: "Monitoring construction to ensure that all regulatory laws are being adhered to, that all work is being performed in a timely manner, and that quality assurance is met at all steps of the construction process."
// Ours, printed from the slots below, name: "Monitor the performance of the work on a build"
// Ours, printed from the slots below, definition: "Monitor the performance of the work on a build, so that where the work on a build falls short is seen while there is still time to act. What was expected is stated by the construction plan record. What happened is stated by the work order record and the permit record. How far apart the two are is construction progress, which activity 10.2.4.1 computes. Why they differ is stated by nothing, because a work order lists what was built wrong, and not why the work fell behind. What is done about it is stated by the construction plan record. It starts when a construction milestone is reached, an inspection falls due or a work order finishes. It reads the construction plan, work order and permit records. It is held to the permit record. The assets agent performs it. It writes the permit record. It computes construction progress."
export const e10_2_4_1: Element = {
  id: "10.2.4.1", level: 4, parent: E10_2_4,
  pcf_id: 19225,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: WorkOrder, words: "the work on a build" }, {
    expected: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    happened: proposed([{ record: WorkOrder }, { record: Permit }], TEMPLATE_DRAFT),
    gap: proposed({ computed: ConstructionProgressComputation, from: E10_2_4_1 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "a work order lists what was built wrong, and not why the work fell behind" }, TEMPLATE_DRAFT),
    answer: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Permit, type: "stored", place: "inside" },
    { record: ConstructionProgress, type: "computed", place: "inside", by: ConstructionProgressComputation },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConstructionPlan, place: "inside" },
    { record: WorkOrder, place: "inside" },
    { record: Permit, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Permit, source: E10_2_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
