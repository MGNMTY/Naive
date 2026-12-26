import { E8_3_4, E8_3_4_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { NeedTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItContinuityGaps, ItContinuityGapsComputation } from "../../../../shared/owed.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { ContinuityPlan } from "../../../../../records/types/continuity-plan.record.ts";
import { ServiceLevel } from "../../../../../records/types/service-level.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";

// APQC PCF 8.0, element 20733, name: "Identify IT continuity gaps"
// APQC PCF 8.0, element 20733, definition: "Identifying the limitations of the IT organization's ability to remediate disruptions in IT services."
// Ours, printed from the slots below, name: "Find each need of an IT service that no recovery plan covers"
// Ours, printed from the slots below, definition: "Find each need of an IT service that no recovery plan covers, so that the business can tell which needs of an IT service that no recovery plan covers are worth meeting, and when one has been met. Who has it is stated by the service record. What is lacking is stated by it continuity gaps, which activity 8.3.4.2 computes. Whether it is needed or wanted is stated by the configuration item record. How often it is felt, and what it costs, is stated by the configuration item record and the it service level record. How it is met today is stated by the continuity plan record. That it is real is shown by it continuity gaps, which activity 8.3.4.2 computes. What would count as met is stated by the it service level record. It starts when the service record is written. It reads the service, it service level, configuration item and continuity plan records. The IT agent performs it. It computes it continuity gaps."
export const e8_3_4_2: Element = {
  id: "8.3.4.2", level: 4, parent: E8_3_4,
  pcf_id: 20733,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.69), content: proposed("find", TEMPLATE_DRAFT) },
  object: proposed(objectOf(NeedTemplate, { of: Service, words: "an IT service that no recovery plan covers" }, {
    who: proposed({ record: Service }, TEMPLATE_DRAFT),
    lack: proposed({ computed: ItContinuityGapsComputation, from: E8_3_4_2 }, TEMPLATE_DRAFT),
    kind: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    weight: proposed([{ record: ConfigurationItem }, { record: ServiceLevel }], TEMPLATE_DRAFT),
    met_today: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    evidence: proposed({ computed: ItContinuityGapsComputation, from: E8_3_4_2 }, TEMPLATE_DRAFT),
    met_when: proposed({ record: ServiceLevel }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItContinuityGaps, type: "computed", place: "inside", by: ItContinuityGapsComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: ServiceLevel, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: ContinuityPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
