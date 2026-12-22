// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E9, E9_3_4, E9_7, E9_7_3 } from "./handles.ts";
import { E13_7_3 } from "../../capabilities/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { TreasuryPolicyControl } from "../../metamodel/owed-controls.ts";
import { InHouseAccountStatementDocument } from "../../metamodel/owed-documents.ts";
import { FinanceAgent, Founder } from "../../metamodel/owed-roles.ts";
import { PeriodEnded, SecondLegalEntityAdded } from "../../metamodel/owed-triggers.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../records/types/ledger-account.record.ts";
import { MoneyAccount } from "../../../records/types/money-account.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";

// APQC PCF 8.0, element 10760, name: "Manage in-house bank accounts"
// APQC PCF 8.0, element 10760, definition: "Managing financial services provided by an in-house bank structure in the corporation that is operating like a commercial bank."
export const e9_7_3: Element = {
  id: "9.7.3", level: 3, parent: E9_7,
  pcf_id: 10760,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: MoneyAccount, type: "stored", place: "inside" },
    { record: Payment, type: "stored", place: "inside" },
    { record: JournalEntry, type: "stored", place: "inside" },
    { record: InHouseAccountStatementDocument, type: "compiled", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: MoneyAccount, place: "inside" },
    { record: LedgerAccount, place: "inside" },
    { record: Payment, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: TreasuryPolicyControl, source: E9 }], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: SecondLegalEntityAdded },
    { kind: "schedule", ref: PeriodEnded },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E13_7_3,"kind":"input"},{"to":E9_3_4,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10901, name: "Manage in-house bank accounts for subsidiaries"
// APQC PCF 8.0, element 10901, definition: "Maintaining subsidiaries' company accounts opened with bank inside the corporation. Manage different financial services provided by in-house bank structure for parent companies' subsidiaries or branches."
export const e9_7_3_1: Element = {
  id: "9.7.3.1", level: 4, parent: E9_7_3,
  pcf_id: 10901,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: MoneyAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MoneyAccount, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: TreasuryPolicyControl, source: E9_7_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10902, name: "Manage and facilitate inter-company borrowing transactions"
// APQC PCF 8.0, element 10902, definition: "Arranging loans for subsidiaries from in-house banks."
export const e9_7_3_2: Element = {
  id: "9.7.3.2", level: 4, parent: E9_7_3,
  pcf_id: 10902,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MoneyAccount, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: TreasuryPolicyControl, source: E9_7_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10903, name: "Manage centralized outgoing payments on behalf of subsidiaries"
// APQC PCF 8.0, element 10903, definition: "Handling payments made for subsidiaries by parent company."
export const e9_7_3_3: Element = {
  id: "9.7.3.3", level: 4, parent: E9_7_3,
  pcf_id: 10903,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("pay", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Payment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Payment, place: "inside" },
    { record: MoneyAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: TreasuryPolicyControl, source: E9_7_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10904, name: "Manage central incoming payments on behalf of subsidiaries"
// APQC PCF 8.0, element 10904, definition: "Handling payments received by parent company for subsidiaries."
export const e9_7_3_4: Element = {
  id: "9.7.3.4", level: 4, parent: E9_7_3,
  pcf_id: 10904,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("pay", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Payment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Payment, place: "inside" },
    { record: MoneyAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10905, name: "Manage internal payments and netting transactions"
// APQC PCF 8.0, element 10905, definition: "Taking care of all business outflows and recording as whole. Manage making all payments for the organization and its units or subsidiaries. Track in books of accounts of parent company."
export const e9_7_3_5: Element = {
  id: "9.7.3.5", level: 4, parent: E9_7_3,
  pcf_id: 10905,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("pay", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Payment, place: "inside" },
    { record: MoneyAccount, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10906, name: "Calculate interest and fees for in-house bank accounts"
// APQC PCF 8.0, element 10906, definition: "Computing all expenses paid to and receivables collected over the organization's banking activity. Calculate all charges and receivables, towards interest, fees, and any other payments over its own bank accounts. Record transactions in the books of accounts."
export const e9_7_3_6: Element = {
  id: "9.7.3.6", level: 4, parent: E9_7_3,
  pcf_id: 10906,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.36), content: proposed("calculate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MoneyAccount, place: "inside" },
    { record: Payment, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: TreasuryPolicyControl, source: E9_7_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10907, name: "Provide account statements for in-house bank accounts"
// APQC PCF 8.0, element 10907, definition: "Facilitating account statements for all in-house banking activity."
export const e9_7_3_7: Element = {
  id: "9.7.3.7", level: 4, parent: E9_7_3,
  pcf_id: 10907,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("provide", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: InHouseAccountStatementDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MoneyAccount, place: "inside" },
    { record: Payment, place: "inside" },
    { record: JournalEntry, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
