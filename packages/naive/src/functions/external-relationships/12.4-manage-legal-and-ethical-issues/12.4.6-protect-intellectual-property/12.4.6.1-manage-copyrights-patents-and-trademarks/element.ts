import { E12_4_6 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { IntellectualProperty } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ExternalRelationshipsAgent, LicenseCheckComputation, ProtectTheRightRequest } from "../../../../shared/owed.ts";
import { IpAsset } from "../../../../../records/types/ip-asset.record.ts";
import { IpUse } from "../../../../../records/types/ip-use.record.ts";
import { MarketingBrand } from "../../../../../records/types/marketing-brand.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";

// APQC PCF 8.0, element 11062, name: "Manage copyrights, patents, and trademarks"
// APQC PCF 8.0, element 11062, definition: "Managing the patents and copyrights already held or sought by the organization. Administer and oversee applying for, securing, and maintaining intellectual property rights in the form of patents and copyrights. Submit applications for such rights. Handle associated legal issues. Draft and communicate proper attributions. Collect royalties. Monitor any misuse of the intellectual property rights."
// Ours, printed from the slots below, name: "Register and renew the intellectual property in the business's inventions, written works and names"
// Ours, printed from the slots below, definition: "Register and renew the intellectual property in the business's inventions, written works and names, so that the business knows what in the business's inventions, written works and names it may use, what it may keep others from using and whose right it may be infringing. What each right protects is stated by the ip asset record. Who holds it, and how they came to, is stated by the ip asset record. For what, and where, it holds is stated by the ip asset record. Until when it holds is stated by the ip asset record. What uses it is stated by the product record and the marketing brand record. Whose right may be infringed is asked by license check, which activity 2.1.3.2 computes. It starts when a product creates something protectable, a brand creates something protectable, the renewal of an intellectual property asset falls due or a misuse of intellectual property is routed to External relationships. It reads the ip asset, product and marketing brand records. It is held to the decision rights record. The external relationships agent performs it. It writes the ip use record. It raises a request to protect the right."
export const e12_4_6_1: Element = {
  id: "12.4.6.1", level: 4, parent: E12_4_6,
  pcf_id: 11062,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("register and renew", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IntellectualProperty, { of: IpAsset, words: "the business's inventions, written works and names" }, {
    protects: proposed({ record: IpAsset }, TEMPLATE_DRAFT),
    holder: proposed({ record: IpAsset }, TEMPLATE_DRAFT),
    scope: proposed({ record: IpAsset }, TEMPLATE_DRAFT),
    term: proposed({ record: IpAsset }, TEMPLATE_DRAFT),
    use: proposed([{ record: Product }, { record: MarketingBrand }], TEMPLATE_DRAFT),
    conflict: proposed({ computed: LicenseCheckComputation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProtectTheRightRequest, type: "stored", place: "inside" },
    { record: IpUse, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: IpAsset, place: "inside" },
    { record: Product, place: "inside" },
    { record: MarketingBrand, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
