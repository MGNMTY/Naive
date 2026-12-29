import { BUSINESS } from "../../../../core/element-id.ts";
import { E12_4 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { IntellectualProperty } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { ExternalRelationshipsAgent, IpAssetRenewalDue, LicenseCheckComputation, ProtectTheRightRequest } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Contract } from "../../../../records/types/contract.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { IpAsset } from "../../../../records/types/ip-asset.record.ts";
import { IpUse } from "../../../../records/types/ip-use.record.ts";
import { MarketingBrand } from "../../../../records/types/marketing-brand.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Product } from "../../../../records/types/product.record.ts";

const ProductCreatesProtectableThing = owed("product-creates-protectable-thing", "trigger", "an event with no module yet", "a product creates something protectable");
const BrandCreatesProtectableThing = owed("brand-creates-protectable-thing", "trigger", "an event with no module yet", "a brand creates something protectable");
const IpMisuseRouted = owed("ip-misuse-routed", "trigger", "an event with no module yet", "a misuse of intellectual property is routed to External relationships");

// APQC PCF 8.0, element 11049, name: "Protect intellectual property"
// APQC PCF 8.0, element 11049, definition: "Safeguarding the intellectual property of the organization. This process requires the organization to protect a wide variety of intellectual property created by it. This includes leveraging artificial intelligence (AI) to identify potential infringement of intellectual property and making sure employees are adhering to company policies around use of artificial intelligence (AI). It involves creating and managing non- disclosure agreements (NDAs), following up on current developments in the areas where the organization holds patents, tracking the use of the organization's copyrighted material, creating and upholding licensing terms, and administering policies for safeguarding intellectual property."
// Ours, printed from the slots below, name: "Protect the intellectual property in the business's products and brand"
// Ours, printed from the slots below, definition: "Protect the intellectual property in the business's products and brand, so that the business knows what in the business's products and brand it may use, what it may keep others from using and whose right it may be infringing. What each right protects is stated by the ip asset record, the product record and the marketing brand record. Who holds it, and how they came to, is stated by the ip asset record. For what, and where, it holds is stated by the ip asset record. Until when it holds is stated by the ip asset record. What uses it is stated by the ip asset record and the product record. Whose right may be infringed is asked by license check, which activity 2.1.3.2 computes. It starts when a product creates something protectable, a brand creates something protectable, the renewal of an intellectual property asset falls due or a misuse of intellectual property is routed to External relationships. It reads the ip asset, product, marketing brand, policy and contract records. It is held to the decision rights record. The external relationships agent performs it. It writes the ip use record. It raises a request to protect the right."
export const e12_4_6: Element = {
  id: "12.4.6", level: 3, parent: E12_4,
  pcf_id: 11049,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("protect", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(IntellectualProperty, { of: IpAsset, words: "the business's products and brand" }, {
    protects: proposed([{ record: IpAsset }, { record: Product }, { record: MarketingBrand }], TEMPLATE_DRAFT),
    holder: proposed({ record: IpAsset }, TEMPLATE_DRAFT),
    scope: proposed({ record: IpAsset }, TEMPLATE_DRAFT),
    term: proposed({ record: IpAsset }, TEMPLATE_DRAFT),
    use: proposed([{ record: IpAsset }, { record: Product }], TEMPLATE_DRAFT),
    conflict: proposed({ computed: LicenseCheckComputation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProtectTheRightRequest, type: "stored", place: "inside" },
    { record: IpUse, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: IpAsset, place: "inside" },
    { record: Product, place: "inside" },
    { record: MarketingBrand, place: "inside" },
    { record: Policy, place: "inside" },
    { record: Contract, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ProductCreatesProtectableThing },
    { kind: "event", ref: BrandCreatesProtectableThing },
    { kind: "schedule", ref: IpAssetRenewalDue },
    { kind: "event", ref: IpMisuseRouted },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to protect a wide variety of intellectual property created by it", DEFINITION_CUE, 0.75, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
