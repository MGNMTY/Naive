// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E6, E6_2, E6_2_2 } from "./handles.ts";
import { E13_7_3, E13_8_4 } from "../../capabilities/pcf/handles.ts";
import { E3_3_5 } from "../../marketing-and-sales/pcf/handles.ts";
import { E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { ConsentControl } from "../../metamodel/owed-controls.ts";
import { ReplyDocument } from "../../metamodel/owed-documents.ts";
import { HelpArticle, QuestionCluster, Relationship } from "../../metamodel/owed-records.ts";
import { FileBugRequest, OpenOpportunityRequest, RouteToOwnerRequest } from "../../metamodel/owed-requests.ts";
import { CustomerServiceAgent } from "../../metamodel/owed-roles.ts";
import { ClusterArticleApproved, CustomerRequestOpened } from "../../metamodel/owed-triggers.ts";
import { Activity } from "../../../records/types/activity.record.ts";
import { Bug } from "../../../records/types/bug.record.ts";
import { KnowledgeArticle } from "../../../records/types/knowledge-article.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Request } from "../../../records/types/request.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";

// APQC PCF 8.0, element 10388, name: "Manage customer service problems, requests, and inquiries"
// APQC PCF 8.0, element 10388, definition: "Handling the requests and inquiries from customers that seek information regarding the organization's products/services. Obtain the customer requests online and by phone. Direct these requests to higher-level representatives. Approve requests, and respond to customers."
export const e6_2_2: Element = {
  id: "6.2.2", level: 3, parent: E6_2,
  pcf_id: 10388,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: SupportCase, type: "stored", place: "inside" },
    { record: HelpArticle, type: "stored", place: "inside" },
    { record: ReplyDocument, type: "compiled", place: "inside" },
    { record: RouteToOwnerRequest, type: "stored", place: "inside" },
    { record: FileBugRequest, type: "stored", place: "inside" },
    { record: OpenOpportunityRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Request, place: "inside" },
    { record: Activity, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: Product, place: "inside" },
    { record: Bug, place: "inside" },
    { record: HelpArticle, place: "inside" },
    { record: KnowledgeArticle, place: "inside" },
    { record: QuestionCluster, place: "inside" },
    { record: Relationship, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: SupportPolicy, source: E6 },
    { ref: ConsentControl, source: BUSINESS },
    { ref: PublicationPolicy, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "request", ref: CustomerRequestOpened },
    { kind: "event", ref: ClusterArticleApproved },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E3_3_5,"kind":"input"},{"to":E5_4_2,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_8_4,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10394, name: "Receive customer problems, requests, and inquiries"
// APQC PCF 8.0, element 10394, definition: "Receiving requests for information from customers over multiple channels. Receive various requests and inquiries from customers regarding products/services. Accept these inquiries through channels such as email, telephone, online forms, text messages, social media, and in person. Supply dedicated equipment, systems, and personnel."
export const e6_2_2_1: Element = {
  id: "6.2.2.1", level: 4, parent: E6_2_2,
  pcf_id: 10394,
  verb: { generic: hole("not derived yet"), content: proposed("receive", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SupportCase, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Request, place: "inside" },
    { record: Activity, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "request", ref: CustomerRequestOpened }], CONTRACT_CHOICE),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 13482, name: "Analyze problems, requests, and inquiries"
// APQC PCF 8.0, element 13482, definition: "Analyzing various requests and inquiries from customers regarding products/services. Provide answers and offerings to satisfy the customer's needs."
export const e6_2_2_2: Element = {
  id: "6.2.2.2", level: 4, parent: E6_2_2,
  pcf_id: 13482,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.68), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SupportCase, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Activity, place: "inside" },
    { record: QuestionCluster, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: SupportPolicy, source: E6_2_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to satisfy the customer 's needs", DEFINITION_CUE, 1),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10395, name: "Resolve customer problems, requests, and inquiries"
// APQC PCF 8.0, element 10395, definition: "Routing customer inquiries in order to service them with the most apposite response. Direct customer inquires to the best suited personnel or system. Have a system or procedure capable of efficiently channeling these requests."
export const e6_2_2_3: Element = {
  id: "6.2.2.3", level: 4, parent: E6_2_2,
  pcf_id: 10395,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.55), content: proposed("resolve", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: SupportCase, type: "stored", place: "inside" },
    { record: RouteToOwnerRequest, type: "stored", place: "inside" },
    { record: FileBugRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Product, place: "inside" },
    { record: Bug, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: SupportPolicy, source: E6_2_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("service them with the most apposite response", DEFINITION_CUE, 0.86, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10396, name: "Respond to customer problems, requests, and inquiries"
// APQC PCF 8.0, element 10396, definition: "Responding to customer requests by email, conversation, interactive voice response, mail, etc. with the most appropriate reply. Instill a robust process to locate the right information for a solution to a customer's problem."
export const e6_2_2_4: Element = {
  id: "6.2.2.4", level: 4, parent: E6_2_2,
  pcf_id: 10396,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.46), content: proposed("respond", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: SupportCase, type: "stored", place: "inside" },
    { record: HelpArticle, type: "stored", place: "inside" },
    { record: ReplyDocument, type: "compiled", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Request, place: "inside" },
    { record: Activity, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: Product, place: "inside" },
    { record: HelpArticle, place: "inside" },
    { record: KnowledgeArticle, place: "inside" },
    { record: QuestionCluster, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: SupportPolicy, source: E6_2_2 },
    { ref: ConsentControl, source: E6_2_2 },
    { ref: PublicationPolicy, source: E6_2_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "event", ref: ClusterArticleApproved }], CONTRACT_CHOICE),
  conditions: hole("not derived yet"),
  purpose: proposed("to locate the right information for a solution to a customer 's problem", DEFINITION_CUE, 0.77),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16928, name: "Identify and capture upsell/cross-sell opportunities"
// APQC PCF 8.0, element 16928, definition: "Utilizing customer inquiries as opportunities to either provide a comparable service to the one in question, offer additional complimentary service, or suggest a service that is better than what was initially offered."
export const e6_2_2_5: Element = {
  id: "6.2.2.5", level: 4, parent: E6_2_2,
  pcf_id: 16928,
  verb: { generic: hole("not derived yet"), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SupportCase, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Activity, place: "inside" },
    { record: Product, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16937, name: "Deliver opportunity to sales team"
// APQC PCF 8.0, element 16937, definition: "Providing possible sales leads to the sales team in an effort to garner more business opportunities."
export const e6_2_2_6: Element = {
  id: "6.2.2.6", level: 4, parent: E6_2_2,
  pcf_id: 16937,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.54), content: proposed("deliver", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: OpenOpportunityRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
