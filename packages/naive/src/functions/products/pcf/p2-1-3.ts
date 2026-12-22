// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E2, E2_1, E2_1_3, E2_1_3_2, E2_1_3_5 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, DecisionTemplate, InformationTemplate, IntellectualProperty, ObligationTemplate, ProcessTemplate, RequirementTemplate, TrainingTemplate } from "../../metamodel/head-nouns.ts";
import { ConfigurationItem } from "../../../records/types/configuration-item.record.ts";
import { Constraints } from "../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Filing } from "../../../records/types/filing.record.ts";
import { IndustryAnatomy } from "../../../records/types/industry-anatomy.record.ts";
import { IpAsset } from "../../../records/types/ip-asset.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { ProductCapability } from "../../../records/types/product-capability.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { SpdxLicenses } from "../../../records/types/spdx-licenses.record.ts";
import { TrainingPlan } from "../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../records/types/training-record.record.ts";
import { VersionScope } from "../../../records/types/version-scope.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const LicenseCheckComputation = owed("license-check", "computation", "a computation with no module yet");
const JurisdictionControl = owed("jurisdiction", "control", "a rule the function views name, with no module yet", "jurisdiction");
const AccessAndRetentionDecision = owed("access-and-retention", "decision", "a decision kind with no module yet", "access and retention");
const ReviewsDecision = owed("reviews", "decision", "a decision kind with no module yet", "reviews");
const LicenseCheck = owed("license-check", "record-type", "a derived record type with no module yet");
const LegalMatterRequest = owed("legal-matter", "request", "a request kind with no module yet", "legal matter");
const RegisterObligationsRequest = owed("register-obligations", "request", "a request kind with no module yet", "register obligations");
const ProductsAgent = owed("products-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const CapabilityMovedToBuilding = owed("capability-moved-to-building", "trigger", "an event with no module yet", "a capability moves to building");
const DependencyAdded = owed("dependency-added", "trigger", "an event with no module yet", "a new dependency appears in IT's configuration items");
const IpAssetRenewalDue = owed("ip-asset-renewal-due", "trigger", "a schedule with no module yet", "the renewal of an intellectual property asset falls due");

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

// APQC PCF 8.0, element 19941, name: "Conduct mandatory and elective reviews"
// APQC PCF 8.0, element 19941, definition: "Conducting necessary performance reviews on enforcement of processes and steps to ensure protection. Determine policies and reviews for Manage patents, copyrights, and regulatory requirements [19985]."
// Ours, printed from the slots below, name: "Make the decision about which legal reviews a product goes through"
// Ours, printed from the slots below, definition: "Make the decision about which legal reviews a product goes through, so that the choice about which legal reviews a product goes through is made once, by the one who may make it, for reasons that can be read later. The question is stated by the reviews decision. What could be chosen is stated by the reviews decision. The options are judged by the obligation record and the risk record. What is known about each option is stated by the ip asset record and the product record. Who may decide is stated by the decision rights record. What follows from it is stated by the ip asset record. It starts when a capability moves to building, a new dependency appears in IT's configuration items or the renewal of an intellectual property asset falls due. It reads the ip asset, product, obligation and risk records. It is held to the decision rights and jurisdiction records. The products agent performs it. It writes the ip asset record. It records the reviews decision."
export const e2_1_3_1: Element = {
  id: "2.1.3.1", level: 4, parent: E2_1_3,
  pcf_id: 19941,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.44), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: IpAsset, words: "which legal reviews a product goes through" }, {
    question: proposed({ decision: ReviewsDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: ReviewsDecision }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Obligation }, { record: Risk }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: IpAsset }, { record: Product }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: IpAsset }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: IpAsset, type: "stored", place: "inside" },
    { record: ReviewsDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: IpAsset, place: "inside" },
    { record: Product, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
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

// APQC PCF 8.0, element 19697, name: "Define product technical documentation management requirements"
// APQC PCF 8.0, element 19697, definition: "Defining sourcing and procurement requirements for new product technical documentation management. Make sourcing-based decisions that identify the capabilities that will be required in order to launch the new product. This documentation will be used to support the product following entry into service. It is compiled and managed in Manage product and process related data [12082], but the capability to manage and maintain this documentation must be defined and established."
// Ours, printed from the slots below, name: "Define each requirement of a product's technical documents"
// Ours, printed from the slots below, definition: "Define each requirement of a product's technical documents, so that whoever makes a product's technical documents, and whoever checks it, mean the same thing by done. What must hold is stated by the product record. Where it comes from is stated by the obligation record. What must meet it is stated by the product record. By when it must hold is stated by the version scope record. That it holds is shown by nothing, because no record says how a product's technical documents are checked. It is changed or dropped only by the decision rights record. It starts when a capability moves to building, a new dependency appears in IT's configuration items or the renewal of an intellectual property asset falls due. It reads the product, product capability and obligation records. It is held to the spdx licenses, decision rights and jurisdiction records. The products agent performs it. It writes the product record."
export const e2_1_3_4: Element = {
  id: "2.1.3.4", level: 4, parent: E2_1_3,
  pcf_id: 19697,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.53), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: Product, words: "a product's technical documents" }, {
    must_hold: proposed({ record: Product }, TEMPLATE_DRAFT),
    asked_by: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    met_by: proposed({ record: Product }, TEMPLATE_DRAFT),
    due: proposed({ record: VersionScope }, TEMPLATE_DRAFT),
    check: proposed({ none: "no record says how a product's technical documents are checked" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Product, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 12771, name: "Manage regulatory requirements"
// APQC PCF 8.0, element 12771, definition: "Aligning regulatory activities related to managing industry requirements. Train employees on regulatory requirements. Records for the appropriate regulatory agencies must be maintained and the new product process must be approved by the appropriate regulatory body before it is published to the organization. The submission lifecycle - i.e. creation, review, and approval of the submission and its components must be managed in a collaborative fashion."
// Ours, printed from the slots below, name: "Keep the obligations on a product that a public body regulates"
// Ours, printed from the slots below, definition: "Keep the obligations on a product that a public body regulates, so that the business does what it must about a product that a public body regulates, and can show that it did. What must or must not be done is stated by the obligation record. Where it comes from is stated by the obligation record and the industry anatomy record. Who must do it is stated by the obligation record. By when is stated by the obligation record. That it was kept is shown by the obligation record. What follows when it is not kept is stated by the obligation record. It starts when the product record is written. It reads the product, product capability, obligation, industry anatomy and constraints records. It is held to the jurisdiction record. The products agent performs it. It raises a request to register obligations."
export const e2_1_3_5: Element = {
  id: "2.1.3.5", level: 4, parent: E2_1_3,
  pcf_id: 12771,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ObligationTemplate, { of: Obligation, words: "a product that a public body regulates" }, {
    says: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    source: proposed([{ record: Obligation }, { record: IndustryAnatomy }], TEMPLATE_DRAFT),
    bound: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    due: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    shown: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    broken: proposed({ record: Obligation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: RegisterObligationsRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
    { record: Constraints, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: JurisdictionControl, source: E2_1_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 12772, name: "Train employees on appropriate regulatory requirements"
// APQC PCF 8.0, element 12772, definition: "Conducting training and impart learning to existing and new employees. Training will relate to the most recent/enforced regulations of the business to meet Manage regulatory requirements [12771]."
// Ours, printed from the slots below, name: "Run the training in the law that a product must obey"
// Ours, printed from the slots below, definition: "Run the training in the law that a product must obey, so that people can do what the law that a product must obey asks of them, and not only recall it. What people cannot do yet is stated by the training plan record. Who is trained is stated by the training plan record. What they learn is stated by the obligation record and the training plan record. When it happens, and who gives it, is stated by the training plan record. That they can do it now is shown by the training record. It starts when the product record is written. It reads the product and obligation records. It is held to the jurisdiction record. The products agent performs it. It raises a request to register obligations."
export const e2_1_3_5_1: Element = {
  id: "2.1.3.5.1", level: 5, parent: E2_1_3_5,
  pcf_id: 12772,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TrainingTemplate, { of: Obligation, words: "the law that a product must obey" }, {
    gap: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    who: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    content: proposed([{ record: Obligation }, { record: TrainingPlan }], TEMPLATE_DRAFT),
    when: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    worked: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: RegisterObligationsRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 12773, name: "Maintain records for regulatory agencies"
// APQC PCF 8.0, element 12773, definition: "Identifying steps and procedures to manage and regularly update the records for regulatory agencies. Updates will be made to safety procedures, identity and access management, software tools and applications, internal accessibility policies, internal quality parameters, etc."
// Ours, printed from the slots below, name: "Keep the information about a product that public bodies may ask to see"
// Ours, printed from the slots below, definition: "Keep the information about a product that public bodies may ask to see, so that anyone who may see it can rely on what is on record about a product that public bodies may ask to see. What it says is stated by the obligation record. Where it comes from is stated by the product record. What it is used for is stated by the obligation record and the filing record. That it is right is shown by the obligation record. Who may see and change it is stated by the access and retention decision. How long it is kept is stated by the access and retention decision. It starts when the product record is written. It reads the product and obligation records. It is held to the jurisdiction record. The products agent performs it. It raises a request to register obligations."
export const e2_1_3_5_2: Element = {
  id: "2.1.3.5.2", level: 5, parent: E2_1_3_5,
  pcf_id: 12773,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.68), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Product, words: "a product that public bodies may ask to see" }, {
    holds: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    source: proposed({ record: Product }, TEMPLATE_DRAFT),
    used_for: proposed([{ record: Obligation }, { record: Filing }], TEMPLATE_DRAFT),
    correct: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    access: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: RegisterObligationsRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: JurisdictionControl, source: E2_1_3_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 12776, name: "Manage regulatory submission life cycle"
// APQC PCF 8.0, element 12776, definition: "Determine and follow the timely input and update of regulatory information by assessing reforms, regulatory policies, and guidelines."
// Ours, printed from the slots below, name: "Manage the process for getting a product approved by a public body"
// Ours, printed from the slots below, definition: "Manage the process for getting a product approved by a public body, so that getting a product approved by a public body comes out the same way each time, whoever does the work. What starts it is stated by the obligation record. What it takes in is stated by the product record. The steps are stated by the process record. The rules it is held to are stated by the obligation record and the industry anatomy record. What comes out is stated by the filing record. Whether it goes right is seen from the filing record. Who answers for it is stated by the obligation record. It starts when the product record is written. It reads the product, obligation and industry anatomy records. It is held to the jurisdiction record. The products agent performs it. It raises a request to register obligations."
export const e2_1_3_5_3: Element = {
  id: "2.1.3.5.3", level: 5, parent: E2_1_3_5,
  pcf_id: 12776,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProcessTemplate, { of: Filing, words: "getting a product approved by a public body" }, {
    start: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    uses: proposed({ record: Product }, TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed([{ record: Obligation }, { record: IndustryAnatomy }], TEMPLATE_DRAFT),
    result: proposed({ record: Filing }, TEMPLATE_DRAFT),
    watched: proposed({ record: Filing }, TEMPLATE_DRAFT),
    owner: proposed({ record: Obligation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: RegisterObligationsRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: JurisdictionControl, source: E2_1_3_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
