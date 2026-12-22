// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E8_5_5, E8_7, E8_7_5, E8_7_8 } from "./handles.ts";
import { E6_2_2 } from "../../customer-service/pcf/handles.ts";
import { E5_3_3, E5_3_4, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VERB_CLASS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { SupportDemandComputation } from "../../metamodel/owed-computations.ts";
import { EscalationDecision } from "../../metamodel/owed-decisions.ts";
import { SupportDemand } from "../../metamodel/owed-records.ts";
import { KnowledgeArticleRequest } from "../../metamodel/owed-requests.ts";
import { Founder, ItAgent } from "../../metamodel/owed-roles.ts";
import { PeriodEnded, SupportCaseMayHaveRunLong } from "../../metamodel/owed-triggers.ts";
import { Bug } from "../../../records/types/bug.record.ts";
import { Incident } from "../../../records/types/incident.record.ts";
import { Postmortem } from "../../../records/types/postmortem.record.ts";
import { ServiceRequest } from "../../../records/types/service-request.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 20895, name: "Define service support planning"
// APQC PCF 8.0, element 20895, definition: "Develop strategies and methodologies to provide service support. Examine service levels, support complexity, stakeholder requirements to offer service support."
export const e8_7_5: Element = {
  id: "8.7.5", level: 3, parent: E8_7,
  pcf_id: 20895,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: SupportDemand, type: "computed", place: "inside", by: SupportDemandComputation },
    { record: Incident, type: "stored", place: "inside" },
    { record: EscalationDecision, type: "stored", place: "inside" },
    { record: KnowledgeArticleRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: Bug, place: "inside" },
    { record: ServiceRequest, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Postmortem, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: PeriodEnded },
    { kind: "schedule", ref: SupportCaseMayHaveRunLong },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("to offer service support", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: proposed([{"to":E5_3_3,"kind":"control"},{"to":E8_5_5,"kind":"control"},{"to":E8_7_8,"kind":"control"},{"to":E6_2_2,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E5_3_4,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20896, name: "Understand IT support demand patterns"
// APQC PCF 8.0, element 20896, definition: "Evaluate criticality catered by the IT support and expectations to resolve raised or identified issues. Determine the usual requests received for IT support for each area of IT operations. Ensure resolution to every identified or reported issue within specified SLAs."
export const e8_7_5_1: Element = {
  id: "8.7.5.1", level: 4, parent: E8_7_5,
  pcf_id: 20896,
  verb: { generic: hole("not derived yet"), content: proposed("understand", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SupportDemand, type: "computed", place: "inside", by: SupportDemandComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: ServiceRequest, place: "inside" },
    { record: Bug, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20897, name: "Determine required support resource levels, responsibilities, and capabilities"
// APQC PCF 8.0, element 20897, definition: "Determining levels of required support resources along with their responsibilities, and capabilities to resolve IT issues. Evaluate and ensure that support resources are fulfilling their responsibilities n a timely manner."
export const e8_7_5_2: Element = {
  id: "8.7.5.2", level: 4, parent: E8_7_5,
  pcf_id: 20897,
  verb: { generic: hole("not derived yet"), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("the design says a request to Human capital for support people, and the process lists only the knowledge article request"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([
    { record: SupportDemand, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20898, name: "Maintain service support knowledge repository"
// APQC PCF 8.0, element 20898, definition: "Create and maintain service support knowledge repository. Store, maintain, access, revise, and use knowledge for IT services. Review knowledge trends and implement knowledge transfer methodologies for competitive advantage."
export const e8_7_5_3: Element = {
  id: "8.7.5.3", level: 4, parent: E8_7_5,
  pcf_id: 20898,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: KnowledgeArticleRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: ServiceRequest, place: "inside" },
    { record: Postmortem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20943, name: "Maintain service support learning"
// APQC PCF 8.0, element 20943, definition: "Maintaining and transfer of knowledge towards service support with the change/upgrade in technology over a stipulated period. Ensure IT staff is well trained and tested on the new learning of service support."
export const e8_7_5_4: Element = {
  id: "8.7.5.4", level: 4, parent: E8_7_5,
  pcf_id: 20943,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.64), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("the design says requests to Human capital for support learning, and the process lists only the knowledge article request"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([
    { record: Postmortem, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20899, name: "Communicate service support needs"
// APQC PCF 8.0, element 20899, definition: "Conveying service support needs within the organization, with the objective of providing required support services. Define processes and procedures needed to support users of IT services and solutions. Convey these procedures to appropriate governing authority."
export const e8_7_5_5: Element = {
  id: "8.7.5.5", level: 4, parent: E8_7_5,
  pcf_id: 20899,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.68), content: proposed("communicate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SupportDemand, type: "computed", place: "inside", by: SupportDemandComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportDemand, place: "inside" },
    { record: SupportPolicy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("support users of IT services", DEFINITION_CUE, 0.87, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20900, name: "Define IT escalation mechanisms"
// APQC PCF 8.0, element 20900, definition: "Determining mechanisms to report for a higher degree of decision making depending on the criticality of IT escalations. Define the processes and procedures needed to follow for IT escalation at different levels. Convey the mechanisms within the organization."
export const e8_7_5_6: Element = {
  id: "8.7.5.6", level: 4, parent: E8_7_5,
  pcf_id: 20900,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: EscalationDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportPolicy, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Postmortem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20901, name: "Manage IT service support resources"
// APQC PCF 8.0, element 20901, definition: "Managing resources required for administration of IT service support. Establish sources that will make use of e-mail, live support software online, or a tool where users can log a call or incident in order to retrieve IT support."
export const e8_7_5_7: Element = {
  id: "8.7.5.7", level: 4, parent: E8_7_5,
  pcf_id: 20901,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SupportDemand, type: "computed", place: "inside", by: SupportDemandComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportDemand, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20902, name: "Coordinate with external support providers"
// APQC PCF 8.0, element 20902, definition: "Developing a strategy that will make use of multiple resources to coordinate with external support providers in order to make the support services work more smoother."
export const e8_7_5_8: Element = {
  id: "8.7.5.8", level: 4, parent: E8_7_5,
  pcf_id: 20902,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("coordinate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Incident, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Supplier, place: "inside" },
    { record: Incident, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20903, name: "Triage IT service delivery incidents"
// APQC PCF 8.0, element 20903, definition: "Sorting the incidents of IT service delivery in certain order so that the services could be delivered based on the criticality."
export const e8_7_5_9: Element = {
  id: "8.7.5.9", level: 4, parent: E8_7_5,
  pcf_id: 20903,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.64), content: proposed("triage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Incident, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: ServiceRequest, place: "inside" },
    { record: Bug, place: "inside" },
    { record: SupportPolicy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20904, name: "Monitor IT service support performance"
// APQC PCF 8.0, element 20904, definition: "Defining methodology and frequency of assessment for measuring and monitoring performance of various processes and activities of IT service support against standard set goals."
export const e8_7_5_10: Element = {
  id: "8.7.5.10", level: 4, parent: E8_7_5,
  pcf_id: 20904,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.45), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SupportDemand, type: "computed", place: "inside", by: SupportDemandComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: ServiceRequest, place: "inside" },
    { record: SupportPolicy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
