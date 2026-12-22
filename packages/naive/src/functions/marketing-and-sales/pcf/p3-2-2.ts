// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E3, E3_2, E3_2_2 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { BrandPerformanceComputation } from "../../metamodel/owed-computations.ts";
import { TypefaceAndImageLicencesControl } from "../../metamodel/owed-controls.ts";
import { BrandPerformance, StakeholderProfile } from "../../metamodel/owed-records.ts";
import { MarketingAndSalesAgent } from "../../metamodel/owed-roles.ts";
import { MentionArrived, MissionChanged, PrimarySegmentChanged, ValuesChanged } from "../../metamodel/owed-triggers.ts";
import { Competitor } from "../../../records/types/competitor.record.ts";
import { Interaction } from "../../../records/types/interaction.record.ts";
import { MarketingBrand } from "../../../records/types/marketing-brand.record.ts";
import { MarketingDesignSystem } from "../../../records/types/marketing-design-system.record.ts";
import { MarketingMessage } from "../../../records/types/marketing-message.record.ts";
import { Mission } from "../../../records/types/mission.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Segment } from "../../../records/types/segment.record.ts";
import { Values } from "../../../records/types/values.record.ts";
import { Vision } from "../../../records/types/vision.record.ts";

// APQC PCF 8.0, element 11445, name: "Develop and manage brands"
// APQC PCF 8.0, element 11445, definition: "Defining and overseeing the positioning, value proposition, and governance of brands to ensure a consistent identity, clear differentiation, and alignment with overall marketing direction and business objectives across markets and offerings."
export const e3_2_2: Element = {
  id: "3.2.2", level: 3, parent: E3_2,
  pcf_id: 11445,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  conditions: hole("not derived yet"),
  purpose: proposed("ensure a consistent identity", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19640, name: "Conduct brand level social sentiment analysis"
// APQC PCF 8.0, element 19640, definition: "Analyzing external social and digital feedback related to brands to assess public perception, sentiment trends, and emerging reputation risks or opportunities, and to inform brand positioning and management decisions."
export const e3_2_2_1: Element = {
  id: "3.2.2.1", level: 4, parent: E3_2_2,
  pcf_id: 19640,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.48), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Interaction, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: MarketingBrand, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to assess public perception , sentiment trends", DEFINITION_CUE, 0.94),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11446, name: "Develop marketing strategy for new and existing brands"
// APQC PCF 8.0, element 11446, definition: "Defining brand-specific marketing direction, priorities, and strategic choices to support brand introduction, growth, positioning, and ongoing performance within the broader marketing strategy."
export const e3_2_2_2: Element = {
  id: "3.2.2.2", level: 4, parent: E3_2_2,
  pcf_id: 11446,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: MarketingDesignSystem, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Mission, place: "inside" },
    { record: Values, place: "inside" },
    { record: Vision, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Segment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("support brand introduction", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11447, name: "Define brand equity position"
// APQC PCF 8.0, element 11447, definition: "Establishing the desired brand value, differentiation, and market perception relative to competitors and target audiences, including the attributes and associations the brand is intended to represent."
export const e3_2_2_3: Element = {
  id: "3.2.2.3", level: 4, parent: E3_2_2,
  pcf_id: 11447,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11448, name: "Assess brand performance management"
// APQC PCF 8.0, element 11448, definition: "Evaluating brand performance against defined objectives and expectations to inform brand positioning adjustments, investment decisions, and ongoing brand management actions."
export const e3_2_2_4: Element = {
  id: "3.2.2.4", level: 4, parent: E3_2_2,
  pcf_id: 11448,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: BrandPerformance, type: "computed", place: "inside", by: BrandPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MarketingDesignSystem, place: "inside" },
    { record: Interaction, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to inform brand positioning adjustments , investment decisions , and ongoing brand management actions", DEFINITION_CUE, 1),
  arrows: hole("not derived yet"),
};
