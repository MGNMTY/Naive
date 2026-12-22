// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E9, E9_3_2, E9_3_4, E9_6, E9_6_2, E9_7_2 } from "./handles.ts";
import { E10_4_9 } from "../../assets/pcf/handles.ts";
import { E13_7_3, E13_8_5, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { E7_7_1 } from "../../human-capital/pcf/handles.ts";
import { E11_2_2 } from "../../risk-and-compliance/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { ExpensePolicyControl } from "../../metamodel/owed-controls.ts";
import { FinanceAgent, Founder } from "../../metamodel/owed-roles.ts";
import { ExpenseClaimSubmitted } from "../../metamodel/owed-triggers.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { ExpenseClaim } from "../../../records/types/expense-claim.record.ts";
import { LedgerAccount } from "../../../records/types/ledger-account.record.ts";
import { MoneyAccount } from "../../../records/types/money-account.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { TaxRegistration } from "../../../records/types/tax-registration.record.ts";

// APQC PCF 8.0, element 10757, name: "Process expense reimbursements"
// APQC PCF 8.0, element 10757, definition: "Processing reimbursements to employees for the expenses incurred during the course of business. Approve and process advancements and reimbursements for employee expenses on the organization's behalf. Capture and report relevant tax data and manage personal accounts."
export const e9_6_2: Element = {
  id: "9.6.2", level: 3, parent: E9_6,
  pcf_id: 10757,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.55), content: proposed("reimburse", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: ExpenseClaim, type: "stored", place: "inside" },
    { record: Payment, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: LedgerAccount, place: "inside" },
    { record: MoneyAccount, place: "inside" },
    { record: TaxRegistration, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: ExpensePolicyControl, source: E9 },
    { ref: Delegation, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "request", ref: ExpenseClaimSubmitted }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E9_3_2,"kind":"input"},{"to":E9_3_4,"kind":"input"},{"to":E9_7_2,"kind":"input"},{"to":E10_4_9,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E7_7_1,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E11_2_2,"kind":"input"},{"to":E13_8_5,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10880, name: "Establish and communicate expense reimbursement policies and approval limits"
// APQC PCF 8.0, element 10880, definition: "Explaining policies and procedures related to reimbursements requests by employees. Set policies regarding reimbursement process and amount limits etc. Inform employees."
export const e9_6_2_1: Element = {
  id: "9.6.2.1", level: 4, parent: E9_6_2,
  pcf_id: 10880,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: People, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: Delegation, source: E9_6_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10881, name: "Capture and report relevant tax data"
// APQC PCF 8.0, element 10881, definition: "Collecting and reporting all pertinent information regarding the taxes paid by the organization's employees."
export const e9_6_2_2: Element = {
  id: "9.6.2.2", level: 4, parent: E9_6_2,
  pcf_id: 10881,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.46), content: proposed("capture", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ExpenseClaim, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ExpenseClaim, place: "inside" },
    { record: TaxRegistration, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10882, name: "Approve reimbursements and advances"
// APQC PCF 8.0, element 10882, definition: "Permitting expense reimbursement requests from employees."
export const e9_6_2_3: Element = {
  id: "9.6.2.3", level: 4, parent: E9_6_2,
  pcf_id: 10882,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("approve", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ExpenseClaim, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ExpenseClaim, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: ExpensePolicyControl, source: E9_6_2 },
    { ref: Delegation, source: E9_6_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10883, name: "Process reimbursements and advances"
// APQC PCF 8.0, element 10883, definition: "Paying for expense reimbursement requests from employees. (Follow Approve reimbursements and advances [10882] according to policies and conditions.)"
export const e9_6_2_4: Element = {
  id: "9.6.2.4", level: 4, parent: E9_6_2,
  pcf_id: 10883,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.39), content: proposed("reimburse", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Payment, type: "stored", place: "inside" },
    { record: ExpenseClaim, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ExpenseClaim, place: "inside" },
    { record: People, place: "inside" },
    { record: MoneyAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: ExpensePolicyControl, source: E9_6_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10884, name: "Manage personnel accounts"
// APQC PCF 8.0, element 10884, definition: "Maintaining accounts of individuals who are connected with business."
export const e9_6_2_5: Element = {
  id: "9.6.2.5", level: 4, parent: E9_6_2,
  pcf_id: 10884,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ExpenseClaim, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: ExpenseClaim, place: "inside" },
    { record: Payment, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
