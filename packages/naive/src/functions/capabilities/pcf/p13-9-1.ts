// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E13_1_5, E13_4_1, E13_8_10, E13_8_11, E13_9, E13_9_1, E13_9_1_1, E13_9_1_2, E13_10_1 } from "./handles.ts";
import { E10_4_9 } from "../../assets/pcf/handles.ts";
import { E12_3_2 } from "../../external-relationships/pcf/handles.ts";
import { E11_1_1, E11_1_2, E11_1_3, E11_2_1, E11_3_1, E11_3_6, E11_4_5 } from "../../risk-and-compliance/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, RiskTemplate } from "../../metamodel/head-nouns.ts";
import { AuditFinding } from "../../../records/types/audit-finding.record.ts";
import { Audit } from "../../../records/types/audit.record.ts";
import { CorrectiveAction } from "../../../records/types/corrective-action.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { HazardousSubstance } from "../../../records/types/hazardous-substance.record.ts";
import { Lease } from "../../../records/types/lease.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const EhsEvent = owed("ehs-event", "record-type", "the function views name it; its schema is not built");
const EhsAuditRequest = owed("ehs-audit", "request", "a request kind with no module yet", "EHS audit");
const RegisterEhsRiskRequest = owed("register-ehs-risk", "request", "a request kind with no module yet", "register EHS risk");
const CapabilitiesAgent = owed("capabilities-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const AssetAdded = owed("asset-added", "trigger", "an event with no module yet", "an asset is added");
const EhsReviewDue = owed("ehs-review-due", "trigger", "a schedule with no module yet", "the yearly EHS review falls due");
const ProductAdded = owed("product-added", "trigger", "an event with no module yet", "a product is added");
const SiteAdded = owed("site-added", "trigger", "an event with no module yet", "a site is added");
const SupplierAdded = owed("supplier-added", "trigger", "an event with no module yet", "a supplier is added");

// APQC PCF 8.0, element 11180, name: "Determine environmental health and safety impacts"
// APQC PCF 8.0, element 11180, definition: "Determining the impact of EHS offering--and the procedures it employs to process them--on the environment at large, as well as the health and safety of employees. Evaluate the environmental impact of the organization's products, services, and operations. Conduct health, safety, and environmental audits."
// Ours, printed from the slots below, name: "Find each risk to people and the environment from the business's own work"
// Ours, printed from the slots below, definition: "Find each risk to people and the environment from the business's own work, so that what could harm people and the environment from the business's own work is answered before it happens. What could happen is stated by a request to register EHS risk that activity 13.9.1.1 raises. What would cause it is stated by the product record, the fixed asset record, the lease record, the supplier record and the hazardous substance record. Its likelihood is stated by the risk record. What it would do is stated by the risk record. What is done about it is stated by the risk record. Who answers for it is stated by the risk record. When it is looked at again is stated by the risk record. It starts when a product is added, a site is added, an asset is added, a supplier is added or the yearly EHS review falls due. It reads the product, fixed asset, lease, supplier, hazardous substance, risk and obligation records. The capabilities agent performs it. It raises a request to register EHS risk and an EHS audit request."
export const e13_9_1: Element = {
  id: "13.9.1", level: 3, parent: E13_9,
  pcf_id: 11180,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("find", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RiskTemplate, { of: EhsEvent, words: "people and the environment from the business's own work" }, {
    event: proposed({ request: RegisterEhsRiskRequest, raised_by: E13_9_1_1 }, TEMPLATE_DRAFT),
    source: proposed([{ record: Product }, { record: FixedAsset }, { record: Lease }, { record: Supplier }, { record: HazardousSubstance }], TEMPLATE_DRAFT),
    likelihood: proposed({ record: Risk }, TEMPLATE_DRAFT),
    effect: proposed({ record: Risk }, TEMPLATE_DRAFT),
    answer: proposed({ record: Risk }, TEMPLATE_DRAFT),
    owner: proposed({ record: Risk }, TEMPLATE_DRAFT),
    review: proposed({ record: Risk }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: RegisterEhsRiskRequest, type: "stored", place: "inside" },
    { record: EhsAuditRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Lease, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: HazardousSubstance, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Obligation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ProductAdded },
    { kind: "event", ref: SiteAdded },
    { kind: "event", ref: AssetAdded },
    { kind: "event", ref: SupplierAdded },
    { kind: "schedule", ref: EhsReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E11_3_1,"kind":"input"},{"to":E11_4_5,"kind":"input"},{"to":E11_3_6,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E11_1_2,"kind":"input"},{"to":E11_2_1,"kind":"input"},{"to":E12_3_2,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E11_1_3,"kind":"input"},{"to":E13_10_1,"kind":"input"},{"to":E10_4_9,"kind":"input"},{"to":E11_1_1,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 11186, name: "Evaluate environmental impact of products, services, and operations"
// APQC PCF 8.0, element 11186, definition: "Evaluating the impact of offerings and the auxiliary operations required to process them on the immediate ecosystem and the environment at large. Study the lifecycle of the products/services offered by the organization. Estimate any affect on the environment through metrics such as a calculation of carbon footprint."
// Ours, printed from the slots below, name: "Make the assessment of the effect of products, sites and suppliers on the environment"
// Ours, printed from the slots below, definition: "Make the assessment of the effect of products, sites and suppliers on the environment, so that whether the effect of products, sites and suppliers on the environment is good enough is known from evidence, and something is done about it. What is looked at is stated by the product record, the fixed asset record, the lease record and the supplier record. It is held against the obligation record. The evidence is stated by the hazardous substance record, the product record and the supplier record. What was found is stated by a request to register EHS risk that activity 13.9.1.1 raises. Who judges is stated by nothing, because nobody is named to judge the effect on the environment. What is done about it is stated by the risk record. It starts when a product is added, a site is added, an asset is added, a supplier is added or the yearly EHS review falls due. It reads the product, fixed asset, lease, supplier, hazardous substance and risk records. The capabilities agent performs it. It raises a request to register EHS risk."
export const e13_9_1_1: Element = {
  id: "13.9.1.1", level: 4, parent: E13_9_1,
  pcf_id: 11186,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Product, words: "the effect of products, sites and suppliers on the environment" }, {
    of: proposed([{ record: Product }, { record: FixedAsset }, { record: Lease }, { record: Supplier }], TEMPLATE_DRAFT),
    against: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: HazardousSubstance }, { record: Product }, { record: Supplier }], TEMPLATE_DRAFT),
    found: proposed({ request: RegisterEhsRiskRequest, raised_by: E13_9_1_1 }, TEMPLATE_DRAFT),
    by: proposed({ none: "nobody is named to judge the effect on the environment" }, TEMPLATE_DRAFT),
    next: proposed({ record: Risk }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: RegisterEhsRiskRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Lease, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: HazardousSubstance, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11187, name: "Conduct health and safety and environmental audits"
// APQC PCF 8.0, element 11187, definition: "Conducting an inspection to verify that the organization adequately complies with the environmental, health, and safety standards. Audit procedures and records regarding responsibility for the environment, health, and safety."
// Ours, printed from the slots below, name: "Arrange the assessment of health, safety and environmental care at each site"
// Ours, printed from the slots below, definition: "Arrange the assessment of health, safety and environmental care at each site, so that whether health, safety and environmental care at each site is good enough is known from evidence, and something is done about it. What is looked at is stated by the fixed asset record, the lease record and the hazardous substance record. It is held against the obligation record. The evidence is stated by an EHS audit request that activity 13.9.1.2 raises and the audit record. What was found is stated by the audit finding record. Who judges is stated by the audit record. What is done about it is stated by the corrective action record. It starts when a product is added, a site is added, an asset is added, a supplier is added or the yearly EHS review falls due. It reads the obligation, fixed asset, lease and hazardous substance records. The capabilities agent performs it. It raises an EHS audit request."
export const e13_9_1_2: Element = {
  id: "13.9.1.2", level: 4, parent: E13_9_1,
  pcf_id: 11187,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.59), content: proposed("arrange", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: FixedAsset, words: "health, safety and environmental care at each site" }, {
    of: proposed([{ record: FixedAsset }, { record: Lease }, { record: HazardousSubstance }], TEMPLATE_DRAFT),
    against: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    evidence: proposed([{ request: EhsAuditRequest, raised_by: E13_9_1_2 }, { record: Audit }], TEMPLATE_DRAFT),
    found: proposed({ record: AuditFinding }, TEMPLATE_DRAFT),
    by: proposed({ record: Audit }, TEMPLATE_DRAFT),
    next: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: EhsAuditRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Lease, place: "inside" },
    { record: HazardousSubstance, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
