// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E6, E6_2, E6_2_3, E6_5_5 } from "./handles.ts";
import { E13_7_3 } from "../../capabilities/pcf/handles.ts";
import { E3_3_5, E3_3_6 } from "../../marketing-and-sales/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { ComplaintAnalysisComputation } from "../../metamodel/owed-computations.ts";
import { InternationalComplaintsHandlingStandardControl } from "../../metamodel/owed-controls.ts";
import { RedressDecision } from "../../metamodel/owed-decisions.ts";
import { ReplyDocument } from "../../metamodel/owed-documents.ts";
import { ComplaintAnalysis, HelpArticle, Relationship } from "../../metamodel/owed-records.ts";
import { FileBugRequest, PayRedressRequest } from "../../metamodel/owed-requests.ts";
import { CustomerServiceAgent, Founder } from "../../metamodel/owed-roles.ts";
import { CaseReclassedAsComplaint, RequestClassedAsComplaint } from "../../metamodel/owed-triggers.ts";
import { Activity } from "../../../records/types/activity.record.ts";
import { Bug } from "../../../records/types/bug.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Request } from "../../../records/types/request.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";

// APQC PCF 8.0, element 10389, name: "Manage customer complaints"
// APQC PCF 8.0, element 10389, definition: "Obtaining customer complaints online or by phone. Direct these complaints to higher- level representatives as appropriate. Resolve them. Respond to customers."
export const e6_2_3: Element = {
  id: "6.2.3", level: 3, parent: E6_2,
  pcf_id: 10389,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.5), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: SupportCase, type: "stored", place: "inside" },
    { record: RedressDecision, type: "stored", place: "inside" },
    { record: ReplyDocument, type: "compiled", place: "inside" },
    { record: HelpArticle, type: "stored", place: "inside" },
    { record: ComplaintAnalysis, type: "computed", place: "inside", by: ComplaintAnalysisComputation },
    { record: PayRedressRequest, type: "stored", place: "inside" },
    { record: FileBugRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Request, place: "inside" },
    { record: Activity, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: Product, place: "inside" },
    { record: Bug, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
    { record: HelpArticle, place: "inside" },
    { record: Relationship, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: SupportPolicy, source: E6 },
    { ref: DecisionRights, source: BUSINESS },
    { ref: InternationalComplaintsHandlingStandardControl, source: E6 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: RequestClassedAsComplaint },
    { kind: "event", ref: CaseReclassedAsComplaint },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E3_3_5,"kind":"input"},{"to":E6_5_5,"kind":"input"},{"to":E3_3_6,"kind":"input"},{"to":E13_7_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10397, name: "Receive customer complaints"
// APQC PCF 8.0, element 10397, definition: "Receiving any complaints or grievances from customers for the organization's products/services. Receive objections, complaints, and criticism from customers regarding products/services through email, telephone, online forms, text messages, social media, in person, etc. Dedicate equipment, systems, and personnel."
export const e6_2_3_1: Element = {
  id: "6.2.3.1", level: 4, parent: E6_2_3,
  pcf_id: 10397,
  verb: { generic: hole("not derived yet"), content: proposed("receive", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SupportCase, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Request, place: "inside" },
    { record: Activity, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: InternationalComplaintsHandlingStandardControl, source: E6_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10398, name: "Route customer complaints"
// APQC PCF 8.0, element 10398, definition: "Routing any complaints or grievances received from customers in order to address them in the most appropriate manner. Direct complaints to the best suited personnel or system. Implement a system or procedure capable of efficiently channeling the various objections, complaints, and criticism from customers over the offerings provided by the organization."
export const e6_2_3_2: Element = {
  id: "6.2.3.2", level: 4, parent: E6_2_3,
  pcf_id: 10398,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.69), content: proposed("route", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: SupportCase, type: "stored", place: "inside" },
    { record: FileBugRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Product, place: "inside" },
    { record: Bug, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: SupportPolicy, source: E6_2_3 },
    { ref: InternationalComplaintsHandlingStandardControl, source: E6_2_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("customers in order to address them in the most appropriate manner", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10399, name: "Resolve customer complaints"
// APQC PCF 8.0, element 10399, definition: "Resolving any customer complaints that are deemed to be sound and reasonable. Redress any objections, grievances, and complaints received from customers regarding the offerings provided by the organization. Identify the legitimate complaints, where the situation needs to be appropriately corrected. Deploy personnel who can rectify the issue within a stipulated time frame."
export const e6_2_3_3: Element = {
  id: "6.2.3.3", level: 4, parent: E6_2_3,
  pcf_id: 10399,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.62), content: proposed("resolve", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: SupportCase, type: "stored", place: "inside" },
    { record: RedressDecision, type: "stored", place: "inside" },
    { record: PayRedressRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: Product, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: SupportPolicy, source: E6_2_3 },
    { ref: DecisionRights, source: E6_2_3 },
    { ref: InternationalComplaintsHandlingStandardControl, source: E6_2_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10400, name: "Respond to customer complaints"
// APQC PCF 8.0, element 10400, definition: "Responding to customer complaints including all activities necessitated to service any objections, complaints, or grievances with the most appropriate reply. Source the right information to formulate a response that eases the discomfort being experienced by the customer. (Closely coordinate with Resolve customer complaints [10399].)"
export const e6_2_3_4: Element = {
  id: "6.2.3.4", level: 4, parent: E6_2_3,
  pcf_id: 10400,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.48), content: proposed("respond", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: SupportCase, type: "stored", place: "inside" },
    { record: HelpArticle, type: "stored", place: "inside" },
    { record: ReplyDocument, type: "compiled", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: RedressDecision, place: "inside" },
    { record: Request, place: "inside" },
    { record: Activity, place: "inside" },
    { record: HelpArticle, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: SupportPolicy, source: E6_2_3 },
    { ref: InternationalComplaintsHandlingStandardControl, source: E6_2_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to formulate a response that eases the discomfort being experienced by the customer", DEFINITION_CUE, 0.96, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19072, name: "Analyze customer complaints and response/redressal"
// APQC PCF 8.0, element 19072, definition: "Analyzing complaint logs to provide input for continuous service improvement and customer profiling."
export const e6_2_3_5: Element = {
  id: "6.2.3.5", level: 4, parent: E6_2_3,
  pcf_id: 19072,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.39), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ComplaintAnalysis, type: "computed", place: "inside", by: ComplaintAnalysisComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: RedressDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: InternationalComplaintsHandlingStandardControl, source: E6_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to provide input for continuous service improvement and customer profiling", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: hole("not derived yet"),
};
