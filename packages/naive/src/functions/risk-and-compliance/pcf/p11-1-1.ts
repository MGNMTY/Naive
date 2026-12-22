// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E11_1, E11_1_1 } from "./handles.ts";
import { E10_4_8, E10_4_11 } from "../../assets/pcf/handles.ts";
import { E9_2_1, E9_7_4, E9_7_5, E9_7_6 } from "../../finance/pcf/handles.ts";
import { E8_6_1, E8_7_6 } from "../../it/pcf/handles.ts";
import { E2_1_1, E2_1_2, E2_1_4, E2_3_1 } from "../../products/pcf/handles.ts";
import { E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { E1_3_2, E1_3_5 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { VenturePhaseControl } from "../../metamodel/owed-controls.ts";
import { RiskToleranceDecision } from "../../metamodel/owed-decisions.ts";
import { RiskRegisterDocumentDocument } from "../../metamodel/owed-documents.ts";
import { AdoptRiskPolicyRequest, BoardAgendaRequest, RiskToolRequest } from "../../metamodel/owed-requests.ts";
import { Founder, RiskAndComplianceAgent } from "../../metamodel/owed-roles.ts";
import { GoalChanged, IntakeFinished, RiskPolicyReviewDue } from "../../metamodel/owed-triggers.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 16439, name: "Establish the enterprise risk framework and policies"
// APQC PCF 8.0, element 16439, definition: "Creating an agenda for the rules and regulations of enterprise risk that deal with hazardous, financial, operational, and strategic risks. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI)."
export const e11_1_1: Element = {
  id: "11.1.1", level: 3, parent: E11_1,
  pcf_id: 16439,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Policy, type: "stored", place: "inside" },
    { record: RiskToleranceDecision, type: "stored", place: "inside" },
    { record: RiskRegisterDocumentDocument, type: "compiled", place: "inside" },
    { record: BoardAgendaRequest, type: "stored", place: "inside" },
    { record: RiskToolRequest, type: "stored", place: "inside" },
    { record: AdoptRiskPolicyRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Risk, place: "inside" },
    { record: DecisionRights, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: VenturePhaseControl, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IntakeFinished },
    { kind: "schedule", ref: RiskPolicyReviewDue },
    { kind: "event", ref: GoalChanged },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E2_1_2,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E8_6_1,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E9_2_1,"kind":"control"},{"to":E9_7_4,"kind":"control"},{"to":E9_7_5,"kind":"control"},{"to":E9_7_6,"kind":"control"},{"to":E10_4_8,"kind":"control"},{"to":E10_4_11,"kind":"control"},{"to":E1_3_2,"kind":"control"},{"to":E1_3_5,"kind":"control"},{"to":E2_1_1,"kind":"control"},{"to":E2_1_4,"kind":"control"},{"to":E2_3_1,"kind":"control"}], PAIRWISE_ARROWS, 0.99),
};

// APQC PCF 8.0, element 16440, name: "Determine risk tolerance for organization"
// APQC PCF 8.0, element 16440, definition: "Recognizing the organization's tolerance for risk, given risk-return trade-offs for one or more anticipated and predictable consequences."
export const e11_1_1_1: Element = {
  id: "11.1.1.1", level: 4, parent: E11_1_1,
  pcf_id: 16440,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: RiskToleranceDecision, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E11_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16441, name: "Develop and maintain enterprise risk policies and procedures"
// APQC PCF 8.0, element 16441, definition: "Establishing and maintaining the policies and procedures for managing risk. Create rules and regulations for enterprise risk dealing with hazardous, financial, operational, and strategic risks."
export const e11_1_1_2: Element = {
  id: "11.1.1.2", level: 4, parent: E11_1_1,
  pcf_id: 16441,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Policy, place: "inside" },
    { record: RiskToleranceDecision, place: "inside" },
    { record: Goal, place: "inside" },
    { record: DecisionRights, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E11_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16442, name: "Identify and implement enterprise risk management tools"
// APQC PCF 8.0, element 16442, definition: "Recognizing and implementing tools for managing risk. Identify and apply enterprise risk management tools. Leverage methods and processes to manage risks and opportunities associated with business objectives."
export const e11_1_1_3: Element = {
  id: "11.1.1.3", level: 4, parent: E11_1_1,
  pcf_id: 16442,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.45), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Policy, type: "stored", place: "inside" },
    { record: RiskToolRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Policy, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16443, name: "Coordinate the sharing of risk knowledge across the organization"
// APQC PCF 8.0, element 16443, definition: "Communicating the knowledge about risk within the organization. Identify operational risks. Share risk information within the organization."
export const e11_1_1_4: Element = {
  id: "11.1.1.4", level: 4, parent: E11_1_1,
  pcf_id: 16443,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("shar", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: AdoptRiskPolicyRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Policy, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16444, name: "Prepare and report enterprise risk to executive management and board"
// APQC PCF 8.0, element 16444, definition: "Preparing and presenting reports about enterprise risk to the management of the organization. Create reports for management on hazard risks (e.g., property damage and liability torts), financial risks (e.g., currency and liquidity risks), and operational risks (e.g., product failure, customer satisfaction, social trends, and competition)."
export const e11_1_1_5: Element = {
  id: "11.1.1.5", level: 4, parent: E11_1_1,
  pcf_id: 16444,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: RiskRegisterDocumentDocument, type: "compiled", place: "inside" },
    { record: BoardAgendaRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["compiled","stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Risk, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
