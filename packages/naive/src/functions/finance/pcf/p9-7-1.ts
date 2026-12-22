// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E9_7, E9_7_1, E9_7_2, E9_7_4, E9_7_5, E9_10_2, E9_10_3, E9_11_4 } from "./handles.ts";
import { E10_2_2, E10_4_3 } from "../../assets/pcf/handles.ts";
import { E13_2_1 } from "../../capabilities/pcf/handles.ts";
import { E12_4_9 } from "../../external-relationships/pcf/handles.ts";
import { E1_3_5 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { SecurityRequirementsRequest } from "../../metamodel/owed-requests.ts";
import { FinanceAgent } from "../../metamodel/owed-roles.ts";
import { FinancialInstrumentAdded, IntakeFinished, MoneyAccountAdded } from "../../metamodel/owed-triggers.ts";
import { ControlTest } from "../../../records/types/control-test.record.ts";
import { Control } from "../../../records/types/control.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { FinancialInstrument } from "../../../records/types/financial-instrument.record.ts";
import { MoneyAccount } from "../../../records/types/money-account.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 10758, name: "Manage treasury policies and procedures"
// APQC PCF 8.0, element 10758, definition: "Managing rules and regulations for investments in trading in bonds, currencies, financial derivatives, etc. Establish policies and procedures for investments made. Optimize liquidity in treasury operations."
export const e9_7_1: Element = {
  id: "9.7.1", level: 3, parent: E9_7,
  pcf_id: 10758,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.54), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Policy, type: "stored", place: "inside" },
    { record: Control, type: "stored", place: "inside" },
    { record: ControlTest, type: "stored", place: "inside" },
    { record: SecurityRequirementsRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: MoneyAccount, place: "inside" },
    { record: FinancialInstrument, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: People, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: Delegation, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IntakeFinished },
    { kind: "event", ref: MoneyAccountAdded },
    { kind: "event", ref: FinancialInstrumentAdded },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E9_7_2,"kind":"control"},{"to":E9_7_4,"kind":"control"},{"to":E9_7_5,"kind":"control"},{"to":E9_10_2,"kind":"control"},{"to":E9_10_3,"kind":"control"},{"to":E10_4_3,"kind":"control"},{"to":E9_11_4,"kind":"control"},{"to":E10_2_2,"kind":"control"},{"to":E13_2_1,"kind":"control"},{"to":E12_4_9,"kind":"control"},{"to":E1_3_5,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10885, name: "Establish scope and governance of treasury operations"
// APQC PCF 8.0, element 10885, definition: "Selecting opportunities and the authoritative body for investments in trading in bonds, currencies, financial derivatives, etc."
export const e9_7_1_1: Element = {
  id: "9.7.1.1", level: 4, parent: E9_7_1,
  pcf_id: 10885,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MoneyAccount, place: "inside" },
    { record: FinancialInstrument, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E9_7_1 },
    { ref: Delegation, source: E9_7_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10886, name: "Establish and publish treasury policies"
// APQC PCF 8.0, element 10886, definition: "Creating and providing investment regulations for the organization. Establish policies and procedures for investments to optimize liquidity in treasury operations. Create a written copy of it."
export const e9_7_1_2: Element = {
  id: "9.7.1.2", level: 4, parent: E9_7_1,
  pcf_id: 10886,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Policy, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E9_7_1 },
    { ref: Delegation, source: E9_7_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("for investments to optimize liquidity in treasury operations", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10887, name: "Develop treasury procedures"
// APQC PCF 8.0, element 10887, definition: "Making processes for investing. Create steps for investments in bonds, currencies, and financial derivatives in order to optimize company's liquidity, invest excess cash, and reduce its financial risks."
export const e9_7_1_3: Element = {
  id: "9.7.1.3", level: 4, parent: E9_7_1,
  pcf_id: 10887,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Policy, place: "inside" },
    { record: MoneyAccount, place: "inside" },
    { record: FinancialInstrument, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("optimize company 's liquidity", DEFINITION_CUE, 1),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10888, name: "Monitor treasury procedures"
// APQC PCF 8.0, element 10888, definition: "Checking treasury processes in order to optimize company's liquidity, invest excess cash, and reduce its financial risks."
export const e9_7_1_4: Element = {
  id: "9.7.1.4", level: 4, parent: E9_7_1,
  pcf_id: 10888,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.69), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ControlTest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Policy, place: "inside" },
    { record: Control, place: "inside" },
    { record: MoneyAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("optimize company 's liquidity", DEFINITION_CUE, 1),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10889, name: "Audit treasury procedures"
// APQC PCF 8.0, element 10889, definition: "Auditing the treasury function."
export const e9_7_1_5: Element = {
  id: "9.7.1.5", level: 4, parent: E9_7_1,
  pcf_id: 10889,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.45), content: proposed("audit", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ControlTest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Policy, place: "inside" },
    { record: Control, place: "inside" },
    { record: ControlTest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10890, name: "Revise treasury procedures"
// APQC PCF 8.0, element 10890, definition: "Reassessing all treasury procedures based on audit findings."
export const e9_7_1_6: Element = {
  id: "9.7.1.6", level: 4, parent: E9_7_1,
  pcf_id: 10890,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("revise", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Policy, place: "inside" },
    { record: ControlTest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10891, name: "Develop and confirm internal controls for treasury"
// APQC PCF 8.0, element 10891, definition: "Creating and managing the internal control systems for investments in bonds, currencies, and financial derivatives to verify procedures."
export const e9_7_1_7: Element = {
  id: "9.7.1.7", level: 4, parent: E9_7_1,
  pcf_id: 10891,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Control, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Policy, place: "inside" },
    { record: Risk, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Delegation, source: E9_7_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to verify procedures", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10892, name: "Define treasury security requirements"
// APQC PCF 8.0, element 10892, definition: "Describing the need of treasury security requirements for controlling access, reliability of information, accountability, and availability of information in the organization."
export const e9_7_1_8: Element = {
  id: "9.7.1.8", level: 4, parent: E9_7_1,
  pcf_id: 10892,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SecurityRequirementsRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MoneyAccount, place: "inside" },
    { record: Risk, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
