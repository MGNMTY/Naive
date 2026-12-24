import { E8_7_7 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent } from "../../../../shared/owed.ts";
import { ChangeRequest } from "../../../../../records/types/change-request.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { SoftwareRelease } from "../../../../../records/types/software-release.record.ts";

// APQC PCF 8.0, element 20917, name: "Install/configure/upgrade infrastructure components"
// APQC PCF 8.0, element 20917, definition: "Installing/configuring/upgrading all the components required for operational activities within IT infrastructure. Ensure that all components of an IT infrastructure are functioning properly and updated to latest version/technology."
// Ours, printed from the slots below, name: "Carry out each change to one part of the IT infrastructure"
// Ours, printed from the slots below, definition: "Carry out each change to one part of the IT infrastructure, so that one part of the IT infrastructure is altered on purpose, and what depended on the old way still works. What is altered is stated by the configuration item record. Why it is made is stated by the change request record. Whom and what it touches is stated by the configuration item record. What could go wrong is stated by the change request record. How it is undone is stated by the software release record and the change request record. It is approved only by the delegation record. That it took hold is shown by the configuration item record. It starts when a release is deployed, a device is bought or a connection is added. It reads the configuration item and software release records. The IT agent performs it. It writes the configuration item record."
export const e8_7_7_3: Element = {
  id: "8.7.7.3", level: 4, parent: E8_7_7,
  pcf_id: 20917,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: ConfigurationItem, words: "one part of the IT infrastructure" }, {
    from_to: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    reason: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    touches: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    risk: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    back: proposed([{ record: SoftwareRelease }, { record: ChangeRequest }], TEMPLATE_DRAFT),
    approved_by: proposed({ record: Delegation }, TEMPLATE_DRAFT),
    done: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ConfigurationItem, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConfigurationItem, place: "inside" },
    { record: SoftwareRelease, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
