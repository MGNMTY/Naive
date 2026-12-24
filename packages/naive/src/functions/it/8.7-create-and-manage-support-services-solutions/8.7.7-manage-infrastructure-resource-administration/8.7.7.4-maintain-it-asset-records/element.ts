import { E8_7_7 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { ChangeRequest } from "../../../../../records/types/change-request.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";

// APQC PCF 8.0, element 20918, name: "Maintain IT asset records"
// APQC PCF 8.0, element 20918, definition: "Maintaining the complete list of IT items or resources available with the organization with the details on date of purchase, licenses, deployment and SLAs."
// Ours, printed from the slots below, name: "Keep up the information about the IT equipment and software the business owns"
// Ours, printed from the slots below, definition: "Keep up the information about the IT equipment and software the business owns, so that anyone who may see it can rely on what is on record about the IT equipment and software the business owns. What it says is stated by the configuration item record and the fixed asset record. Where it comes from is stated by the fixed asset record and the spend register record. What it is used for is stated by the budget record and the change request record. That it is right is shown by nothing, because no check compares the register with the equipment itself. Who may see and change it is stated by the permission record. How long it is kept is stated by the policy record. It starts when a release is deployed, a device is bought or a connection is added. It reads the configuration item and fixed asset records. The IT agent performs it. It writes the configuration item record."
export const e8_7_7_4: Element = {
  id: "8.7.7.4", level: 4, parent: E8_7_7,
  pcf_id: 20918,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: FixedAsset, words: "the IT equipment and software the business owns" }, {
    holds: proposed([{ record: ConfigurationItem }, { record: FixedAsset }], TEMPLATE_DRAFT),
    source: proposed([{ record: FixedAsset }, { record: SpendRegister }], TEMPLATE_DRAFT),
    used_for: proposed([{ record: Budget }, { record: ChangeRequest }], TEMPLATE_DRAFT),
    correct: proposed({ none: "no check compares the register with the equipment itself" }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ConfigurationItem, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConfigurationItem, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
