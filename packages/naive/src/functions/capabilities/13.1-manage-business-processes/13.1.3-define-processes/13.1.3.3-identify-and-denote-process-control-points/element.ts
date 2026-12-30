import { E13_1_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ControlTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, QualityPlan } from "../../../../shared/owed.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { QualityCharacteristic } from "../../../../../records/types/quality-characteristic.record.ts";

// APQC PCF 8.0, element 21452, name: "Identify and denote process control points"
// APQC PCF 8.0, element 21452, definition: "Establishment of a \"checkpoint\" in a process that prevents the process from continuing unless all requirements are satisfied."
// Ours, printed from the slots below, name: "Set the controls on the steps of a process"
// Ours, printed from the slots below, definition: "Set the controls on the steps of a process, so that a mistake or a fraud in the steps of a process is stopped, or seen soon after. The risk it holds down is stated by the quality plan record. What it checks or limits is stated by the process record. It is performed by the process record. When it runs is stated by the process record. That it ran is shown by nothing, because no record yet keeps which checks a run of a process has passed. What follows when it fails is stated by the quality plan record. It starts when a process is adopted, an amendment to the process framework is accepted or a request to revise a process arrives. It reads the process, quality characteristic and quality plan records. It is held to the governance approach and decision rights records. The capabilities agent performs it. It writes the process record."
export const e13_1_3_3: Element = {
  id: "13.1.3.3", level: 4, parent: E13_1_3,
  pcf_id: 21452,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: Process, words: "the steps of a process" }, {
    risk: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    check: proposed({ record: Process }, TEMPLATE_DRAFT),
    by: proposed({ record: Process }, TEMPLATE_DRAFT),
    when: proposed({ record: Process }, TEMPLATE_DRAFT),
    evidence: proposed({ none: "no record yet keeps which checks a run of a process has passed" }, TEMPLATE_DRAFT),
    failed: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Process, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: QualityCharacteristic, place: "inside" },
    { record: QualityPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
