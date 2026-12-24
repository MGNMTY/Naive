import { E8_7_6_4, E8_7_7 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, OperationsHealthComputation } from "../../../../shared/owed.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { MaintenancePlan } from "../../../../../records/types/maintenance-plan.record.ts";

// APQC PCF 8.0, element 20916, name: "Perform infrastructure component maintenance"
// APQC PCF 8.0, element 20916, definition: "Evaluating and maintaining all aspects of infrastructure component maintenance. Ensure that all components of an IT infrastructure are functioning properly as per the expectation. Maintenance includes all preventative, routine, and corrective measures."
// Ours, printed from the slots below, name: "Run the process for keeping each part of the IT infrastructure in working order"
// Ours, printed from the slots below, definition: "Run the process for keeping each part of the IT infrastructure in working order, so that keeping each part of the IT infrastructure in working order comes out the same way each time, whoever does the work. What starts it is stated by the maintenance plan record. What it takes in is stated by the configuration item record. The steps are stated by nothing, because no record lists the steps of looking after a part. The rules it is held to are stated by the maintenance plan record. What comes out is stated by the configuration item record. Whether it goes right is seen from operations health, which activity 8.7.6.4 computes. Who answers for it is stated by the configuration item record. It starts when a release is deployed, a device is bought or a connection is added. It reads the configuration item record. The IT agent performs it. It writes the configuration item record."
export const e8_7_7_2: Element = {
  id: "8.7.7.2", level: 4, parent: E8_7_7,
  pcf_id: 20916,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: ConfigurationItem, words: "keeping each part of the IT infrastructure in working order" }, {
    start: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    uses: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    steps: proposed({ none: "no record lists the steps of looking after a part" }, TEMPLATE_DRAFT),
    rules: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    result: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    watched: proposed({ computed: OperationsHealthComputation, from: E8_7_6_4 }, TEMPLATE_DRAFT),
    owner: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ConfigurationItem, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ConfigurationItem, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
