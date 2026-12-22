// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E9, E9_3_2, E9_3_4, E9_6, E9_6_3 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { CardPolicyControl } from "../../metamodel/owed-controls.ts";
import { CardRequestDecision } from "../../metamodel/owed-decisions.ts";
import { FinanceAgent, Founder } from "../../metamodel/owed-roles.ts";
import { CardRequested, CardStatementClosed } from "../../metamodel/owed-triggers.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { ExpenseClaim } from "../../../records/types/expense-claim.record.ts";
import { FinancialInstrument } from "../../../records/types/financial-instrument.record.ts";
import { MoneyAccount } from "../../../records/types/money-account.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";

// APQC PCF 8.0, element 20929, name: "Manage corporate credit cards"
// APQC PCF 8.0, element 20929, definition: "Handling and authoring credit cards to business entities or for corporate purchases."
export const e9_6_3: Element = {
  id: "9.6.3", level: 3, parent: E9_6,
  pcf_id: 20929,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.44), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: FinancialInstrument, type: "stored", place: "inside" },
    { record: MoneyAccount, type: "stored", place: "inside" },
    { record: ExpenseClaim, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
    { record: CardRequestDecision, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: Connection, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: MoneyAccount, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: CardPolicyControl, source: E9 },
    { ref: Delegation, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "request", ref: CardRequested },
    { kind: "schedule", ref: CardStatementClosed },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E9_3_4,"kind":"input"},{"to":E9_3_2,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20930, name: "Establish corporate credit card policies and approval limits"
// APQC PCF 8.0, element 20930, definition: "Developing procedures for using company credit cards. Set or approve credit limits."
export const e9_6_3_1: Element = {
  id: "9.6.3.1", level: 4, parent: E9_6_3,
  pcf_id: 20930,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Delegation, source: E9_6_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20931, name: "Process corporate credit card requests"
// APQC PCF 8.0, element 20931, definition: "Handling applications credit card applications for business expenses."
export const e9_6_3_2: Element = {
  id: "9.6.3.2", level: 4, parent: E9_6_3,
  pcf_id: 20931,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("process", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: CardRequestDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: CardPolicyControl, source: E9_6_3 },
    { ref: Delegation, source: E9_6_3 },
    { ref: DecisionRights, source: E9_6_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20932, name: "Order corporate credit cards"
// APQC PCF 8.0, element 20932, definition: "Obtaining credit cards for business-related expenses."
export const e9_6_3_3: Element = {
  id: "9.6.3.3", level: 4, parent: E9_6_3,
  pcf_id: 20932,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("order", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: FinancialInstrument, type: "stored", place: "inside" },
    { record: MoneyAccount, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CardRequestDecision, place: "inside" },
    { record: People, place: "inside" },
    { record: Connection, place: "inside" },
    { record: MoneyAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: CardPolicyControl, source: E9_6_3 },
    { ref: DecisionRights, source: E9_6_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20933, name: "Manage corporate credit card accounts"
// APQC PCF 8.0, element 20933, definition: "Handling credit card accounts of business customers."
export const e9_6_3_4: Element = {
  id: "9.6.3.4", level: 4, parent: E9_6_3,
  pcf_id: 20933,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ExpenseClaim, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: MoneyAccount, place: "inside" },
    { record: People, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: CardPolicyControl, source: E9_6_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20934, name: "Approve/Change credit limits"
// APQC PCF 8.0, element 20934, definition: "Authorizing changes to the available credit advances."
export const e9_6_3_5: Element = {
  id: "9.6.3.5", level: 4, parent: E9_6_3,
  pcf_id: 20934,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.53), content: proposed("approve", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: FinancialInstrument, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FinancialInstrument, place: "inside" },
    { record: People, place: "inside" },
    { record: ExpenseClaim, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: CardPolicyControl, source: E9_6_3 },
    { ref: Delegation, source: E9_6_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20935, name: "Cancel/Deactivate credit card"
// APQC PCF 8.0, element 20935, definition: "Blocking an existing credit card to disable all future transactions."
export const e9_6_3_6: Element = {
  id: "9.6.3.6", level: 4, parent: E9_6_3,
  pcf_id: 20935,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.5), content: proposed("cancel", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: FinancialInstrument, type: "stored", place: "inside" },
    { record: MoneyAccount, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FinancialInstrument, place: "inside" },
    { record: MoneyAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: CardPolicyControl, source: E9_6_3 },
    { ref: DecisionRights, source: E9_6_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to disable all future transactions", DEFINITION_CUE, 0.86, ["grounded"]),
  arrows: hole("not derived yet"),
};
