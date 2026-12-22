// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E9_1, E9_1_4, E9_6_1, E9_6_2, E9_6_3 } from "./handles.ts";
import { E4_1_6, E4_2_4 } from "../../supply-chain/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { CostDriverMeasuresComputation } from "../../metamodel/owed-computations.ts";
import { CostDriverMeasures } from "../../metamodel/owed-records.ts";
import { FinanceAgent } from "../../metamodel/owed-roles.ts";
import { IntakeFinished, MonthlySpendReviewDue, RecurringChargeAppeared } from "../../metamodel/owed-triggers.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { Lease } from "../../../records/types/lease.record.ts";
import { LedgerAccount } from "../../../records/types/ledger-account.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";

// APQC PCF 8.0, element 10740, name: "Perform cost management"
// APQC PCF 8.0, element 10740, definition: "Deciding which expenses can be avoided to reduce some costs and increase revenues. Plan and control the organization's budget to forecast future expenditures."
export const e9_1_4: Element = {
  id: "9.1.4", level: 3, parent: E9_1,
  pcf_id: 10740,
  verb: { generic: hole("not derived yet"), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: SpendRegister, type: "stored", place: "inside" },
    { record: LedgerAccount, type: "stored", place: "inside" },
    { record: CostDriverMeasures, type: "computed", place: "inside", by: CostDriverMeasuresComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Lease, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: Budget, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IntakeFinished },
    { kind: "schedule", ref: MonthlySpendReviewDue },
    { kind: "event", ref: RecurringChargeAppeared },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("to reduce some costs and increase revenues", DEFINITION_CUE, 1, ["grounded"]),
  arrows: proposed([{"to":E4_2_4,"kind":"control"},{"to":E9_6_3,"kind":"control"},{"to":E9_6_2,"kind":"control"},{"to":E4_1_6,"kind":"control"},{"to":E9_6_1,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10778, name: "Determine key cost drivers"
// APQC PCF 8.0, element 10778, definition: "Defining cost drivers for a particular activity."
export const e9_1_4_1: Element = {
  id: "9.1.4.1", level: 4, parent: E9_1_4,
  pcf_id: 10778,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.48), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: LedgerAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: LedgerAccount, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10779, name: "Measure cost drivers"
// APQC PCF 8.0, element 10779, definition: "Calculating cost drivers."
export const e9_1_4_2: Element = {
  id: "9.1.4.2", level: 4, parent: E9_1_4,
  pcf_id: 10779,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.38), content: proposed("cost", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: CostDriverMeasures, type: "computed", place: "inside", by: CostDriverMeasuresComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: LedgerAccount, place: "inside" },
    { record: JournalEntry, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10780, name: "Determine critical activities"
// APQC PCF 8.0, element 10780, definition: "Determine the activities that hinder the progress of finance activities. This requires the organization to determine those business activities carried out by the financial function of the organization and which are indispensable. This undertaking helps the organization triangulate those activities which are essential and where costs cannot be slashed."
export const e9_1_4_3: Element = {
  id: "9.1.4.3", level: 4, parent: E9_1_4,
  pcf_id: 10780,
  verb: { generic: hole("not derived yet"), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SpendRegister, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SpendRegister, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E9_1_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10781, name: "Manage asset resource deployment and utilization"
// APQC PCF 8.0, element 10781, definition: "Distributing or allocating asset resources in different processes for optimal utilization."
export const e9_1_4_4: Element = {
  id: "9.1.4.4", level: 4, parent: E9_1_4,
  pcf_id: 10781,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.53), content: proposed("deploy", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SpendRegister, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SpendRegister, place: "inside" },
    { record: Connection, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Lease, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E9_1_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
