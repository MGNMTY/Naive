import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { IntellectualProperty } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_1_3, E2_1_3_2 } from "../../../handles.ts";
import { JurisdictionControl, LicenseCheckComputation, ProductsAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { IpAsset } from "../../../../../records/types/ip-asset.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";

// APQC PCF 8.0, element 16827, name: "Determine patent and copyright needs"
// APQC PCF 8.0, element 16827, definition: "Determining the business need for patents and copyrights. The patents and copyrights are managed by Manage copyrights and patents [11062]."
// Ours, printed from the slots below, name: "Find the intellectual property in a new product that needs a patent or a copyright"
// Ours, printed from the slots below, definition: "Find the intellectual property in a new product that needs a patent or a copyright, so that the business knows what in a new product that needs a patent or a copyright it may use, what it may keep others from using and whose right it may be infringing. What each right protects is stated by the ip asset record and the product capability record. Who holds it, and how they came to, is stated by the ip asset record. For what, and where, it holds is stated by the ip asset record. Until when it holds is stated by the ip asset record. What uses it is stated by the ip asset record. Whose right may be infringed is asked by license check, which activity 2.1.3.2 computes. It starts when a capability moves to building, a new dependency appears in IT's configuration items or the renewal of an intellectual property asset falls due. It reads the ip asset, product and product capability records. It is held to the decision rights and jurisdiction records. The products agent performs it. It writes the ip asset record."
export const e2_1_3_3: Element = {
  id: "2.1.3.3", level: 4, parent: E2_1_3,
  pcf_id: 16827,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("find", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IntellectualProperty, { of: ProductCapability, words: "a new product that needs a patent or a copyright" }, {
    protects: proposed([{ record: IpAsset }, { record: ProductCapability }], TEMPLATE_DRAFT),
    holder: proposed({ record: IpAsset }, TEMPLATE_DRAFT),
    scope: proposed({ record: IpAsset }, TEMPLATE_DRAFT),
    term: proposed({ record: IpAsset }, TEMPLATE_DRAFT),
    use: proposed({ record: IpAsset }, TEMPLATE_DRAFT),
    conflict: proposed({ computed: LicenseCheckComputation, from: E2_1_3_2 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: IpAsset, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: IpAsset, place: "inside" },
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E2_1_3 },
    { ref: JurisdictionControl, source: E2_1_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
