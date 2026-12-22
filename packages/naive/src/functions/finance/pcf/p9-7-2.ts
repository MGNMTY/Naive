// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E9, E9_1_1, E9_1_2, E9_3_2, E9_3_4, E9_7, E9_7_2 } from "./handles.ts";
import { E13_7_3, E13_8_6, E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VERB_CLASS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { MoneySummaryComputation } from "../../metamodel/owed-computations.ts";
import { TreasuryPolicyControl } from "../../metamodel/owed-controls.ts";
import { CashTimingDecision } from "../../metamodel/owed-decisions.ts";
import { Payables, Receivables, Relationship } from "../../metamodel/owed-records.ts";
import { FinanceAgent, Founder } from "../../metamodel/owed-roles.ts";
import { BankSynced, CashLineCrossed, IntakeFinished } from "../../metamodel/owed-triggers.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FinancialInstrument } from "../../../records/types/financial-instrument.record.ts";
import { Forecast } from "../../../records/types/forecast.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { MoneyAccount } from "../../../records/types/money-account.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";

// APQC PCF 8.0, element 10759, name: "Manage cash"
// APQC PCF 8.0, element 10759, definition: "Taking care of all cash-related activities in the business. Manage and reconcile cash positions. Manage cash equivalents. Process and oversee electronic fund transfers. Develop cash flow forecasts. Manage cash flows. Produce cash management accounting transactions and reports. Manage and oversee banking relationships. Analyze, negotiate, resolve, and confirm bank fees."
export const e9_7_2: Element = {
  id: "9.7.2", level: 3, parent: E9_7,
  pcf_id: 10759,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: MoneyAccount, type: "stored", place: "inside" },
    { record: FinancialInstrument, type: "stored", place: "inside" },
    { record: Payment, type: "stored", place: "inside" },
    { record: Forecast, type: "stored", place: "inside" },
    { record: JournalEntry, type: "stored", place: "inside" },
    { record: MoneySummary, type: "computed", place: "inside", by: MoneySummaryComputation },
    { record: CashTimingDecision, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
    { record: Payables, place: "inside" },
    { record: Receivables, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Relationship, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: TreasuryPolicyControl, source: E9 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: BankSynced },
    { kind: "event", ref: IntakeFinished },
    { kind: "event", ref: CashLineCrossed },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E9_3_2,"kind":"input"},{"to":E9_3_4,"kind":"input"},{"to":E9_1_2,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E9_1_1,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10893, name: "Manage and reconcile cash positions"
// APQC PCF 8.0, element 10893, definition: "Correcting cash differences in the books of accounts. Make optimum utilization of funds available in the business. Check for differences to rectify."
export const e9_7_2_1: Element = {
  id: "9.7.2.1", level: 4, parent: E9_7_2,
  pcf_id: 10893,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.59), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: MoneyAccount, type: "stored", place: "inside" },
    { record: MoneySummary, type: "computed", place: "inside", by: MoneySummaryComputation },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: MoneyAccount, place: "inside" },
    { record: Payment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10894, name: "Manage cash equivalents"
// APQC PCF 8.0, element 10894, definition: "Taking care of all cash-related activities in the business. Utilize short-term assets that can be easily convertible into cash, such as marketable securities, commercial paper and short-term government bonds, and treasury bills."
export const e9_7_2_2: Element = {
  id: "9.7.2.2", level: 4, parent: E9_7_2,
  pcf_id: 10894,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: FinancialInstrument, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MoneySummary, place: "inside" },
    { record: Forecast, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: TreasuryPolicyControl, source: E9_7_2 },
    { ref: DecisionRights, source: E9_7_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10895, name: "Process and oversee electronic fund transfers (EFTs)"
// APQC PCF 8.0, element 10895, definition: "Supervising all online transactions."
export const e9_7_2_3: Element = {
  id: "9.7.2.3", level: 4, parent: E9_7_2,
  pcf_id: 10895,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("process", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Payment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Payment, place: "inside" },
    { record: MoneyAccount, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: TreasuryPolicyControl, source: E9_7_2 },
    { ref: DecisionRights, source: E9_7_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10896, name: "Develop cash flow forecasts"
// APQC PCF 8.0, element 10896, definition: "Preparing forecasts for the cash generated or used by the organization."
export const e9_7_2_4: Element = {
  id: "9.7.2.4", level: 4, parent: E9_7_2,
  pcf_id: 10896,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Forecast, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MoneySummary, place: "inside" },
    { record: Payables, place: "inside" },
    { record: Receivables, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10897, name: "Manage cash flows"
// APQC PCF 8.0, element 10897, definition: "Delaying the outflow of funds as long as possible, but encourage the inflow of as fast as possible."
export const e9_7_2_5: Element = {
  id: "9.7.2.5", level: 4, parent: E9_7_2,
  pcf_id: 10897,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: CashTimingDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Forecast, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Payables, place: "inside" },
    { record: Receivables, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: TreasuryPolicyControl, source: E9_7_2 },
    { ref: DecisionRights, source: E9_7_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10898, name: "Produce cash management accounting transactions and reports"
// APQC PCF 8.0, element 10898, definition: "Presenting reports on all cash-related activities. Collect and manage short-term investing activities. Prepare reports of all transactions done."
export const e9_7_2_6: Element = {
  id: "9.7.2.6", level: 4, parent: E9_7_2,
  pcf_id: 10898,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("produce", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Payment, place: "inside" },
    { record: MoneyAccount, place: "inside" },
    { record: FinancialInstrument, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10899, name: "Manage and oversee banking relationships"
// APQC PCF 8.0, element 10899, definition: "Maintaining and directing the course of relationships with banking partners."
export const e9_7_2_7: Element = {
  id: "9.7.2.7", level: 4, parent: E9_7_2,
  pcf_id: 10899,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: MoneyAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: MoneyAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: TreasuryPolicyControl, source: E9_7_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10900, name: "Analyze, negotiate, resolve, and confirm bank fees"
// APQC PCF 8.0, element 10900, definition: "Studying and finalizing bank fees for services provided by banks. Negotiate and finalize nominal fees that bank charges for various services, such as requesting a deposit slip or counter check or certifying papers."
export const e9_7_2_8: Element = {
  id: "9.7.2.8", level: 4, parent: E9_7_2,
  pcf_id: 10900,
  verb: { generic: hole("not derived yet"), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("The design has this activity decide on bank fees, but the process lists only the decision on the timing of payments."),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: MoneyAccount, place: "inside" },
    { record: Payment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E9_7_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
