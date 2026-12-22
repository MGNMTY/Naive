// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E3_3, E3_3_7, E3_3_7_3 } from "./handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, ChangeTemplate, DesignTemplate, StrategyTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { MarketingBrand } from "../../../records/types/marketing-brand.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Segment } from "../../../records/types/segment.record.ts";
import { ServiceOffer } from "../../../records/types/service-offer.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { ValidationPricing } from "../../../records/types/validation-pricing.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const PackagingStrategyDecision = owed("packaging-strategy", "decision", "a decision kind with no module yet", "packaging strategy");
const PackagingOnProductRequest = owed("packaging-on-product", "request", "a request kind with no module yet", "packaging on product");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const MarketingAndSalesAgent = owed("marketing-and-sales-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const FeedbackReportedPackagingFailure = owed("feedback-reported-packaging-failure", "trigger", "an event with no module yet", "feedback says the packaging fails");
const ProductAdded = owed("product-added", "trigger", "an event with no module yet", "a product is added");
const TestReportedPackagingFailure = owed("test-reported-packaging-failure", "trigger", "an event with no module yet", "a test says the packaging fails");

// APQC PCF 8.0, element 10154, name: "Develop and manage packaging strategy"
// APQC PCF 8.0, element 10154, definition: "Creating, executing, and administering a strategic road map for packaging products/services. Determine how to package products/services into finished offerings that can be directly marketed to prospective customers. Consider physicality, perishability, and shelf-life. Develop a strategy for packaging products/services. Test alternatives. Collect feedback. Refine the option chosen for execution. Have marketing, product development, and supply chain functions work together to develop sound packaging."
// Ours, printed from the slots below, name: "Develop and manage the strategy for packaging and bundling products"
// Ours, printed from the slots below, definition: "Develop and manage the strategy for packaging and bundling products, so that the separate choices about packaging and bundling products pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the support case record. The approach chosen is stated by the packaging strategy decision. What it chooses not to do is stated by the packaging strategy decision. Why it should work is stated by the validation pricing record and the segment record. Whether it works is seen from the support case record. It is settled, and changed, only by the decision rights record. It starts when a product is added, a test says the packaging fails or feedback says the packaging fails. It reads the product, service offer, validation pricing, support case, segment and marketing brand records. It is held to the decision rights record. The marketing and sales agent performs it. It records the packaging strategy decision. It raises a packaging on product request."
export const e3_3_7: Element = {
  id: "3.3.7", level: 3, parent: E3_3,
  pcf_id: 10154,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.66), content: proposed("develop and manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: PackagingStrategyDecision, words: "packaging and bundling products" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    approach: proposed({ decision: PackagingStrategyDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: PackagingStrategyDecision }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: ValidationPricing }, { record: Segment }], TEMPLATE_DRAFT),
    progress: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PackagingStrategyDecision, type: "stored", place: "inside" },
    { record: PackagingOnProductRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: ValidationPricing, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Segment, place: "inside" },
    { record: MarketingBrand, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ProductAdded },
    { kind: "event", ref: TestReportedPackagingFailure },
    { kind: "event", ref: FeedbackReportedPackagingFailure },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10178, name: "Plan packaging strategy"
// APQC PCF 8.0, element 10178, definition: "Creating a strategic road map for how to package products/services into desirable solutions while increasing profitability. Create a scheme for how the organization will bundle and wrap its products/services into a presentable and sellable offering. Consider what aspects or components of an offering the organization can extract the maximum revenue from, and reduce the less profitable constituents while maintaining a high perceptible value for the customers. Balance maximizing profit with benefits to the customer."
// Ours, printed from the slots below, name: "Plan the design of each product's package"
// Ours, printed from the slots below, definition: "Plan the design of each product's package, so that whoever makes each product's package knows what to make, and it does what it is for once made. What it must do is stated by the packaging strategy decision. Its parts, and how they fit, are stated by the packaging strategy decision. How it behaves in use is stated by nothing, because no record says how a package holds up on the shelf and in the post. What it must stay within is stated by the validation pricing record and the marketing brand record. Why this was chosen is stated by the packaging strategy decision and the segment record. That it works is shown by the packaging strategy decision. It is approved only by the decision rights record. It starts when a product is added, a test says the packaging fails or feedback says the packaging fails. It reads the product, service offer, validation pricing, segment and marketing brand records. It is held to the decision rights record. The marketing and sales agent performs it. It records the packaging strategy decision."
export const e3_3_7_1: Element = {
  id: "3.3.7.1", level: 4, parent: E3_3_7,
  pcf_id: 10178,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("plan", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(DesignTemplate, { of: Product, words: "each product's package" }, {
    does: proposed({ decision: PackagingStrategyDecision }, TEMPLATE_DRAFT),
    made_of: proposed({ decision: PackagingStrategyDecision }, TEMPLATE_DRAFT),
    behaves: proposed({ none: "no record says how a package holds up on the shelf and in the post" }, TEMPLATE_DRAFT),
    limits: proposed([{ record: ValidationPricing }, { record: MarketingBrand }], TEMPLATE_DRAFT),
    why: proposed([{ decision: PackagingStrategyDecision }, { record: Segment }], TEMPLATE_DRAFT),
    shown_by: proposed({ decision: PackagingStrategyDecision }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PackagingStrategyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: ValidationPricing, place: "inside" },
    { record: Segment, place: "inside" },
    { record: MarketingBrand, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E3_3_7 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10179, name: "Test packaging options"
// APQC PCF 8.0, element 10179, definition: "Piloting the packaged products/services in the market with a test audience. Create trial runs using techniques such as focus groups of the final product, wrapped and bundled."
// Ours, printed from the slots below, name: "Carry out the assessment of each package option"
// Ours, printed from the slots below, definition: "Carry out the assessment of each package option, so that whether each package option is good enough is known from evidence, and something is done about it. What is looked at is stated by the packaging strategy decision. It is held against the segment record and the product record. The evidence is stated by the packaging strategy decision. What was found is stated by the packaging strategy decision. Who judges is stated by the decision rights record. What is done about it is stated by the packaging strategy decision. It starts when a product is added, a test says the packaging fails or feedback says the packaging fails. It reads the packaging strategy, product and segment records. It is held to the decision rights record. The marketing and sales agent performs it. It records the packaging strategy decision."
export const e3_3_7_2: Element = {
  id: "3.3.7.2", level: 4, parent: E3_3_7,
  pcf_id: 10179,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: PackagingStrategyDecision, words: "each package option" }, {
    of: proposed({ decision: PackagingStrategyDecision }, TEMPLATE_DRAFT),
    against: proposed([{ record: Segment }, { record: Product }], TEMPLATE_DRAFT),
    evidence: proposed({ decision: PackagingStrategyDecision }, TEMPLATE_DRAFT),
    found: proposed({ decision: PackagingStrategyDecision }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ decision: PackagingStrategyDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PackagingStrategyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PackagingStrategyDecision, place: "inside" },
    { record: Product, place: "inside" },
    { record: Segment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10180, name: "Execute packaging strategy"
// APQC PCF 8.0, element 10180, definition: "Implementing the final packaging. Put into action the packaging strategy in light of the insights accumulated from testing various options."
// Ours, printed from the slots below, name: "Put in place each change to a product's package"
// Ours, printed from the slots below, definition: "Put in place each change to a product's package, so that a product's package is altered on purpose, and what depended on the old way still works. What is altered is stated by the packaging strategy decision and a packaging on product request that activity 3.3.7.3 raises. Why it is made is stated by the packaging strategy decision. Whom and what it touches is stated by the product record. What could go wrong is stated by nothing, because no record says what could go wrong when a product gets a new package. How it is undone is stated by nothing, because no record says how the old package would be brought back. It is approved only by the decision rights record. That it took hold is shown by a packaging on product request that activity 3.3.7.3 raises. It starts when the packaging strategy decision is taken. It reads the packaging strategy and product records. It is held to the decision rights record. The marketing and sales agent performs it. It raises a packaging on product request."
export const e3_3_7_3: Element = {
  id: "3.3.7.3", level: 4, parent: E3_3_7,
  pcf_id: 10180,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.49), content: proposed("put in place", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: Product, words: "a product's package" }, {
    from_to: proposed([{ decision: PackagingStrategyDecision }, { request: PackagingOnProductRequest, raised_by: E3_3_7_3 }], TEMPLATE_DRAFT),
    reason: proposed({ decision: PackagingStrategyDecision }, TEMPLATE_DRAFT),
    touches: proposed({ record: Product }, TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what could go wrong when a product gets a new package" }, TEMPLATE_DRAFT),
    back: proposed({ none: "no record says how the old package would be brought back" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ request: PackagingOnProductRequest, raised_by: E3_3_7_3 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PackagingOnProductRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PackagingStrategyDecision, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10181, name: "Refine packaging"
// APQC PCF 8.0, element 10181, definition: "Fine-tuning the packaging that has been developed and tested using insights gleaned from feedback."
// Ours, printed from the slots below, name: "Make each change to a package that customers have already used"
// Ours, printed from the slots below, definition: "Make each change to a package that customers have already used, so that a package that customers have already used is altered on purpose, and what depended on the old way still works. What is altered is stated by the packaging strategy decision. Why it is made is stated by the support case record. Whom and what it touches is stated by the product record. What could go wrong is stated by nothing, because no record says what could go wrong when a known package is altered. How it is undone is stated by the packaging strategy decision. It is approved only by the decision rights record. That it took hold is shown by the support case record. It starts when a product is added, a test says the packaging fails or feedback says the packaging fails. It reads the packaging strategy and support case records. It is held to the decision rights record. The founder performs it. It records the packaging strategy decision."
export const e3_3_7_4: Element = {
  id: "3.3.7.4", level: 4, parent: E3_3_7,
  pcf_id: 10181,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: Product, words: "a package that customers have already used" }, {
    from_to: proposed({ decision: PackagingStrategyDecision }, TEMPLATE_DRAFT),
    reason: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    touches: proposed({ record: Product }, TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what could go wrong when a known package is altered" }, TEMPLATE_DRAFT),
    back: proposed({ decision: PackagingStrategyDecision }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PackagingStrategyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PackagingStrategyDecision, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E3_3_7 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
