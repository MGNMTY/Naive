import { BUSINESS } from "../../../../core/element-id.ts";
import { E3_1_2, E3_2, E3_2_2, E3_2_3, E3_3_8 } from "../../handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { PositioningTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, MissionCommunicationRequested, SegmentBecamePrimary, StakeholderProfile, ValidationInterviewsRequest, VisionCommunicationRequested, WordingLockControl } from "../../../shared/owed.ts";
import { E1_2_3, E1_2_7, E1_4_1 } from "../../../strategy/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Competitor } from "../../../../records/types/competitor.record.ts";
import { MarketingBrand } from "../../../../records/types/marketing-brand.record.ts";
import { MarketingMessage } from "../../../../records/types/marketing-message.record.ts";
import { Mission } from "../../../../records/types/mission.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../../records/types/publication-policy.record.ts";
import { Segment } from "../../../../records/types/segment.record.ts";
import { ValidationFeedback } from "../../../../records/types/validation-feedback.record.ts";
import { ValidationInterview } from "../../../../records/types/validation-interview.record.ts";
import { ValidationProblem } from "../../../../records/types/validation-problem.record.ts";
import { ValueProposition } from "../../../../records/types/value-proposition.record.ts";
import { Vision } from "../../../../records/types/vision.record.ts";

const ValuePropositionChanged = owed("value-proposition-changed", "trigger", "an event with no module yet", "the value proposition changes");

// APQC PCF 8.0, element 11168, name: "Define offering and customer value proposition"
// APQC PCF 8.0, element 11168, definition: "Refine the attributes of organizational offerings to define their value proposition for the customer. Clearly define the suite of offerings in terms of the value delivered from the perspective of what the customer desires. Validate the benefits delivered to the customers against target market segments, using techniques such as minimum viable product. Position brands for the respective products/services, in line with their unique value proposition and aligned with customers’ needs."
// Ours, printed from the slots below, name: "Define the positioning of the business's offer"
// Ours, printed from the slots below, definition: "Define the positioning of the business's offer, so that the customers the business's offer is for know why to choose it over the alternatives. Which customers it speaks to is stated by the value proposition record and the segment record. The need it speaks to is stated by the validation problem record. What it promises them is stated by the value proposition record and the marketing message record. What they would choose otherwise is stated by the competitor record. Why they should believe it is stated by the value proposition record and the validation feedback record. How it is recognized is stated by the marketing brand record. It starts when a segment becomes primary, the value proposition changes, Strategy asks to communicate the vision or Strategy asks to communicate the mission. It reads the value proposition, mission, vision, segment, stakeholder profile, validation problem, validation interview, validation feedback, competitor and product records. It is held to the publication policy record and the rule that only a person approves public words. The marketing and sales agent performs it. It writes the marketing message record. It raises a validation interviews request."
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
