// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E8_3, E8_3_3, E8_3_8, E8_5_3, E8_6_1, E8_6_2, E8_6_5, E8_7_6, E8_7_7, E8_7_8 } from "./handles.ts";
import { E13_6_4 } from "../../capabilities/pcf/handles.ts";
import { E2_1_4, E2_3_1, E2_3_3 } from "../../products/pcf/handles.ts";
import { E5_3_2, E5_3_3, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { ItThreatAssessmentComputation } from "../../metamodel/owed-computations.ts";
import { RiskReportingDecision } from "../../metamodel/owed-decisions.ts";
import { ItThreatAssessment } from "../../metamodel/owed-records.ts";
import { TrainingRequest } from "../../metamodel/owed-requests.ts";
import { Founder, ItAgent } from "../../metamodel/owed-roles.ts";
import { ConnectionAdded, ObligationAdded, QuarterlyReviewDue, ThreatIdentified } from "../../metamodel/owed-triggers.ts";
import { ConfigurationItem } from "../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { Control } from "../../../records/types/control.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 20721, name: "Control IT risk, compliance, and security"
// APQC PCF 8.0, element 20721, definition: "Ensuring effective control over IT and cybersecurity risks, compliance obligations, and security measures. Formulate and execute guidelines in line with regulatory bodies and organizational security objectives. Implement proactive measures such as threat intelligence, vulnerability management, and OT-specific controls to safeguard the organization’s IT and OT environments. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI)."
export const e8_3_3: Element = {
  id: "8.3.3", level: 3, parent: E8_3,
  pcf_id: 20721,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.57), content: proposed("control", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: ItThreatAssessment, type: "computed", place: "inside", by: ItThreatAssessmentComputation },
    { record: Policy, type: "stored", place: "inside" },
    { record: Control, type: "stored", place: "inside" },
    { record: TrainingRequest, type: "stored", place: "inside" },
    { record: RiskReportingDecision, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Policy, place: "inside" },
    { record: Control, place: "inside" },
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Permission, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ObligationAdded },
    { kind: "event", ref: ThreatIdentified },
    { kind: "event", ref: ConnectionAdded },
    { kind: "schedule", ref: QuarterlyReviewDue },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E8_3_8,"kind":"control"},{"to":E8_6_5,"kind":"control"},{"to":E2_1_4,"kind":"control"},{"to":E5_3_3,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E8_5_3,"kind":"control"},{"to":E8_6_1,"kind":"control"},{"to":E8_6_2,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E8_7_8,"kind":"control"},{"to":E13_6_4,"kind":"control"},{"to":E2_3_1,"kind":"control"},{"to":E2_3_3,"kind":"control"},{"to":E5_3_2,"kind":"control"},{"to":E8_7_7,"kind":"control"}], PAIRWISE_ARROWS, 0.97),
};

// APQC PCF 8.0, element 20722, name: "Evaluate enterprise regulatory and compliance obligations"
// APQC PCF 8.0, element 20722, definition: "Evaluation of dynamic, strategic, and integrated approach to manage regulatory requirements and compliance obligations."
export const e8_3_3_1: Element = {
  id: "8.3.3.1", level: 4, parent: E8_3_3,
  pcf_id: 20722,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.54), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ItThreatAssessment, type: "computed", place: "inside", by: ItThreatAssessmentComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Policy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to manage regulatory requirements and compliance obligations", DEFINITION_CUE, 0.86, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20723, name: "Analyze IT security threat impact"
// APQC PCF 8.0, element 20723, definition: "Analyzing the impact of threats to critical IT assets across different departments and functions in the organization in terms of quantifiable results."
export const e8_3_3_2: Element = {
  id: "8.3.3.2", level: 4, parent: E8_3_3,
  pcf_id: 20723,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ItThreatAssessment, type: "computed", place: "inside", by: ItThreatAssessmentComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20724, name: "Create and maintain IT compliance requirements"
// APQC PCF 8.0, element 20724, definition: "Develop and maintain IT compliance standards. Maintaining requirements set forth by such directives as GRCP, PMI RMP, CGRC, CGEIT, CRMA."
export const e8_3_3_3: Element = {
  id: "8.3.3.3", level: 4, parent: E8_3_3,
  pcf_id: 20724,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Control, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Policy, place: "inside" },
    { record: Control, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20942, name: "Create and maintain IT security policies, standards, and procedures"
// APQC PCF 8.0, element 20942, definition: "Develop and maintain an architecture for securing and ensuring the privacy of data flows throughout the organization. Create, test, evaluate, and implement IT security policies to ensure the safe use of IT services and solutions."
export const e8_3_3_4: Element = {
  id: "8.3.3.4", level: 4, parent: E8_3_3,
  pcf_id: 20942,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Policy, place: "inside" },
    { record: ItThreatAssessment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_3_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure the safe use of IT services", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20725, name: "Develop and deploy risk management training"
// APQC PCF 8.0, element 20725, definition: "Develop and implement training in regard to managing IT risks, understanding criticality, impact, and opportunities associated with business objectives."
export const e8_3_3_5: Element = {
  id: "8.3.3.5", level: 4, parent: E8_3_3,
  pcf_id: 20725,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: TrainingRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Policy, place: "inside" },
    { record: ItThreatAssessment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20726, name: "Establish risk reporting capabilities and responsibilities"
// APQC PCF 8.0, element 20726, definition: "Establishing processes to communicate IT risk to the organization."
export const e8_3_3_6: Element = {
  id: "8.3.3.6", level: 4, parent: E8_3_3,
  pcf_id: 20726,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: RiskReportingDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: ItThreatAssessment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_3_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to communicate IT risk to the organization", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20727, name: "Establish communication standards"
// APQC PCF 8.0, element 20727, definition: "Establishing standards for communications within the organization which creates the road map for successful understanding of strategic initiatives for both business units and information technology services."
export const e8_3_3_7: Element = {
  id: "8.3.3.7", level: 4, parent: E8_3_3,
  pcf_id: 20727,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: RiskReportingDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Policy, place: "inside" },
    { record: RiskReportingDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_3_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20728, name: "Conduct IT risk and threat assessments"
// APQC PCF 8.0, element 20728, definition: "Evaluate IT risk and threat assessments by way of IT assets, information security, and breach points within the organization."
export const e8_3_3_8: Element = {
  id: "8.3.3.8", level: 4, parent: E8_3_3,
  pcf_id: 20728,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("conduct", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ItThreatAssessment, type: "computed", place: "inside", by: ItThreatAssessmentComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Permission, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Control, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20729, name: "Monitor and manage IT activity risk"
// APQC PCF 8.0, element 20729, definition: "Monitoring and managing risks related to IT adoption within the organization."
export const e8_3_3_9: Element = {
  id: "8.3.3.9", level: 4, parent: E8_3_3,
  pcf_id: 20729,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ItThreatAssessment, type: "computed", place: "inside", by: ItThreatAssessmentComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Permission, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20730, name: "Identify, supervise and monitor IT risk mitigation measures"
// APQC PCF 8.0, element 20730, definition: "Identifying and supervising a blueprint of measures for managing risk in IT. Monitor actions to enhance opportunities and reduce threats to project objectives."
export const e8_3_3_10: Element = {
  id: "8.3.3.10", level: 4, parent: E8_3_3,
  pcf_id: 20730,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ItThreatAssessment, type: "computed", place: "inside", by: ItThreatAssessmentComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Control, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
