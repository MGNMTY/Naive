// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E2, E2_3, E2_3_4, E2_3_4_3, E2_3_4_5 } from "./handles.ts";
import { E6_3_2 } from "../../customer-service/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AgreementTemplate, ClassificationTemplate, CommunicationTemplate, PolicyTemplate, ProductTemplate } from "../../metamodel/head-nouns.ts";
import { Bug } from "../../../records/types/bug.record.ts";
import { Customer } from "../../../records/types/customer.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { MarketingMessage } from "../../../records/types/marketing-message.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { ProductCapability } from "../../../records/types/product-capability.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";
import { ValidationPricing } from "../../../records/types/validation-pricing.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const SupplierPerformanceComputation = owed("supplier-performance", "computation", "a computation with no module yet");
const WarrantyPerformanceComputation = owed("warranty-performance", "computation", "a computation with no module yet");
const WarrantyPromiseDecision = owed("warranty-promise", "decision", "a decision kind with no module yet", "warranty promise");
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");
const SupplierContract = owed("supplier-contract", "record-type", "the function views name it; its schema is not built");
const WarrantyPolicy = owed("warranty-policy", "record-type", "the function views name it; its schema is not built");
const CommunicateWarrantyRequest = owed("communicate-warranty", "request", "a request kind with no module yet", "communicate warranty");
const SupplierWarrantyTermsRequest = owed("supplier-warranty-terms", "request", "a request kind with no module yet", "supplier warranty terms");
const ProductsAgent = owed("products-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const CapabilityAboutToLaunch = owed("capability-about-to-launch", "trigger", "an event with no module yet", "a capability is about to launch");
const WarrantyClaimsCrossedLine = owed("warranty-claims-crossed-line", "trigger", "an event with no module yet", "warranty claims cross a line");

// APQC PCF 8.0, element 20089, name: "Define warranty claims"
// APQC PCF 8.0, element 20089, definition: "Determining the exact terms and conditions under which specific warranties apply to certain goods or services."
// Ours, printed from the slots below, name: "Define the policy on a product that fails after it is sold"
// Ours, printed from the slots below, definition: "Define the policy on a product that fails after it is sold, so that every case of a product that fails after it is sold is decided the same way, without asking each time. The rules are stated by the warranty policy record and the obligation record. Whom and what they bind is stated by the product record and the supplier record. The figures it fixes are stated by the warranty policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from warranty performance, which activity 6.5.4.2 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by nothing, because the warranty policy is opened again when claims cross a line, and no date is set. It starts when a capability is about to launch or warranty claims cross a line. It reads the warranty policy, product, product capability, bug, support policy, support case, obligation, risk, validation pricing, supplier, marketing message and money summary records. It is held to the obligation and publication policy records. The products agent performs it. It writes the warranty policy record. It records the warranty promise decision. It raises a supplier warranty terms request and a request to communicate warranty."
export const e2_3_4: Element = {
  id: "2.3.4", level: 3, parent: E2_3,
  pcf_id: 20089,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.61), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PolicyTemplate, { of: WarrantyPolicy, words: "a product that fails after it is sold" }, {
    rules: proposed([{ record: WarrantyPolicy }, { record: Obligation }], TEMPLATE_DRAFT),
    binds: proposed([{ record: Product }, { record: Supplier }], TEMPLATE_DRAFT),
    limits: proposed({ record: WarrantyPolicy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ computed: WarrantyPerformanceComputation }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ none: "the warranty policy is opened again when claims cross a line, and no date is set" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: WarrantyPolicy, type: "stored", place: "inside" },
    { record: WarrantyPromiseDecision, type: "stored", place: "inside" },
    { record: SupplierWarrantyTermsRequest, type: "stored", place: "inside" },
    { record: CommunicateWarrantyRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: WarrantyPolicy, place: "inside" },
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Bug, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
    { record: ValidationPricing, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: MarketingMessage, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: Obligation, source: E2 },
    { ref: PublicationPolicy, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: CapabilityAboutToLaunch },
    { kind: "event", ref: WarrantyClaimsCrossedLine },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E6_3_2,"kind":"control"}], PAIRWISE_ARROWS, 0.97),
};

// APQC PCF 8.0, element 16893, name: "Determine and document warranty policies"
// APQC PCF 8.0, element 16893, definition: "Establishing warranty policies to assure customers that the company will guarantee its warranties that it issues."
// Ours, printed from the slots below, name: "Write the policy on what a warranty covers and for how long"
// Ours, printed from the slots below, definition: "Write the policy on what a warranty covers and for how long, so that every case of what a warranty covers and for how long is decided the same way, without asking each time. The rules are stated by the warranty policy record and the warranty promise decision. Whom and what they bind is stated by the warranty policy record and the product record. The figures it fixes are stated by the warranty policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from warranty performance, which activity 6.5.4.2 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by nothing, because the warranty policy is opened again when claims cross a line, and no date is set. It starts when a capability is about to launch or warranty claims cross a line. It reads the warranty policy, product, product capability, bug, obligation, risk, support policy and money summary records. It is held to the obligation record. The products agent performs it. It writes the warranty policy record. It records the warranty promise decision."
export const e2_3_4_1: Element = {
  id: "2.3.4.1", level: 4, parent: E2_3_4,
  pcf_id: 16893,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: WarrantyPolicy, words: "what a warranty covers and for how long" }, {
    rules: proposed([{ record: WarrantyPolicy }, { decision: WarrantyPromiseDecision }], TEMPLATE_DRAFT),
    binds: proposed([{ record: WarrantyPolicy }, { record: Product }], TEMPLATE_DRAFT),
    limits: proposed({ record: WarrantyPolicy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ computed: WarrantyPerformanceComputation }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ none: "the warranty policy is opened again when claims cross a line, and no date is set" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: WarrantyPolicy, type: "stored", place: "inside" },
    { record: WarrantyPromiseDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WarrantyPolicy, place: "inside" },
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Bug, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Obligation, source: E2_3_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16890, name: "Create and manage warranty rules/claim codes for products"
// APQC PCF 8.0, element 16890, definition: "Establishing and maintaining claims processing and routing rules. Establish and maintain claims processing and routing rules for product warranties, coverage lists, repair, fault, trouble codes, repair time setup, and warranty policy registration. This also includes rolling out the codes and rules, and the improvements/updates to these rules and codes via systematic updates."
// Ours, printed from the slots below, name: "Write and keep up the policy on how a warranty claim is handled"
// Ours, printed from the slots below, definition: "Write and keep up the policy on how a warranty claim is handled, so that every case of how a warranty claim is handled is decided the same way, without asking each time. The rules are stated by the warranty policy record. Whom and what they bind is stated by the warranty policy record and the support policy record. The figures it fixes are stated by the warranty policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from warranty performance, which activity 6.5.4.2 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by nothing, because the warranty policy is opened again when claims cross a line, and no date is set. Its other object is the classification of faults that customers claim for, so that two people put the same faults that customers claim for in the same group. The groups are stated by the warranty policy record. Which group is part of which is stated by nothing, because no record says whether one claim code sits under another. What puts a thing in a group is stated by the warranty policy record. Who relies on it is stated by the support case record. It is changed only by the decision rights record. It starts when a capability is about to launch or warranty claims cross a line. It reads the warranty policy, product, support policy, support case and bug records. It is held to the obligation and publication policy records. The products agent performs it. It writes the warranty policy record."
export const e2_3_4_2: Element = {
  id: "2.3.4.2", level: 4, parent: E2_3_4,
  pcf_id: 16890,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("write and keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: SupportCase, words: "how a warranty claim is handled" }, {
    rules: proposed({ record: WarrantyPolicy }, TEMPLATE_DRAFT),
    binds: proposed([{ record: WarrantyPolicy }, { record: SupportPolicy }], TEMPLATE_DRAFT),
    limits: proposed({ record: WarrantyPolicy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ computed: WarrantyPerformanceComputation }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ none: "the warranty policy is opened again when claims cross a line, and no date is set" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ClassificationTemplate, { of: WarrantyPolicy, words: "faults that customers claim for" }, {
      groups: proposed({ record: WarrantyPolicy }, TEMPLATE_DRAFT),
      order: proposed({ none: "no record says whether one claim code sits under another" }, TEMPLATE_DRAFT),
      test: proposed({ record: WarrantyPolicy }, TEMPLATE_DRAFT),
      used_by: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
      changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: WarrantyPolicy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WarrantyPolicy, place: "inside" },
    { record: Product, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Bug, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20090, name: "Agree on warranty responsibilities with suppliers"
// APQC PCF 8.0, element 20090, definition: "Negotiating with manufacturers and dealers the obligations of each party in upholding warranties."
// Ours, printed from the slots below, name: "Reach the agreement on what a supplier pays for when a product fails"
// Ours, printed from the slots below, definition: "Reach the agreement on what a supplier pays for when a product fails, so that each side knows what it promised about what a supplier pays for when a product fails, and can hold the other to it. Who is bound is stated by the supplier record and the supplier contract record. What each side must do is stated by the supplier contract record and a supplier warranty terms request that activity 2.3.4.3 raises. It binds the business only once signed by the decision rights record. When it starts and ends is stated by the supplier contract record. Whether it is kept is seen from supplier performance, which activity 4.2.5.2 computes. What follows when it is not kept is stated by the supplier contract record. It starts when the warranty policy record is written. It reads the warranty policy and supplier records. It is held to the obligation and publication policy records. The products agent performs it. It raises a supplier warranty terms request."
export const e2_3_4_3: Element = {
  id: "2.3.4.3", level: 4, parent: E2_3_4,
  pcf_id: 20090,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("reach", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AgreementTemplate, { of: SupplierContract, words: "what a supplier pays for when a product fails" }, {
    parties: proposed([{ record: Supplier }, { record: SupplierContract }], TEMPLATE_DRAFT),
    promises: proposed([{ record: SupplierContract }, { request: SupplierWarrantyTermsRequest, raised_by: E2_3_4_3 }], TEMPLATE_DRAFT),
    signed: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    term: proposed({ record: SupplierContract }, TEMPLATE_DRAFT),
    kept: proposed({ computed: SupplierPerformanceComputation }, TEMPLATE_DRAFT),
    broken: proposed({ record: SupplierContract }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupplierWarrantyTermsRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WarrantyPolicy, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20091, name: "Define warranty related offerings for customers"
// APQC PCF 8.0, element 20091, definition: "Informing customers about warranties that apply to promoted products or services."
// Ours, printed from the slots below, name: "Define each product or service in the range of warranties a customer can have"
// Ours, printed from the slots below, definition: "Define each product or service in the range of warranties a customer can have, so that the customers the range of warranties a customer can have is for get what they pay for, and the business earns from it. Which customers it is for is stated by the product record and the stakeholder profile record. What it does for them is stated by the warranty policy record. What it is made of is stated by the warranty policy record. What it costs them is stated by the warranty policy record and the validation pricing record. How it reaches them is stated by the product record. Whether it is being made, sold or withdrawn is stated by the warranty policy record. What it earns is seen from nothing, because no record says what a warranty brings in. It starts when a capability is about to launch or warranty claims cross a line. It reads the warranty policy, product, validation pricing and obligation records. It is held to the obligation record. The products agent performs it. It writes the warranty policy record."
export const e2_3_4_4: Element = {
  id: "2.3.4.4", level: 4, parent: E2_3_4,
  pcf_id: 20091,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProductTemplate, { of: WarrantyPolicy, words: "the range of warranties a customer can have" }, {
    for: proposed([{ record: Product }, { record: StakeholderProfile }], TEMPLATE_DRAFT),
    benefit: proposed({ record: WarrantyPolicy }, TEMPLATE_DRAFT),
    made_of: proposed({ record: WarrantyPolicy }, TEMPLATE_DRAFT),
    price: proposed([{ record: WarrantyPolicy }, { record: ValidationPricing }], TEMPLATE_DRAFT),
    delivered: proposed({ record: Product }, TEMPLATE_DRAFT),
    stage: proposed({ record: WarrantyPolicy }, TEMPLATE_DRAFT),
    earns: proposed({ none: "no record says what a warranty brings in" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WarrantyPolicy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WarrantyPolicy, place: "inside" },
    { record: Product, place: "inside" },
    { record: ValidationPricing, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Obligation, source: E2_3_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 12673, name: "Communicate warranty policies and offerings"
// APQC PCF 8.0, element 12673, definition: "Communicating rules and updates via training manuals for new products and training resources."
// Ours, printed from the slots below, name: "Send out the communication about a product's warranty"
// Ours, printed from the slots below, definition: "Send out the communication about a product's warranty, so that the people a product's warranty matters to know what they need to know, in time to use it. Whom it is for is stated by the customer record. What it says is stated by the warranty policy record and a request to communicate warranty that activity 2.3.4.5 raises. In whose name it is sent is stated by the publication policy record. Where and when it reaches them is stated by the publication policy record. What it changed is seen from the support case record. It goes out only once approved by the publication policy record. It starts when the warranty policy record is written. It reads the warranty policy, marketing message and support policy records. It is held to the publication policy record. The products agent performs it. It raises a request to communicate warranty."
export const e2_3_4_5: Element = {
  id: "2.3.4.5", level: 4, parent: E2_3_4,
  pcf_id: 12673,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("send out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: WarrantyPolicy, words: "a product's warranty" }, {
    audience: proposed({ record: Customer }, TEMPLATE_DRAFT),
    message: proposed([{ record: WarrantyPolicy }, { request: CommunicateWarrantyRequest, raised_by: E2_3_4_5 }], TEMPLATE_DRAFT),
    sender: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    channel: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    effect: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CommunicateWarrantyRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WarrantyPolicy, place: "inside" },
    { record: MarketingMessage, place: "inside" },
    { record: SupportPolicy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E2_3_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
