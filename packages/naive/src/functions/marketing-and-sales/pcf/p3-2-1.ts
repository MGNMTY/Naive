// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E3_1_2, E3_2, E3_2_1, E3_2_1_3, E3_2_2, E3_2_3, E3_3_8 } from "./handles.ts";
import { E1_2_3, E1_2_7, E1_4_1 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, PositioningTemplate } from "../../metamodel/head-nouns.ts";
import { Competitor } from "../../../records/types/competitor.record.ts";
import { MarketingBrand } from "../../../records/types/marketing-brand.record.ts";
import { MarketingMessage } from "../../../records/types/marketing-message.record.ts";
import { Mission } from "../../../records/types/mission.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Segment } from "../../../records/types/segment.record.ts";
import { ValidationFeedback } from "../../../records/types/validation-feedback.record.ts";
import { ValidationInterview } from "../../../records/types/validation-interview.record.ts";
import { ValidationProblem } from "../../../records/types/validation-problem.record.ts";
import { ValueProposition } from "../../../records/types/value-proposition.record.ts";
import { Vision } from "../../../records/types/vision.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const WordingLockControl = owed("wording-lock", "control", "a rule the function views name, with no module yet", "wording lock: only a person approves public words");
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");
const ValidationInterviewsRequest = owed("validation-interviews", "request", "a request kind with no module yet", "validation interviews");
const MarketingAndSalesAgent = owed("marketing-and-sales-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const MissionCommunicationRequested = owed("mission-communication-requested", "trigger", "a request with no module yet", "Strategy asks to communicate the mission");
const SegmentBecamePrimary = owed("segment-became-primary", "trigger", "an event with no module yet", "a segment becomes primary");
const ValuePropositionChanged = owed("value-proposition-changed", "trigger", "an event with no module yet", "the value proposition changes");
const VisionCommunicationRequested = owed("vision-communication-requested", "trigger", "a request with no module yet", "Strategy asks to communicate the vision");

// APQC PCF 8.0, element 11168, name: "Define offering and customer value proposition"
// APQC PCF 8.0, element 11168, definition: "Refine the attributes of organizational offerings to define their value proposition for the customer. Clearly define the suite of offerings in terms of the value delivered from the perspective of what the customer desires. Validate the benefits delivered to the customers against target market segments, using techniques such as minimum viable product. Position brands for the respective products/services, in line with their unique value proposition and aligned with customers’ needs."
// Ours, printed from the slots below, name: "Define the positioning of the business's offer"
// Ours, printed from the slots below, definition: "Define the positioning of the business's offer, so that the customers the business's offer is for know why to choose it over the alternatives. Which customers it speaks to is stated by the value proposition record and the segment record. The need it speaks to is stated by the validation problem record. What it promises them is stated by the value proposition record and the marketing message record. What they would choose otherwise is stated by the competitor record. Why they should believe it is stated by the value proposition record and the validation feedback record. How it is recognized is stated by the marketing brand record. It starts when a segment becomes primary, the value proposition changes, Strategy asks to communicate the vision or Strategy asks to communicate the mission. It reads the value proposition, mission, vision, segment, stakeholder profile, validation problem, validation interview, validation feedback, competitor and product records. It is held to the publication policy and wording lock: only a person approves public words records. The marketing and sales agent performs it. It writes the marketing message record. It raises a validation interviews request."
export const e3_2_1: Element = {
  id: "3.2.1", level: 3, parent: E3_2,
  pcf_id: 11168,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.62), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PositioningTemplate, { of: ValueProposition, words: "the business's offer" }, {
    for: proposed([{ record: ValueProposition }, { record: Segment }], TEMPLATE_DRAFT),
    need: proposed({ record: ValidationProblem }, TEMPLATE_DRAFT),
    promise: proposed([{ record: ValueProposition }, { record: MarketingMessage }], TEMPLATE_DRAFT),
    instead_of: proposed({ record: Competitor }, TEMPLATE_DRAFT),
    proof: proposed([{ record: ValueProposition }, { record: ValidationFeedback }], TEMPLATE_DRAFT),
    look: proposed({ record: MarketingBrand }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: MarketingMessage, type: "stored", place: "inside" },
    { record: ValidationInterviewsRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: Mission, place: "inside" },
    { record: Vision, place: "inside" },
    { record: Segment, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: ValidationProblem, place: "inside" },
    { record: ValidationInterview, place: "inside" },
    { record: ValidationFeedback, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: Product, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: WordingLockControl, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: SegmentBecamePrimary },
    { kind: "event", ref: ValuePropositionChanged },
    { kind: "request", ref: VisionCommunicationRequested },
    { kind: "request", ref: MissionCommunicationRequested },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to define their value proposition for the customer", DEFINITION_CUE, 0.91, ["grounded"]),
  arrows: proposed([{"to":E1_4_1,"kind":"input"},{"to":E3_2_2,"kind":"input"},{"to":E3_3_8,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E3_2_3,"kind":"input"},{"to":E1_2_3,"kind":"input"},{"to":E3_1_2,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 11169, name: "Define offering and positioning"
// APQC PCF 8.0, element 11169, definition: "Defining problem(s) that the organization's products/services solve for the customers, thereby determining how they are positioned in the market. Refine the product/service concepts from the perspective of customers. Succinctly outline the problem the organization's offerings solves for the customers, making a case for why the customer should buy a product or use a service. Define the offering's unique value."
// Ours, printed from the slots below, name: "Define the positioning of each single product"
// Ours, printed from the slots below, definition: "Define the positioning of each single product, so that the customers each single product is for know why to choose it over the alternatives. Which customers it speaks to is stated by the segment record. The need it speaks to is stated by the validation problem record. What it promises them is stated by the marketing message record. What they would choose otherwise is stated by the competitor record. Why they should believe it is stated by the value proposition record. How it is recognized is stated by the marketing brand record. It starts when a segment becomes primary, the value proposition changes, Strategy asks to communicate the vision or Strategy asks to communicate the mission. It reads the value proposition, product, segment, stakeholder profile, validation problem and competitor records. It is held to the publication policy and wording lock: only a person approves public words records. The marketing and sales agent performs it. It writes the marketing message record."
export const e3_2_1_1: Element = {
  id: "3.2.1.1", level: 4, parent: E3_2_1,
  pcf_id: 11169,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PositioningTemplate, { of: Product, words: "each single product" }, {
    for: proposed({ record: Segment }, TEMPLATE_DRAFT),
    need: proposed({ record: ValidationProblem }, TEMPLATE_DRAFT),
    promise: proposed({ record: MarketingMessage }, TEMPLATE_DRAFT),
    instead_of: proposed({ record: Competitor }, TEMPLATE_DRAFT),
    proof: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    look: proposed({ record: MarketingBrand }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MarketingMessage, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: Product, place: "inside" },
    { record: Segment, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: ValidationProblem, place: "inside" },
    { record: Competitor, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PublicationPolicy, source: E3_2_1 },
    { ref: WordingLockControl, source: E3_2_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11170, name: "Develop value proposition including brand positioning for target segments"
// APQC PCF 8.0, element 11170, definition: "Boosting the attractiveness of products/services to the targeted customers and creating a unique brand projection around these features. Identify and enhance those product/service features that reinforce the attractiveness of these offerings, for these segments of customers. Underscore the perceived value delivered to the customers by clearly specifying the relevance and desirability of these products/services. Once it has been clarified how the organization's offerings meet the customer's expectations or deliver specific benefits, position the brands around these benefits."
// Ours, printed from the slots below, name: "Develop the positioning of the brand in each target group"
// Ours, printed from the slots below, definition: "Develop the positioning of the brand in each target group, so that the customers the brand in each target group is for know why to choose it over the alternatives. Which customers it speaks to is stated by the segment record. The need it speaks to is stated by the stakeholder profile record. What it promises them is stated by the marketing message record and the value proposition record. What they would choose otherwise is stated by the competitor record. Why they should believe it is stated by the value proposition record and the marketing message record. How it is recognized is stated by the marketing brand record. It starts when a segment becomes primary, the value proposition changes, Strategy asks to communicate the vision or Strategy asks to communicate the mission. It reads the value proposition, segment, stakeholder profile, mission, vision, product and marketing message records. It is held to the publication policy and wording lock: only a person approves public words records. The marketing and sales agent performs it. It writes the marketing message record."
export const e3_2_1_2: Element = {
  id: "3.2.1.2", level: 4, parent: E3_2_1,
  pcf_id: 11170,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PositioningTemplate, { of: Segment, words: "the brand in each target group" }, {
    for: proposed({ record: Segment }, TEMPLATE_DRAFT),
    need: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    promise: proposed([{ record: MarketingMessage }, { record: ValueProposition }], TEMPLATE_DRAFT),
    instead_of: proposed({ record: Competitor }, TEMPLATE_DRAFT),
    proof: proposed([{ record: ValueProposition }, { record: MarketingMessage }], TEMPLATE_DRAFT),
    look: proposed({ record: MarketingBrand }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MarketingMessage, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: Segment, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Mission, place: "inside" },
    { record: Vision, place: "inside" },
    { record: Product, place: "inside" },
    { record: MarketingMessage, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PublicationPolicy, source: E3_2_1 },
    { ref: WordingLockControl, source: E3_2_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11171, name: "Validate value proposition with target segments"
// APQC PCF 8.0, element 11171, definition: "Validating the desirability of the perceived value delivered by the organization's offerings, to the targeted customer segment. Substantiate the value of the benefits accrued to the customers through the organization's offerings. Justify the value proposition in light of the targeted segments by gathering feedback (using teaser demonstrations, surveys, interviews, primary research studies, and customer case studies). Corroborate the benefits of the organization's offerings."
// Ours, printed from the slots below, name: "Carry out the assessment of the promise made to each target group"
// Ours, printed from the slots below, definition: "Carry out the assessment of the promise made to each target group, so that whether the promise made to each target group is good enough is known from evidence, and something is done about it. What is looked at is stated by the marketing message record. It is held against the stakeholder profile record. The evidence is stated by the validation interview record and the validation feedback record. What was found is stated by the marketing message record. Who judges is stated by nothing, because no record names who judges whether buyers want what is promised. What is done about it is stated by the marketing message record and a validation interviews request that activity 3.2.1.3 raises. It starts when a segment becomes primary, the value proposition changes, Strategy asks to communicate the vision or Strategy asks to communicate the mission. It reads the marketing message, segment, validation interview and validation feedback records. It is held to the publication policy and wording lock: only a person approves public words records. The marketing and sales agent performs it. It writes the marketing message record. It raises a validation interviews request."
export const e3_2_1_3: Element = {
  id: "3.2.1.3", level: 4, parent: E3_2_1,
  pcf_id: 11171,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: MarketingMessage, words: "the promise made to each target group" }, {
    of: proposed({ record: MarketingMessage }, TEMPLATE_DRAFT),
    against: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: ValidationInterview }, { record: ValidationFeedback }], TEMPLATE_DRAFT),
    found: proposed({ record: MarketingMessage }, TEMPLATE_DRAFT),
    by: proposed({ none: "no record names who judges whether buyers want what is promised" }, TEMPLATE_DRAFT),
    next: proposed([{ record: MarketingMessage }, { request: ValidationInterviewsRequest, raised_by: E3_2_1_3 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: MarketingMessage, type: "stored", place: "inside" },
    { record: ValidationInterviewsRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MarketingMessage, place: "inside" },
    { record: Segment, place: "inside" },
    { record: ValidationInterview, place: "inside" },
    { record: ValidationFeedback, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
