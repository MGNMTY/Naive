// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E9_8, E9_8_1 } from "./handles.ts";
import { E7_2_1 } from "../../human-capital/pcf/handles.ts";
import { E3_5_4, E3_5_6, E3_5_7 } from "../../marketing-and-sales/pcf/handles.ts";
import { E2_1_4 } from "../../products/pcf/handles.ts";
import { E5_3_3, E5_3_4, E5_4_2, E5_4_3 } from "../../service-delivery/pcf/handles.ts";
import { E1_3_5 } from "../../strategy/pcf/handles.ts";
import { E4_2_3, E4_2_4, E4_3_2, E4_3_4, E4_4_3 } from "../../supply-chain/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { BoardRequest, ProcessRisksRequest } from "../../metamodel/owed-requests.ts";
import { FinanceAgent, Founder } from "../../metamodel/owed-roles.ts";
import { DecisionRightsChanged, IntakeFinished, VenturePhaseMoved } from "../../metamodel/owed-triggers.ts";
import { Board } from "../../../records/types/board.record.ts";
import { Control } from "../../../records/types/control.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { Values } from "../../../records/types/values.record.ts";

// APQC PCF 8.0, element 10762, name: "Establish internal controls, policies, and procedures"
// APQC PCF 8.0, element 10762, definition: "Forming rules and regulations to ensure the achievement of effectiveness, proficiency of operations, and reliability of financial reporting."
export const e9_8_1: Element = {
  id: "9.8.1", level: 3, parent: E9_8,
  pcf_id: 10762,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Control, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
    { record: BoardRequest, type: "stored", place: "inside" },
    { record: ProcessRisksRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Board, place: "inside" },
    { record: Process, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Values, place: "inside" },
    { record: People, place: "inside" },
    { record: Obligation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: Delegation, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IntakeFinished },
    { kind: "event", ref: VenturePhaseMoved },
    { kind: "event", ref: DecisionRightsChanged },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure the achievement of effectiveness", DEFINITION_CUE, 1, ["grounded"]),
  arrows: proposed([{"to":E1_3_5,"kind":"control"},{"to":E2_1_4,"kind":"control"},{"to":E3_5_4,"kind":"control"},{"to":E3_5_6,"kind":"control"},{"to":E3_5_7,"kind":"control"},{"to":E4_2_3,"kind":"control"},{"to":E4_2_4,"kind":"control"},{"to":E4_3_2,"kind":"control"},{"to":E4_3_4,"kind":"control"},{"to":E4_4_3,"kind":"control"},{"to":E5_3_3,"kind":"control"},{"to":E5_3_4,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E5_4_3,"kind":"control"},{"to":E7_2_1,"kind":"control"}], PAIRWISE_ARROWS, 1),
};

// APQC PCF 8.0, element 10914, name: "Establish board of directors and audit committee"
// APQC PCF 8.0, element 10914, definition: "Establishing board of directors and auditing committee in order to assign roles and responsibilities for internal controls."
export const e9_8_1_1: Element = {
  id: "9.8.1.1", level: 4, parent: E9_8_1,
  pcf_id: 10914,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: BoardRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Board, place: "inside" },
    { record: People, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E9_8_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("assign roles", DEFINITION_CUE, 0.78, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10915, name: "Define and communicate code of ethics"
// APQC PCF 8.0, element 10915, definition: "Outlining and communicating a code of ethics act responsibly."
export const e9_8_1_2: Element = {
  id: "9.8.1.2", level: 4, parent: E9_8_1,
  pcf_id: 10915,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Values, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10916, name: "Assign roles and responsibility for internal controls"
// APQC PCF 8.0, element 10916, definition: "Defining roles, responsibilities, and accountabilities for effectiveness and proficiency of operations and reliability of financial reporting."
export const e9_8_1_3: Element = {
  id: "9.8.1.3", level: 4, parent: E9_8_1,
  pcf_id: 10916,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("assign", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Control, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: Risk, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E9_8_1 },
    { ref: Delegation, source: E9_8_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11250, name: "Define business process objectives and risks"
// APQC PCF 8.0, element 11250, definition: "Outlining the objectives and risks associated with a process. Delineate process goals. Determine the risks attached to it. Determine what the process is meant to accomplish, potential issues, a timeline of potential risks, the scope and potential impact of risks, etc."
export const e9_8_1_4: Element = {
  id: "9.8.1.4", level: 4, parent: E9_8_1,
  pcf_id: 11250,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ProcessRisksRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11251, name: "Define entity/unit risk tolerances"
// APQC PCF 8.0, element 11251, definition: "Outlining the risk tolerance levels of individual units, as well as the organization as a whole. Determine the specific maximum risk to take in quantitative terms for each relevant risk subcategory, including strategic, operational, financial, and compliance risks."
export const e9_8_1_5: Element = {
  id: "9.8.1.5", level: 4, parent: E9_8_1,
  pcf_id: 11251,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.63), content: proposed("tolerance", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ProcessRisksRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Risk, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
