import { E8_7_6_4, E8_7_7 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { SystemTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, OperationsHealthComputation } from "../../../../shared/owed.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { ContinuityPlan } from "../../../../../records/types/continuity-plan.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";

// APQC PCF 8.0, element 20920, name: "Provide IT infrastructure service and capabilities"
// APQC PCF 8.0, element 20920, definition: "Providing all the infrastructure services and capabilities required for operational activities within the IT function supporting overall business objectives."
// Ours, printed from the slots below, name: "Provide the system for running the business's applications and storing its data"
// Ours, printed from the slots below, definition: "Provide the system for running the business's applications and storing its data, so that those who rely on running the business's applications and storing its data can count on it to work, and know what happens when it does not. What it does for its users is stated by the service record. What it is made of is stated by the configuration item record. What it is connected to is stated by the connection record and the configuration item record. Who uses it is stated by the service record. How well it is working is seen from operations health, which activity 8.7.6.4 computes. What happens when it fails is stated by the configuration item record and the continuity plan record. Who answers for it is stated by the configuration item record. It starts when a release is deployed, a device is bought or a connection is added. It reads the configuration item record. The IT agent performs it. It writes the configuration item record."
export const e8_7_7_6: Element = {
  id: "8.7.7.6", level: 4, parent: E8_7_7,
  pcf_id: 20920,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("provide", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(SystemTemplate, { of: ConfigurationItem, words: "running the business's applications and storing its data" }, {
    does: proposed({ record: Service }, TEMPLATE_DRAFT),
    parts: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    connects: proposed([{ record: Connection }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    users: proposed({ record: Service }, TEMPLATE_DRAFT),
    state: proposed({ computed: OperationsHealthComputation, from: E8_7_6_4 }, TEMPLATE_DRAFT),
    failure: proposed([{ record: ConfigurationItem }, { record: ContinuityPlan }], TEMPLATE_DRAFT),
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
