import { BUSINESS } from "../../../../core/element-id.ts";
import { readersOfWhatItWrites, readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { IntellectualProperty, ObligationTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E2, E2_1, E2_1_3_2 } from "../../handles.ts";
import { CapabilityMovedToBuilding, IpAssetRenewalDue, JurisdictionControl, LegalMatterRequest, LicenseCheck, LicenseCheckComputation, ProductsAgent, RegisterObligationsRequest, ReviewsDecision } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Constraints } from "../../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { IndustryAnatomy } from "../../../../records/types/industry-anatomy.record.ts";
import { IpAsset } from "../../../../records/types/ip-asset.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { ProductCapability } from "../../../../records/types/product-capability.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { SpdxLicenses } from "../../../../records/types/spdx-licenses.record.ts";

const DependencyAdded = owed("dependency-added", "trigger", "an event with no module yet", "a new dependency appears in IT's configuration items");

// APQC PCF 8.0, element 19985, name: "Manage patents, copyrights, and regulatory requirements"
// APQC PCF 8.0, element 19985, definition: "Determining the attributes necessary to protect and safeguard intellectual assets, maximize the value of IP assets through streamlined process, and collaboration between departments. Focus on needs to safeguard, critical assets, and assets' value."
// Ours, printed from the slots below, name: "Manage the intellectual property in everything the business sells"
// Ours, printed from the slots below, definition: "Manage the intellectual property in everything the business sells, so that the business knows what in everything the business sells it may use, what it may keep others from using and whose right it may be infringing. What each right protects is stated by the ip asset record. Who holds it, and how they came to, is stated by the ip asset record. For what, and where, it holds is stated by the ip asset record. Until when it holds is stated by the ip asset record. What uses it is stated by the ip asset record and the product record. Whose right may be infringed is asked by license check, which activity 2.1.3.2 computes. Its other object is the obligations on everything the business sells, so that the business does what it must about everything the business sells, and can show that it did. What must or must not be done is stated by the obligation record. Where it comes from is stated by the obligation record and the industry anatomy record. Who must do it is stated by the obligation record. By when is stated by the obligation record. That it was kept is shown by the obligation record. What follows when it is not kept is stated by the risk record. It starts when a capability moves to building, a new dependency appears in IT's configuration items or the renewal of an intellectual property asset falls due. It reads the ip asset, product, product capability, obligation, risk, industry anatomy, configuration item and constraints records. It is held to the spdx licenses, decision rights and jurisdiction records. The products agent performs it. It writes the ip asset and product records. It records the reviews decision. It raises a legal matter request and a request to register obligations. It computes license check."
export const e2_1_3: Element = {
  id: "2.1.3", level: 3, parent: E2_1,
  pcf_id: 19985,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.62), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(IntellectualProperty, { of: IpAsset, words: "everything the business sells" }, {
    protects: proposed({ record: IpAsset }, TEMPLATE_DRAFT),
    holder: proposed({ record: IpAsset }, TEMPLATE_DRAFT),
    scope: proposed({ record: IpAsset }, TEMPLATE_DRAFT),
    term: proposed({ record: IpAsset }, TEMPLATE_DRAFT),
    use: proposed([{ record: IpAsset }, { record: Product }], TEMPLATE_DRAFT),
    conflict: proposed({ computed: LicenseCheckComputation, from: E2_1_3_2 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ObligationTemplate, { of: Product, words: "everything the business sells" }, {
      says: proposed({ record: Obligation }, TEMPLATE_DRAFT),
      source: proposed([{ record: Obligation }, { record: IndustryAnatomy }], TEMPLATE_DRAFT),
      bound: proposed({ record: Obligation }, TEMPLATE_DRAFT),
      due: proposed({ record: Obligation }, TEMPLATE_DRAFT),
      shown: proposed({ record: Obligation }, TEMPLATE_DRAFT),
      broken: proposed({ record: Risk }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([
    { record: IpAsset, type: "stored", place: "inside" },
    { record: Product, type: "stored", place: "inside" },
    { record: LicenseCheck, type: "computed", place: "inside", by: LicenseCheckComputation },
    { record: ReviewsDecision, type: "stored", place: "inside" },
    { record: LegalMatterRequest, type: "stored", place: "inside" },
    { record: RegisterObligationsRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: IpAsset, place: "inside" },
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Constraints, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: SpdxLicenses, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
    { ref: JurisdictionControl, source: E2 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: CapabilityMovedToBuilding },
    { kind: "event", ref: DependencyAdded },
    { kind: "schedule", ref: IpAssetRenewalDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to protect and safeguard intellectual assets", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
