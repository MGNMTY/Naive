import { E8_7_7 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent } from "../../../../shared/owed.ts";
import { ChangeRequest } from "../../../../../records/types/change-request.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { SoftwareRelease } from "../../../../../records/types/software-release.record.ts";

// APQC PCF 8.0, element 20915, name: "Manage infrastructure configuration"
// APQC PCF 8.0, element 20915, definition: "Identifying and tracking individual configuration items, documenting functional capabilities and interdependencies of IT infrastructure. Determining the gaps and needs in order to enhance existing infrastructure configuration."
// Ours, printed from the slots below, name: "Keep up the information about how the parts of the IT infrastructure fit together"
// Ours, printed from the slots below, definition: "Keep up the information about how the parts of the IT infrastructure fit together, so that anyone who may see it can rely on what is on record about how the parts of the IT infrastructure fit together. What it says is stated by the configuration item record. Where it comes from is stated by the software release record and the connection record. What it is used for is stated by the change request record. That it is right is shown by nothing, because no check compares the register with what is really running. Who may see and change it is stated by the permission record. How long it is kept is stated by the policy record. It starts when a release is deployed, a device is bought or a connection is added. It reads the configuration item, software release and connection records. The IT agent performs it. It writes the configuration item record."
export const e8_7_7_1: Element = {
  id: "8.7.7.1", level: 4, parent: E8_7_7,
  pcf_id: 20915,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.36), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: ConfigurationItem, words: "how the parts of the IT infrastructure fit together" }, {
    holds: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    source: proposed([{ record: SoftwareRelease }, { record: Connection }], TEMPLATE_DRAFT),
    used_for: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    correct: proposed({ none: "no check compares the register with what is really running" }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ConfigurationItem, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConfigurationItem, place: "inside" },
    { record: SoftwareRelease, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("enhance existing infrastructure configuration", DEFINITION_CUE, 0.92, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
