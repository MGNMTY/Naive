// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E3_4, E3_4_2 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { AllianceProgramDecision } from "../../metamodel/owed-decisions.ts";
import { TradeCalendarDocument } from "../../metamodel/owed-documents.ts";
import { CustomerAccount, PartnerAgreement, Relationship } from "../../metamodel/owed-records.ts";
import { Founder, MarketingAndSalesAgent } from "../../metamodel/owed-roles.ts";
import { MajorCustomerNamed, PartnerChannelSelected } from "../../metamodel/owed-triggers.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { Campaign } from "../../../records/types/campaign.record.ts";
import { Channel } from "../../../records/types/channel.record.ts";
import { Competitor } from "../../../records/types/competitor.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { Segment } from "../../../records/types/segment.record.ts";

// APQC PCF 8.0, element 10130, name: "Develop sales partner/alliance relationships"
// APQC PCF 8.0, element 10130, definition: "Cultivating an alliance of partners by identifying, analyzing, negotiating, and managing partnerships with other economic agents."
export const e3_4_2: Element = {
  id: "3.4.2", level: 3, parent: E3_4,
  pcf_id: 10130,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.44), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: PartnerAgreement, type: "stored", place: "inside" },
    { record: Relationship, type: "stored", place: "inside" },
    { record: CustomerAccount, type: "stored", place: "inside" },
    { record: Campaign, type: "stored", place: "inside" },
    { record: AllianceProgramDecision, type: "stored", place: "inside" },
    { record: TradeCalendarDocument, type: "compiled", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Channel, place: "inside" },
    { record: Segment, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: Product, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Budget, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: PartnerChannelSelected },
    { kind: "event", ref: MajorCustomerNamed },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10138, name: "Identify alliance opportunities"
// APQC PCF 8.0, element 10138, definition: "Identifying collaboration opportunities for selling, marketing, and distributing the organization's products/services. Determine any scope for partnering with other economic agents, with synergies for the marketing, sales, and/or distribution of the organization's products/services. Identify alliance opportunities that target customer segments who would be interested."
export const e3_4_2_1: Element = {
  id: "3.4.2.1", level: 4, parent: E3_4_2,
  pcf_id: 10138,
  verb: { generic: hole("not derived yet"), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Relationship, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Channel, place: "inside" },
    { record: Segment, place: "inside" },
    { record: Product, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10139, name: "Design alliance programs and methods for selecting and managing relationships"
// APQC PCF 8.0, element 10139, definition: "Creating the frameworks needed to select alliance partners, and maintaining relationships with them. Create a framework for structured programs that can receive and support multiple alliances. Clearly outline the responsibilities and benefits of the alliance partners. Create frameworks for selecting the right alliance partners, and maintain a relationship with them. Create or repurpose teams of relationship managers and outline a methodology for selecting alliance partners."
export const e3_4_2_2: Element = {
  id: "3.4.2.2", level: 4, parent: E3_4_2,
  pcf_id: 10139,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("design", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: AllianceProgramDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Channel, place: "inside" },
    { record: Segment, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E3_4_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to select alliance partners", DEFINITION_CUE, 0.73, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10140, name: "Select alliances"
// APQC PCF 8.0, element 10140, definition: "Choosing alliance partners using the selected programs and methodology. Select the most feasible and profitable alliance partners, based on Design alliance programs and methods for selecting and managing relationships [10139] and through a careful scrutiny of the potential alliance."
export const e3_4_2_3: Element = {
  id: "3.4.2.3", level: 4, parent: E3_4_2,
  pcf_id: 10140,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("select", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Relationship, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: AllianceProgramDecision, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11465, name: "Develop customer trade strategy and customer objectives/targets"
// APQC PCF 8.0, element 11465, definition: "Implementing category management strategies for customers through the use of consumer insights and understanding of customer specifics. Develop consumer and channel insights. Establish long term strategies, objectives and targets across the brand."
export const e3_4_2_4: Element = {
  id: "3.4.2.4", level: 4, parent: E3_4_2,
  pcf_id: 11465,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: CustomerAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: Segment, place: "inside" },
    { record: Channel, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11521, name: "Define trade programs and funding options"
// APQC PCF 8.0, element 11521, definition: "Establishing business-to-business marketing campaigns and financial incentives for wholesalers, dealers, distributors and other intermediaries that the company uses to distribute its products or services."
export const e3_4_2_5: Element = {
  id: "3.4.2.5", level: 4, parent: E3_4_2,
  pcf_id: 11521,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Campaign, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Budget, place: "inside" },
    { record: Channel, place: "inside" },
    { record: Product, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11466, name: "Conduct planning activities for major trade customers"
// APQC PCF 8.0, element 11466, definition: "Arranging meetings with trade partners to coordinate logistics, manage critical resources, resolve bottlenecks, and schedule urgent or time-sensitive matters."
export const e3_4_2_6: Element = {
  id: "3.4.2.6", level: 4, parent: E3_4_2,
  pcf_id: 11466,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("conduct", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: CustomerAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: Campaign, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to coordinate logistics", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10141, name: "Develop partner and alliance management strategies"
// APQC PCF 8.0, element 10141, definition: "Designing strategies for effectively managing, identifying, and countering any possible issues from the alliance partnerships formed. Create a strategic road map for managing the partnerships forged through Design alliance programs and methods for selecting and managing relationships [10139]. Determine where the alliance partnerships are headed, possible problems or pushback from the partners, how these issues might be countered, how these alliance partnerships would evolve in the future, any other business cases where these partnerships might be deployed, etc."
export const e3_4_2_7: Element = {
  id: "3.4.2.7", level: 4, parent: E3_4_2,
  pcf_id: 10141,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: AllianceProgramDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E3_4_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10142, name: "Establish partner and alliance management goals"
// APQC PCF 8.0, element 10142, definition: "Setting targets for organizational achievement. This includes what the organization aims to achieve from and how it wishes to manage both the individual partners and the alliance as a whole. Set immediate through long-term goals including revenue targets, market penetration, footfall numbers, and geographical coverage."
export const e3_4_2_8: Element = {
  id: "3.4.2.8", level: 4, parent: E3_4_2,
  pcf_id: 10142,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: PartnerAgreement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: AllianceProgramDecision, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: Segment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 18629, name: "Establish partner and alliance agreements"
// APQC PCF 8.0, element 18629, definition: "Setting up strategic alliances with key trade partners and ratifying partnership agreements."
export const e3_4_2_9: Element = {
  id: "3.4.2.9", level: 4, parent: E3_4_2,
  pcf_id: 18629,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: PartnerAgreement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PartnerAgreement, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: AllianceProgramDecision, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PublicationPolicy, source: E3_4_2 },
    { ref: DecisionRights, source: E3_4_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11522, name: "Develop promotional and category management calendars (trade marketing calendars)"
// APQC PCF 8.0, element 11522, definition: "Combining scheduled promotional, category management and trade marketing events into unified timetables. Update the calendars. Register new events."
export const e3_4_2_10: Element = {
  id: "3.4.2.10", level: 4, parent: E3_4_2,
  pcf_id: 11522,
  verb: { generic: hole("not derived yet"), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: TradeCalendarDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Campaign, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11523, name: "Create strategic and tactical sales plans by customer"
// APQC PCF 8.0, element 11523, definition: "Establishing long term customer sales plans to assess current sales and to determine future sales objectives, strategies for achieving the goals, and available resources."
export const e3_4_2_11: Element = {
  id: "3.4.2.11", level: 4, parent: E3_4_2,
  pcf_id: 11523,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: CustomerAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to assess current sales and to determine future sales objectives , strategies for achieving the goals , and available resources", DEFINITION_CUE, 0.94),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11468, name: "Communicate planning information to customer teams"
// APQC PCF 8.0, element 11468, definition: "Sending invitations and distributing information about upcoming events to customer teams and other involved entities."
export const e3_4_2_12: Element = {
  id: "3.4.2.12", level: 4, parent: E3_4_2,
  pcf_id: 11468,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("communicate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: CustomerAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: TradeCalendarDocument, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E3_4_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
