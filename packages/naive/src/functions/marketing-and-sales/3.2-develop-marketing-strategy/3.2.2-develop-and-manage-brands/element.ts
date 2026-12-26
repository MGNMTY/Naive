import { BUSINESS } from "../../../../core/element-id.ts";
import { E3, E3_2, E3_2_2_4 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { DesignTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { BrandPerformance, BrandPerformanceComputation, MarketingAndSalesAgent, StakeholderProfile, TypefaceAndImageLicencesControl, ValuesChanged } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Competitor } from "../../../../records/types/competitor.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Interaction } from "../../../../records/types/interaction.record.ts";
import { MarketingBrand } from "../../../../records/types/marketing-brand.record.ts";
import { MarketingDesignSystem } from "../../../../records/types/marketing-design-system.record.ts";
import { MarketingMessage } from "../../../../records/types/marketing-message.record.ts";
import { Mission } from "../../../../records/types/mission.record.ts";
import { PublicationPolicy } from "../../../../records/types/publication-policy.record.ts";
import { Segment } from "../../../../records/types/segment.record.ts";
import { Values } from "../../../../records/types/values.record.ts";
import { Vision } from "../../../../records/types/vision.record.ts";

const MissionChanged = owed("mission-changed", "trigger", "an event with no module yet", "the mission changes");
const PrimarySegmentChanged = owed("primary-segment-changed", "trigger", "an event with no module yet", "a primary segment changes");
const MentionArrived = owed("mention-arrived", "trigger", "an event with no module yet", "a mention arrives");

// APQC PCF 8.0, element 11445, name: "Develop and manage brands"
// APQC PCF 8.0, element 11445, definition: "Defining and overseeing the positioning, value proposition, and governance of brands to ensure a consistent identity, clear differentiation, and alignment with overall marketing direction and business objectives across markets and offerings."
// Ours, printed from the slots below, name: "Develop and manage the design of the brand"
// Ours, printed from the slots below, definition: "Develop and manage the design of the brand, so that whoever makes the brand knows what to make, and it does what it is for once made. What it must do is stated by the marketing design system record. Its parts, and how they fit, are stated by the marketing brand record. How it behaves in use is stated by the marketing design system record. What it must stay within is stated by the publication policy record and the marketing brand record. Why this was chosen is stated by the marketing design system record. That it works is shown by brand performance, which activity 3.2.2.4 computes. It is approved only by the decision rights record. It starts when the mission changes, the values change, a primary segment changes or a mention arrives. It reads the mission, values, vision, stakeholder profile, segment, competitor, marketing message, interaction and marketing design system records. It is held to the publication policy and typeface and image licences records. The marketing and sales agent performs it. It writes the marketing brand, marketing design system, interaction and decision record records. It computes brand performance."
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
    { record: DecisionRecord, type: "stored", place: "inside" },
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
    { record: Interaction, place: "inside" },
    { record: MarketingDesignSystem, place: "inside" },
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
