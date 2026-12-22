// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E3, E3_2, E3_2_4, E3_2_4_7 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { MarketingMatrixControl } from "../../metamodel/owed-controls.ts";
import { ExecutionRoadmapDocument } from "../../metamodel/owed-documents.ts";
import { ChannelPerformance, CustomerExperienceStrategy, StakeholderProfile } from "../../metamodel/owed-records.ts";
import { ChannelCapabilityRequest } from "../../metamodel/owed-requests.ts";
import { Founder, MarketingAndSalesAgent } from "../../metamodel/owed-roles.ts";
import { ChannelPerformanceCrossedLine, SegmentBecamePrimary } from "../../metamodel/owed-triggers.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { Channel } from "../../../records/types/channel.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { Constraints } from "../../../records/types/constraints.record.ts";
import { CustomerJourney } from "../../../records/types/customer-journey.record.ts";
import { MarketingMessage } from "../../../records/types/marketing-message.record.ts";
import { MarketingSitemap } from "../../../records/types/marketing-sitemap.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Segment } from "../../../records/types/segment.record.ts";

// APQC PCF 8.0, element 20000, name: "Define and manage channel strategy"
// APQC PCF 8.0, element 20000, definition: "Establishing all the activities needed to identify the appropriate channels to market to different customer segments as defined in Determine target segments [10117]. This involves finding channel partners, ensuring that the channels align with organizational strategy for each segment, and the final channel selection process."
export const e3_2_4: Element = {
  id: "3.2.4", level: 3, parent: E3_2,
  pcf_id: 20000,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.53), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Channel, type: "stored", place: "inside" },
    { record: CustomerJourney, type: "stored", place: "inside" },
    { record: MarketingSitemap, type: "stored", place: "inside" },
    { record: ExecutionRoadmapDocument, type: "compiled", place: "inside" },
    { record: ChannelCapabilityRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Segment, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: CustomerExperienceStrategy, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Connection, place: "inside" },
    { record: MarketingMessage, place: "inside" },
    { record: ChannelPerformance, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: MarketingMatrixControl, source: E3 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: SegmentBecamePrimary },
    { kind: "event", ref: ChannelPerformanceCrossedLine },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("to identify the appropriate channels to market to different customer segments as defined in Determine target segments", DEFINITION_CUE, 0.77, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20001, name: "Determine channels to be supported"
// APQC PCF 8.0, element 20001, definition: "Deciding which distributors, wholesalers and retailers the company will use to promote its offerings and to distribute its products and services to the target market. Narrowing down which intermediaries the company will use will affect retail prices of individual products, and should therefore be included in the pricing analysis."
export const e3_2_4_1: Element = {
  id: "3.2.4.1", level: 4, parent: E3_2_4,
  pcf_id: 20001,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Channel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Segment, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to promote its offerings and to distribute its products and services to the target market", DEFINITION_CUE, 0.94, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20002, name: "Establish channel objectives"
// APQC PCF 8.0, element 20002, definition: "Identifying the role that each chosen marketing channels plays in the larger distribution network with respect to the organizational marketing strategy. Determine intermediary costs for shipping, handling, transporting, warehousing, insurance and marketing that incur and accumulate in the distribution channel."
export const e3_2_4_2: Element = {
  id: "3.2.4.2", level: 4, parent: E3_2_4,
  pcf_id: 20002,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Channel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Channel, place: "inside" },
    { record: ChannelPerformance, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10127, name: "Determine channel role and fit with target segments"
// APQC PCF 8.0, element 10127, definition: "Analyze the various channels for their relevance to the targeted segments. Identify the channel that can effectively market to the targeted customers in regard to the drives, desires, and characteristics of these populations, their uptake, extent of engagement, frequency of use, and effectiveness in communicating."
export const e3_2_4_3: Element = {
  id: "3.2.4.3", level: 4, parent: E3_2_4,
  pcf_id: 10127,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Channel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Channel, place: "inside" },
    { record: Segment, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10128, name: "Select channels for target segments"
// APQC PCF 8.0, element 10128, definition: "Choose the most pertinent marketing channel for the targeted segments (based on Determine channel fit with target segments [10127])."
export const e3_2_4_4: Element = {
  id: "3.2.4.4", level: 4, parent: E3_2_4,
  pcf_id: 10128,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("select", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Channel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Channel, place: "inside" },
    { record: Segment, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20003, name: "Identify required channel capabilities"
// APQC PCF 8.0, element 20003, definition: "Determining the maximum output rate required from a distribution channel to optimally market and deliver the products and services the company offers or would like to offer. Ideally, a channel should be able to adapt to a certain degree of variability in the demand for the offerings, and able scale up if needed."
export const e3_2_4_5: Element = {
  id: "3.2.4.5", level: 4, parent: E3_2_4,
  pcf_id: 20003,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ChannelCapabilityRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Channel, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10126, name: "Evaluate channel attributes and potential partners"
// APQC PCF 8.0, element 10126, definition: "Assessing the attributes of all marketing channels, and evaluating the key partners in those channels. Closely examine the various characteristics of all available marketing channels such as the cost of using them, durability of impact, applicability to the organization's products/services, turn-around time, involvement of middlemen, and conversion rate. Analyze key partners in the marketing channels including those who have been associated with the organization; evaluate their capabilities, the scale and scope of their operations, quality of support provided, etc."
export const e3_2_4_6: Element = {
  id: "3.2.4.6", level: 4, parent: E3_2_4,
  pcf_id: 10126,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Channel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Channel, place: "inside" },
    { record: ChannelPerformance, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20004, name: "Orchestrate seamless customer experience across supported channels"
// APQC PCF 8.0, element 20004, definition: "Coordinating marketing and distribution efforts across different channels that integrate well with each other, are in conformance with company values, visual identity and branding, and offer uniform customer service experience that drives customer loyalty and repeat business."
export const e3_2_4_7: Element = {
  id: "3.2.4.7", level: 4, parent: E3_2_4,
  pcf_id: 20004,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("orchestrate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: CustomerJourney, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Channel, place: "inside" },
    { record: Segment, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: CustomerExperienceStrategy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16590, name: "Define omni-channel strategy"
// APQC PCF 8.0, element 16590, definition: "Devising a strategy to market company's products or services seamlessly through all or most channels that are in widespread use among the target market. This may mean cross-channel access to customer preferences and purchasing history to accept returned merchandise, provide refunds, resolve payment issues or to provide technical support."
export const e3_2_4_7_1: Element = {
  id: "3.2.4.7.1", level: 5, parent: E3_2_4_7,
  pcf_id: 16590,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: CustomerJourney, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Channel, place: "inside" },
    { record: Segment, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: CustomerExperienceStrategy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16591, name: "Define omni-channel requirements"
// APQC PCF 8.0, element 16591, definition: "Identifying necessary preconditions that a channel should fulfill in order to be included as one of the adopted channels, such as required throughput capacities, service capabilities, competitive pricing, and alignment with organizational marketing strategies."
export const e3_2_4_7_2: Element = {
  id: "3.2.4.7.2", level: 5, parent: E3_2_4_7,
  pcf_id: 16591,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.67), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: CustomerJourney, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerJourney, place: "inside" },
    { record: Channel, place: "inside" },
    { record: CustomerExperienceStrategy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16592, name: "Develop omni-channel policies and procedures"
// APQC PCF 8.0, element 16592, definition: "Determining the detailed policies and procedures that each of the channels needs to follow in order to conform to the organizational marketing strategy and to provide seamless customer service experience."
export const e3_2_4_7_3: Element = {
  id: "3.2.4.7.3", level: 5, parent: E3_2_4_7,
  pcf_id: 16592,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: CustomerJourney, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerJourney, place: "inside" },
    { record: Channel, place: "inside" },
    { record: CustomerExperienceStrategy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20005, name: "Develop and manage execution roadmap"
// APQC PCF 8.0, element 20005, definition: "Determining the actions that need to be taken for successful multichannel marketing, the ordering, timing and dependencies of the steps, and the governance mechanism for reviewing and changing the protocol, if needed."
export const e3_2_4_8: Element = {
  id: "3.2.4.8", level: 4, parent: E3_2_4,
  pcf_id: 20005,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ExecutionRoadmapDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Channel, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to be taken for successful multichannel marketing", DEFINITION_CUE, 0.92, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11458, name: "Define and manage channel/store format strategy"
// APQC PCF 8.0, element 11458, definition: "Establishing and overseeing the strategic role, structure, and positioning of marketing channels and customer engagement formats, including how they are used to reach target audiences, deliver brand experiences, and support overall marketing objectives."
export const e3_2_4_9: Element = {
  id: "3.2.4.9", level: 4, parent: E3_2_4,
  pcf_id: 11458,
  verb: { generic: hole("not derived yet"), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: MarketingSitemap, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerJourney, place: "inside" },
    { record: Segment, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: MarketingMessage, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PublicationPolicy, source: E3_2_4 },
    { ref: MarketingMatrixControl, source: E3_2_4 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to reach target audiences", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};
