// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E8_3, E8_3_5, E8_3_8, E8_6_5 } from "./handles.ts";
import { E13_6_4 } from "../../capabilities/pcf/handles.ts";
import { E9_8_2 } from "../../finance/pcf/handles.ts";
import { E2_1_4 } from "../../products/pcf/handles.ts";
import { E5_3_3 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { ItSecurityReviewComputation } from "../../metamodel/owed-computations.ts";
import { DataProtectionGovernanceDecision } from "../../metamodel/owed-decisions.ts";
import { ItSecurityReview } from "../../metamodel/owed-records.ts";
import { Founder, ItAgent } from "../../metamodel/owed-roles.ts";
import { ConnectionAdded, ItSecurityReviewDue, ObligationAdded } from "../../metamodel/owed-triggers.ts";
import { AccessGrant } from "../../../records/types/access-grant.record.ts";
import { ConfigurationItem } from "../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { Control } from "../../../records/types/control.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 20735, name: "Develop and manage IT security, privacy, and data protection"
// APQC PCF 8.0, element 20735, definition: "Creating and deploying an architecture for securing and ensuring the privacy of data flows throughout the organization. Develop and implement protocols and policies to protect IT and OT environments, aligned with global standards. Incorporate modern security paradigms, such as Zero Trust Architecture, to ensure the safe use of IT services and solutions."
export const e8_3_5: Element = {
  id: "8.3.5", level: 3, parent: E8_3,
  pcf_id: 20735,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: ItSecurityReview, type: "computed", place: "inside", by: ItSecurityReviewComputation },
    { record: DataProtectionGovernanceDecision, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Policy, place: "inside" },
    { record: Control, place: "inside" },
    { record: AccessGrant, place: "inside" },
    { record: Permission, place: "inside" },
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ObligationAdded },
    { kind: "event", ref: ConnectionAdded },
    { kind: "schedule", ref: ItSecurityReviewDue },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure the safe use of IT services", DEFINITION_CUE, 1, ["grounded"]),
  arrows: proposed([{"to":E8_3_8,"kind":"control"},{"to":E9_8_2,"kind":"control"},{"to":E2_1_4,"kind":"control"},{"to":E5_3_3,"kind":"control"},{"to":E8_6_5,"kind":"control"},{"to":E13_6_4,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20736, name: "Assess IT regulatory and confidentiality requirements and policies"
// APQC PCF 8.0, element 20736, definition: "Evaluate principles or rules employed in controlling, directing, or managing IT services. Assessing requirements and policies related to confidentiality."
export const e8_3_5_1: Element = {
  id: "8.3.5.1", level: 4, parent: E8_3_5,
  pcf_id: 20736,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ItSecurityReview, type: "computed", place: "inside", by: ItSecurityReviewComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Policy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20737, name: "Create IT security, privacy, and data protection risk governance"
// APQC PCF 8.0, element 20737, definition: "Defining and managing organization's approach to governing IT security and ensuring the privacy of data flows throughout the organization. Establish and manage tools to support the governance process in order to avoid misuse of information and breach of organizational privacy."
export const e8_3_5_2: Element = {
  id: "8.3.5.2", level: 4, parent: E8_3_5,
  pcf_id: 20737,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.63), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: DataProtectionGovernanceDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Policy, place: "inside" },
    { record: ItSecurityReview, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_3_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("avoid misuse of information", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20738, name: "Define IT data security and privacy policies, standards, and procedures"
// APQC PCF 8.0, element 20738, definition: "Outlining and establishing policies, regulations, standards, and procedures for IT data security and privacy."
export const e8_3_5_3: Element = {
  id: "8.3.5.3", level: 4, parent: E8_3_5,
  pcf_id: 20738,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Policy, place: "inside" },
    { record: DataProtectionGovernanceDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_3_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20739, name: "Review and monitor physical and logical IT data security measures"
// APQC PCF 8.0, element 20739, definition: "Identifying, examining, and reviewing physical and logical IT data security measures such as hardware security (smart cards), cryptographic protocols, and access control."
export const e8_3_5_4: Element = {
  id: "8.3.5.4", level: 4, parent: E8_3_5,
  pcf_id: 20739,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.51), content: proposed("review", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ItSecurityReview, type: "computed", place: "inside", by: ItSecurityReviewComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Control, place: "inside" },
    { record: Permission, place: "inside" },
    { record: AccessGrant, place: "inside" },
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

// APQC PCF 8.0, element 20740, name: "Review and monitor application security controls"
// APQC PCF 8.0, element 20740, definition: "Identifying, examining, and reviewing security control for IT applications. Test, analyze, and implement security protocols in order to safeguard IT applications."
export const e8_3_5_5: Element = {
  id: "8.3.5.5", level: 4, parent: E8_3_5,
  pcf_id: 20740,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("review", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ItSecurityReview, type: "computed", place: "inside", by: ItSecurityReviewComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Control, place: "inside" },
    { record: Permission, place: "inside" },
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("safeguard IT applications", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20741, name: "Review and monitor IT physical environment security controls"
// APQC PCF 8.0, element 20741, definition: "Identifying and examining security controls for physical environment of information technology such as business facilities, equipment, and resources."
export const e8_3_5_6: Element = {
  id: "8.3.5.6", level: 4, parent: E8_3_5,
  pcf_id: 20741,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.37), content: proposed("control", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ItSecurityReview, type: "computed", place: "inside", by: ItSecurityReviewComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Control, place: "inside" },
    { record: AccessGrant, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20742, name: "Monitor/analyze network intrusion detection data and resolve threats"
// APQC PCF 8.0, element 20742, definition: "Monitoring and evaluating network intrusion detection for any malicious activity or policy violations. Identify the gaps in order to resolve threats and enhance existing network security."
export const e8_3_5_7: Element = {
  id: "8.3.5.7", level: 4, parent: E8_3_5,
  pcf_id: 20742,
  verb: { generic: hole("not derived yet"), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ItSecurityReview, type: "computed", place: "inside", by: ItSecurityReviewComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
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
