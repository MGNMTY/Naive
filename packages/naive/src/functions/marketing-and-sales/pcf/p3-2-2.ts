// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E3, E3_2, E3_2_2, E3_2_2_4 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { DesignTemplate, FeedbackTemplate, PerformanceTemplate, PositioningTemplate, StrategyTemplate } from "../../metamodel/head-nouns.ts";
import { Competitor } from "../../../records/types/competitor.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Interaction } from "../../../records/types/interaction.record.ts";
import { MarketingBrand } from "../../../records/types/marketing-brand.record.ts";
import { MarketingDesignSystem } from "../../../records/types/marketing-design-system.record.ts";
import { MarketingMessage } from "../../../records/types/marketing-message.record.ts";
import { Mission } from "../../../records/types/mission.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Segment } from "../../../records/types/segment.record.ts";
import { ValueProposition } from "../../../records/types/value-proposition.record.ts";
import { Values } from "../../../records/types/values.record.ts";
import { Vision } from "../../../records/types/vision.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const BrandPerformanceComputation = owed("brand-performance", "computation", "a computation with no module yet");
const TypefaceAndImageLicencesControl = owed("typeface-and-image-licences", "control", "a rule the function views name, with no module yet", "typeface and image licences");
const BrandPerformance = owed("brand-performance", "record-type", "a derived record type with no module yet");
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");
const MarketingAndSalesAgent = owed("marketing-and-sales-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const MentionArrived = owed("mention-arrived", "trigger", "an event with no module yet", "a mention arrives");
const MissionChanged = owed("mission-changed", "trigger", "an event with no module yet", "the mission changes");
const PrimarySegmentChanged = owed("primary-segment-changed", "trigger", "an event with no module yet", "a primary segment changes");
const ValuesChanged = owed("values-changed", "trigger", "an event with no module yet", "the values change");

// APQC PCF 8.0, element 11445, name: "Develop and manage brands"
// APQC PCF 8.0, element 11445, definition: "Defining and overseeing the positioning, value proposition, and governance of brands to ensure a consistent identity, clear differentiation, and alignment with overall marketing direction and business objectives across markets and offerings."
// Ours, printed from the slots below, name: "Develop and manage the design of the brand"
// Ours, printed from the slots below, definition: "Develop and manage the design of the brand, so that whoever makes the brand knows what to make, and it does what it is for once made. What it must do is stated by the marketing design system record. Its parts, and how they fit, are stated by the marketing brand record. How it behaves in use is stated by the marketing design system record. What it must stay within is stated by the publication policy record and the marketing brand record. Why this was chosen is stated by the marketing design system record. That it works is shown by brand performance, which activity 3.2.2.4 computes. It is approved only by the decision rights record. It starts when the mission changes, the values change, a primary segment changes or a mention arrives. It reads the mission, values, vision, stakeholder profile, segment, competitor and marketing message records. It is held to the publication policy and typeface and image licences records. The marketing and sales agent performs it. It writes the marketing brand, marketing design system and interaction records. It computes brand performance."
export const e3_2_2: Element = {
  id: "3.2.2", level: 3, parent: E3_2,
  pcf_id: 11445,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("develop and manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: MarketingBrand, words: "the brand" }, {
    does: proposed({ record: MarketingDesignSystem }, TEMPLATE_DRAFT),
    made_of: proposed({ record: MarketingBrand }, TEMPLATE_DRAFT),
    behaves: proposed({ record: MarketingDesignSystem }, TEMPLATE_DRAFT),
    limits: proposed([{ record: PublicationPolicy }, { record: MarketingBrand }], TEMPLATE_DRAFT),
    why: proposed({ record: MarketingDesignSystem }, TEMPLATE_DRAFT),
    shown_by: proposed({ computed: BrandPerformanceComputation, from: E3_2_2_4 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: MarketingBrand, type: "stored", place: "inside" },
    { record: MarketingDesignSystem, type: "stored", place: "inside" },
    { record: Interaction, type: "stored", place: "inside" },
    { record: BrandPerformance, type: "computed", place: "inside", by: BrandPerformanceComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Mission, place: "inside" },
    { record: Values, place: "inside" },
    { record: Vision, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Segment, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: MarketingMessage, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: TypefaceAndImageLicencesControl, source: E3 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: MissionChanged },
    { kind: "event", ref: ValuesChanged },
    { kind: "event", ref: PrimarySegmentChanged },
    { kind: "event", ref: MentionArrived },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure a consistent identity", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19640, name: "Conduct brand level social sentiment analysis"
// APQC PCF 8.0, element 19640, definition: "Analyzing external social and digital feedback related to brands to assess public perception, sentiment trends, and emerging reputation risks or opportunities, and to inform brand positioning and management decisions."
// Ours, printed from the slots below, name: "Read the feedback on the brand in public posts"
// Ours, printed from the slots below, definition: "Read the feedback on the brand in public posts, so that what people think of the brand in public posts changes what the business does next. Who gave it is stated by the interaction record. What it is about is stated by the interaction record. What they said is stated by the interaction record. What it adds up to is stated by brand performance, which activity 3.2.2.4 computes. What was done with it is stated by the marketing design system record. It starts when the mission changes, the values change, a primary segment changes or a mention arrives. It reads the marketing brand record. It is held to the publication policy and typeface and image licences records. The marketing and sales agent performs it. It writes the interaction record."
export const e3_2_2_1: Element = {
  id: "3.2.2.1", level: 4, parent: E3_2_2,
  pcf_id: 19640,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.48), content: proposed("read", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FeedbackTemplate, { of: MarketingBrand, words: "the brand in public posts" }, {
    from: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    about: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    says: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    means: proposed({ computed: BrandPerformanceComputation, from: E3_2_2_4 }, TEMPLATE_DRAFT),
    answer: proposed({ record: MarketingDesignSystem }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Interaction, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: MarketingBrand, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to assess public perception , sentiment trends", DEFINITION_CUE, 0.94),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11446, name: "Develop marketing strategy for new and existing brands"
// APQC PCF 8.0, element 11446, definition: "Defining brand-specific marketing direction, priorities, and strategic choices to support brand introduction, growth, positioning, and ongoing performance within the broader marketing strategy."
// Ours, printed from the slots below, name: "Develop the strategy for each new and existing brand"
// Ours, printed from the slots below, definition: "Develop the strategy for each new and existing brand, so that the separate choices about each new and existing brand pull the same way. The goal it serves is stated by the mission record and the vision record. What stands in the way is stated by nothing, because no record says what holds a brand back. The approach chosen is stated by the marketing design system record. What it chooses not to do is stated by the marketing design system record. Why it should work is stated by the marketing design system record and the stakeholder profile record. Whether it works is seen from brand performance, which activity 3.2.2.4 computes. It is settled, and changed, only by the decision rights record. It starts when the mission changes, the values change, a primary segment changes or a mention arrives. It reads the mission, values, vision, stakeholder profile and segment records. It is held to the publication policy and typeface and image licences records. The marketing and sales agent performs it. It writes the marketing design system record."
export const e3_2_2_2: Element = {
  id: "3.2.2.2", level: 4, parent: E3_2_2,
  pcf_id: 11446,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: MarketingDesignSystem, words: "each new and existing brand" }, {
    end: proposed([{ record: Mission }, { record: Vision }], TEMPLATE_DRAFT),
    obstacle: proposed({ none: "no record says what holds a brand back" }, TEMPLATE_DRAFT),
    approach: proposed({ record: MarketingDesignSystem }, TEMPLATE_DRAFT),
    gives_up: proposed({ record: MarketingDesignSystem }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: MarketingDesignSystem }, { record: StakeholderProfile }], TEMPLATE_DRAFT),
    progress: proposed({ computed: BrandPerformanceComputation, from: E3_2_2_4 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MarketingDesignSystem, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Mission, place: "inside" },
    { record: Values, place: "inside" },
    { record: Vision, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Segment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support brand introduction", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11447, name: "Define brand equity position"
// APQC PCF 8.0, element 11447, definition: "Establishing the desired brand value, differentiation, and market perception relative to competitors and target audiences, including the attributes and associations the brand is intended to represent."
// Ours, printed from the slots below, name: "Define the positioning of the brand as a whole"
// Ours, printed from the slots below, definition: "Define the positioning of the brand as a whole, so that the customers the brand as a whole is for know why to choose it over the alternatives. Which customers it speaks to is stated by the marketing design system record. The need it speaks to is stated by the stakeholder profile record. What it promises them is stated by the marketing message record and the values record. What they would choose otherwise is stated by the competitor record. Why they should believe it is stated by the value proposition record. How it is recognized is stated by the marketing brand record. It starts when the marketing design system record is written. It reads the marketing design system, values, stakeholder profile, competitor and marketing message records. It is held to the publication policy and typeface and image licences records. The marketing and sales agent performs it. It writes the marketing brand record."
export const e3_2_2_3: Element = {
  id: "3.2.2.3", level: 4, parent: E3_2_2,
  pcf_id: 11447,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PositioningTemplate, { of: MarketingBrand, words: "the brand as a whole" }, {
    for: proposed({ record: MarketingDesignSystem }, TEMPLATE_DRAFT),
    need: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    promise: proposed([{ record: MarketingMessage }, { record: Values }], TEMPLATE_DRAFT),
    instead_of: proposed({ record: Competitor }, TEMPLATE_DRAFT),
    proof: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    look: proposed({ record: MarketingBrand }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MarketingBrand, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MarketingDesignSystem, place: "inside" },
    { record: Values, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: MarketingMessage, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PublicationPolicy, source: E3_2_2 },
    { ref: TypefaceAndImageLicencesControl, source: E3_2_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11448, name: "Assess brand performance management"
// APQC PCF 8.0, element 11448, definition: "Evaluating brand performance against defined objectives and expectations to inform brand positioning adjustments, investment decisions, and ongoing brand management actions."
// Ours, printed from the slots below, name: "Evaluate the performance of the brand"
// Ours, printed from the slots below, definition: "Evaluate the performance of the brand, so that where the brand falls short is seen while there is still time to act. What was expected is stated by the marketing design system record. What happened is stated by the interaction record. How far apart the two are is brand performance, which activity 3.2.2.4 computes. Why they differ is stated by nothing, because no record says why the brand is seen as it is. What is done about it is stated by the marketing design system record. It starts when the marketing design system record is written or the interaction record is written. It reads the marketing design system and interaction records. It is held to the publication policy and typeface and image licences records. The marketing and sales agent performs it. It computes brand performance."
export const e3_2_2_4: Element = {
  id: "3.2.2.4", level: 4, parent: E3_2_2,
  pcf_id: 11448,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("evaluate", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: MarketingBrand, words: "the brand" }, {
    expected: proposed({ record: MarketingDesignSystem }, TEMPLATE_DRAFT),
    happened: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    gap: proposed({ computed: BrandPerformanceComputation, from: E3_2_2_4 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "no record says why the brand is seen as it is" }, TEMPLATE_DRAFT),
    answer: proposed({ record: MarketingDesignSystem }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BrandPerformance, type: "computed", place: "inside", by: BrandPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MarketingDesignSystem, place: "inside" },
    { record: Interaction, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to inform brand positioning adjustments , investment decisions , and ongoing brand management actions", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};
