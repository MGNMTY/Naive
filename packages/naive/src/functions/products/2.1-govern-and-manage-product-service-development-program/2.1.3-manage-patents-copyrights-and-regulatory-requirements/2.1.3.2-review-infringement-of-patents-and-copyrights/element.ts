import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_1_3, E2_1_3_2 } from "../../../handles.ts";
import { LegalMatterRequest, LicenseCheck, LicenseCheckComputation, ProductsAgent } from "../../../../shared/owed.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { IpAsset } from "../../../../../records/types/ip-asset.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { SpdxLicenses } from "../../../../../records/types/spdx-licenses.record.ts";

// APQC PCF 8.0, element 16826, name: "Review infringement of patents and copyrights"
// APQC PCF 8.0, element 16826, definition: "Reviewing activities in regards to patentability and infringement. The usage of Open Source in commercial product development will be reviewed in regard to licensing, community development, etc."
// Ours, printed from the slots below, name: "Carry out the assessment of a product's right to use other people's work"
// Ours, printed from the slots below, definition: "Carry out the assessment of a product's right to use other people's work, so that whether a product's right to use other people's work is good enough is known from evidence, and something is done about it. What is looked at is stated by the product record and the configuration item record. It is held against the spdx licenses record. The evidence is stated by the configuration item record and the ip asset record. What was found is stated by license check, which activity 2.1.3.2 computes. Who judges is stated by the decision rights record. What is done about it is stated by a legal matter request that activity 2.1.3.2 raises. It starts when the ip asset record is written. It reads the configuration item, product and ip asset records. It is held to the spdx licenses record. The products agent performs it. It raises a legal matter request. It computes license check."
export const e2_1_3_2: Element = {
  id: "2.1.3.2", level: 4, parent: E2_1_3,
  pcf_id: 16826,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ConfigurationItem, words: "a product's right to use other people's work" }, {
    of: proposed([{ record: Product }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    against: proposed({ record: SpdxLicenses }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: ConfigurationItem }, { record: IpAsset }], TEMPLATE_DRAFT),
    found: proposed({ computed: LicenseCheckComputation, from: E2_1_3_2 }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ request: LegalMatterRequest, raised_by: E2_1_3_2 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: LicenseCheck, type: "computed", place: "inside", by: LicenseCheckComputation },
    { record: LegalMatterRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConfigurationItem, place: "inside" },
    { record: Product, place: "inside" },
    { record: IpAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: SpdxLicenses, source: E2_1_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
