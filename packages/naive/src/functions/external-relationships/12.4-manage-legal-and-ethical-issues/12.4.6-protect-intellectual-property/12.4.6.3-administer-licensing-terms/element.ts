import { E12_4_6 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AgreementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ExternalRelationshipsAgent, ProtectTheRightRequest } from "../../../../shared/owed.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { IpAsset } from "../../../../../records/types/ip-asset.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 11064, name: "Administer licensing terms"
// APQC PCF 8.0, element 11064, definition: "Administering and overseeing the terms and policies associated with licensing the organization's intellectual property. Create and manage the policies and terms governing the possible granting of a license to any external agent. Demarcate a clear framework that governs the licensing of any patents or copyrights held by the organization."
// Ours, printed from the slots below, name: "Manage the agreement on a licence to use the business's inventions, written works or names"
// Ours, printed from the slots below, definition: "Manage the agreement on a licence to use the business's inventions, written works or names, so that each side knows what it promised about a licence to use the business's inventions, written works or names, and can hold the other to it. Who is bound is stated by the contract record. What each side must do is stated by the contract record. It binds the business only once signed by the decision rights record. When it starts and ends is stated by the contract record. Whether it is kept is seen from the obligation record. What follows when it is not kept is stated by the contract record. It starts when a product creates something protectable, a brand creates something protectable, the renewal of an intellectual property asset falls due or a misuse of intellectual property is routed to External relationships. It reads the contract, ip asset and policy records. It is held to the decision rights record. The external relationships agent performs it. It raises a request to protect the right."
export const e12_4_6_3: Element = {
  id: "12.4.6.3", level: 4, parent: E12_4_6,
  pcf_id: 11064,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AgreementTemplate, { of: Contract, words: "a licence to use the business's inventions, written works or names" }, {
    parties: proposed({ record: Contract }, TEMPLATE_DRAFT),
    promises: proposed({ record: Contract }, TEMPLATE_DRAFT),
    signed: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    term: proposed({ record: Contract }, TEMPLATE_DRAFT),
    kept: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    broken: proposed({ record: Contract }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProtectTheRightRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Contract, place: "inside" },
    { record: IpAsset, place: "inside" },
    { record: Policy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E12_4_6 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
