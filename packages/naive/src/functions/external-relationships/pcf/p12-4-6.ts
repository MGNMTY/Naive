// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E12_4, E12_4_6 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AgreementTemplate, IntellectualProperty, PolicyTemplate } from "../../metamodel/head-nouns.ts";
import { AuditFinding } from "../../../records/types/audit-finding.record.ts";
import { Contract } from "../../../records/types/contract.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { IpAsset } from "../../../records/types/ip-asset.record.ts";
import { MarketingBrand } from "../../../records/types/marketing-brand.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const LicenseCheckComputation = owed("license-check", "computation", "a computation with no module yet");
const ProtectTheRightRequest = owed("protect-the-right", "request", "a request kind with no module yet", "protect the right");
const ExternalRelationshipsAgent = owed("external-relationships-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const BrandCreatesProtectableThing = owed("brand-creates-protectable-thing", "trigger", "an event with no module yet", "a brand creates something protectable");
const IpAssetRenewalDue = owed("ip-asset-renewal-due", "trigger", "a schedule with no module yet", "the renewal of an intellectual property asset falls due");
const IpMisuseRouted = owed("ip-misuse-routed", "trigger", "an event with no module yet", "a misuse of intellectual property is routed to External relationships");
const ProductCreatesProtectableThing = owed("product-creates-protectable-thing", "trigger", "an event with no module yet", "a product creates something protectable");

// APQC PCF 8.0, element 11049, name: "Protect intellectual property"
// APQC PCF 8.0, element 11049, definition: "Safeguarding the intellectual property of the organization. This process requires the organization to protect a wide variety of intellectual property created by it. This includes leveraging artificial intelligence (AI) to identify potential infringement of intellectual property and making sure employees are adhering to company policies around use of artificial intelligence (AI). It involves creating and managing non- disclosure agreements (NDAs), following up on current developments in the areas where the organization holds patents, tracking the use of the organization's copyrighted material, creating and upholding licensing terms, and administering policies for safeguarding intellectual property."
// Ours, printed from the slots below, name: "Protect the intellectual property in the business's products and brand"
// Ours, printed from the slots below, definition: "Protect the intellectual property in the business's products and brand, so that the business knows what in the business's products and brand it may use, what it may keep others from using and whose right it may be infringing. What each right protects is stated by the ip asset record, the product record and the marketing brand record. Who holds it, and how they came to, is stated by the ip asset record. For what, and where, it holds is stated by the ip asset record. Until when it holds is stated by the ip asset record. What uses it is stated by the ip asset record and the product record. Whose right may be infringed is asked by license check, which activity 2.1.3.2 computes. It starts when a product creates something protectable, a brand creates something protectable, the renewal of an intellectual property asset falls due or a misuse of intellectual property is routed to External relationships. It reads the ip asset, product, marketing brand and policy records. It is held to the decision rights record. The external relationships agent performs it. It raises a request to protect the right."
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
  outputs: proposed([{ record: ProtectTheRightRequest, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: IpAsset, place: "inside" },
    { record: Product, place: "inside" },
    { record: MarketingBrand, place: "inside" },
    { record: Policy, place: "inside" },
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

// APQC PCF 8.0, element 11062, name: "Manage copyrights, patents, and trademarks"
// APQC PCF 8.0, element 11062, definition: "Managing the patents and copyrights already held or sought by the organization. Administer and oversee applying for, securing, and maintaining intellectual property rights in the form of patents and copyrights. Submit applications for such rights. Handle associated legal issues. Draft and communicate proper attributions. Collect royalties. Monitor any misuse of the intellectual property rights."
// Ours, printed from the slots below, name: "Register and renew the intellectual property in the business's inventions, written works and names"
// Ours, printed from the slots below, definition: "Register and renew the intellectual property in the business's inventions, written works and names, so that the business knows what in the business's inventions, written works and names it may use, what it may keep others from using and whose right it may be infringing. What each right protects is stated by the ip asset record. Who holds it, and how they came to, is stated by the ip asset record. For what, and where, it holds is stated by the ip asset record. Until when it holds is stated by the ip asset record. What uses it is stated by the product record and the marketing brand record. Whose right may be infringed is asked by license check, which activity 2.1.3.2 computes. It starts when a product creates something protectable, a brand creates something protectable, the renewal of an intellectual property asset falls due or a misuse of intellectual property is routed to External relationships. It reads the ip asset, product and marketing brand records. It is held to the decision rights record. The external relationships agent performs it. It raises a request to protect the right."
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
  outputs: proposed([{ record: ProtectTheRightRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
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

// APQC PCF 8.0, element 11063, name: "Maintain intellectual property rights and restrictions"
// APQC PCF 8.0, element 11063, definition: "Managing the upkeep of intellectual property rights by creating and managing a framework of rules, policies, procedures, and restrictions. Outline a clear policy for any possible scenario of their use by any external agent."
// Ours, printed from the slots below, name: "Keep up the policy on using the business's inventions, written works and names"
// Ours, printed from the slots below, definition: "Keep up the policy on using the business's inventions, written works and names, so that every case of using the business's inventions, written works and names is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from the audit finding record. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. It starts when a product creates something protectable, a brand creates something protectable, the renewal of an intellectual property asset falls due or a misuse of intellectual property is routed to External relationships. It reads the ip asset and policy records. It is held to the decision rights record. The external relationships agent performs it. It raises a request to protect the right."
export const e12_4_6_2: Element = {
  id: "12.4.6.2", level: 4, parent: E12_4_6,
  pcf_id: 11063,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.52), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: IpAsset, words: "using the business's inventions, written works and names" }, {
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ record: AuditFinding }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProtectTheRightRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: IpAsset, place: "inside" },
    { record: Policy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11064, name: "Administer licensing terms"
// APQC PCF 8.0, element 11064, definition: "Administering and overseeing the terms and policies associated with licensing the organization's intellectual property. Create and manage the policies and terms governing the possible granting of a license to any external agent. Demarcate a clear framework that governs the licensing of any patents or copyrights held by the organization."
// Ours, printed from the slots below, name: "Manage the agreement on a licence to use the business's inventions, written works or names"
// Ours, printed from the slots below, definition: "Manage the agreement on a licence to use the business's inventions, written works or names, so that each side knows what it promised about a licence to use the business's inventions, written works or names, and can hold the other to it. Who is bound is stated by the contract record. What each side must do is stated by the contract record. It binds the business only once signed by the decision rights record. When it starts and ends is stated by the contract record. Whether it is kept is seen from the obligation record. What follows when it is not kept is stated by the contract record. It starts when a product creates something protectable, a brand creates something protectable, the renewal of an intellectual property asset falls due or a misuse of intellectual property is routed to External relationships. It reads the ip asset and policy records. It is held to the decision rights record. The external relationships agent performs it. It raises a request to protect the right."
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

// APQC PCF 8.0, element 11065, name: "Administer options"
// APQC PCF 8.0, element 11065, definition: "Managing options regarding licensing agreements. Follow favorable terms and conditions."
// Ours, printed from the slots below, name: "Manage the agreement on an option to license the business's inventions, written works or names later"
// Ours, printed from the slots below, definition: "Manage the agreement on an option to license the business's inventions, written works or names later, so that each side knows what it promised about an option to license the business's inventions, written works or names later, and can hold the other to it. Who is bound is stated by the contract record. What each side must do is stated by the contract record. It binds the business only once signed by the decision rights record. When it starts and ends is stated by the contract record. Whether it is kept is seen from the obligation record. What follows when it is not kept is stated by the contract record. It starts when a product creates something protectable, a brand creates something protectable, the renewal of an intellectual property asset falls due or a misuse of intellectual property is routed to External relationships. It reads the ip asset and policy records. It is held to the decision rights record. The external relationships agent performs it. It raises a request to protect the right."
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
