import { E8_7_7, E8_7_7_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AgreementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, LicenseUsage, LicenseUsageComputation } from "../../../../shared/owed.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";

// APQC PCF 8.0, element 20919, name: "Administer IT licenses/user agreements"
// APQC PCF 8.0, element 20919, definition: "Administering and overseeing the terms and policies associated with licensing the IT intellectual property. Create and manage the policies and terms governing the possible granting of a license to any external agent. Demarcate a clear framework that governs the licensing of any patents or copyrights held by the organization."
// Ours, printed from the slots below, name: "Keep up the agreement on using software and services the business has a licence for"
// Ours, printed from the slots below, definition: "Keep up the agreement on using software and services the business has a licence for, so that each side knows what it promised about using software and services the business has a licence for, and can hold the other to it. Who is bound is stated by the contract record. What each side must do is stated by the configuration item record, the contract record and the obligation record. It binds the business only once signed by the decision rights record. When it starts and ends is stated by the contract record and the spend register record. Whether it is kept is seen from license usage, which activity 8.7.7.5 computes. What follows when it is not kept is stated by the obligation record. It starts when a release is deployed, a device is bought or a connection is added. It reads the configuration item, spend register and obligation records. The IT agent performs it. It writes the configuration item record. It computes license usage."
export const e8_7_7_5: Element = {
  id: "8.7.7.5", level: 4, parent: E8_7_7,
  pcf_id: 20919,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AgreementTemplate, { of: Contract, words: "using software and services the business has a licence for" }, {
    parties: proposed({ record: Contract }, TEMPLATE_DRAFT),
    promises: proposed([{ record: ConfigurationItem }, { record: Contract }, { record: Obligation }], TEMPLATE_DRAFT),
    signed: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    term: proposed([{ record: Contract }, { record: SpendRegister }], TEMPLATE_DRAFT),
    kept: proposed({ computed: LicenseUsageComputation, from: E8_7_7_5 }, TEMPLATE_DRAFT),
    broken: proposed({ record: Obligation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ConfigurationItem, type: "stored", place: "inside" },
    { record: LicenseUsage, type: "computed", place: "inside", by: LicenseUsageComputation },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConfigurationItem, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
