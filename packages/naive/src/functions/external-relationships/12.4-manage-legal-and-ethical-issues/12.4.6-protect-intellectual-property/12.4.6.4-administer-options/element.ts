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

// APQC PCF 8.0, element 11065, name: "Administer options"
// APQC PCF 8.0, element 11065, definition: "Managing options regarding licensing agreements. Follow favorable terms and conditions."
// Ours, printed from the slots below, name: "Manage the agreement on an option to license the business's inventions, written works or names later"
// Ours, printed from the slots below, definition: "Manage the agreement on an option to license the business's inventions, written works or names later, so that each side knows what it promised about an option to license the business's inventions, written works or names later, and can hold the other to it. Who is bound is stated by the contract record. What each side must do is stated by the contract record. It binds the business only once signed by the decision rights record. When it starts and ends is stated by the contract record. Whether it is kept is seen from the obligation record. What follows when it is not kept is stated by the contract record. It starts when a product creates something protectable, a brand creates something protectable, the renewal of an intellectual property asset falls due or a misuse of intellectual property is routed to External relationships. It reads the contract, ip asset and policy records. It is held to the decision rights record. The external relationships agent performs it. It raises a request to protect the right."
export const e12_4_6_4: Element = {
  id: "12.4.6.4", level: 4, parent: E12_4_6,
  pcf_id: 11065,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AgreementTemplate, { of: Contract, words: "an option to license the business's inventions, written works or names later" }, {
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
