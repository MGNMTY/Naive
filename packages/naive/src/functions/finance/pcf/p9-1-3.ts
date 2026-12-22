// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E9_1, E9_1_3, E9_3_2, E9_3_4 } from "./handles.ts";
import { E13_7_3, E13_8_6, E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { E12_3_1 } from "../../external-relationships/pcf/handles.ts";
import { E3_2_3, E3_3_3 } from "../../marketing-and-sales/pcf/handles.ts";
import { E4_3_2 } from "../../supply-chain/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { CostVarianceComputation, ProfitabilityComputation } from "../../metamodel/owed-computations.ts";
import { ProfitabilityReportDocument } from "../../metamodel/owed-documents.ts";
import { CostVariance, CustomerAccount, Profitability } from "../../metamodel/owed-records.ts";
import { FinanceAgent } from "../../metamodel/owed-roles.ts";
import { PeriodEnded } from "../../metamodel/owed-triggers.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../records/types/ledger-account.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { PurchaseOrder } from "../../../records/types/purchase-order.record.ts";
import { ServiceOffer } from "../../../records/types/service-offer.record.ts";

// APQC PCF 8.0, element 10739, name: "Perform cost accounting and control"
// APQC PCF 8.0, element 10739, definition: "Defining costs to be incurred and methods for optimum utilization. Determine the costs of products, processes, projects, etc. to compile in the financial statements, as well as to assist management in making decisions regarding planning and control. Control costs by managing and reducing business expenses."
export const e9_1_3: Element = {
  id: "9.1.3", level: 3, parent: E9_1,
  pcf_id: 10739,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.55), content: proposed("account", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Profitability, type: "computed", place: "inside", by: ProfitabilityComputation },
    { record: CostVariance, type: "computed", place: "inside", by: CostVarianceComputation },
    { record: JournalEntry, type: "stored", place: "inside" },
    { record: ProfitabilityReportDocument, type: "compiled", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: JournalEntry, place: "inside" },
    { record: LedgerAccount, place: "inside" },
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: Budget, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "schedule", ref: PeriodEnded }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("to compile in the financial statements , as well as to assist management in making decisions regarding planning and control", DEFINITION_CUE, 0.99),
  arrows: proposed([{"to":E9_3_4,"kind":"input"},{"to":E12_3_1,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E3_2_3,"kind":"input"},{"to":E4_3_2,"kind":"control"},{"to":E13_7_3,"kind":"input"},{"to":E3_3_3,"kind":"input"},{"to":E9_3_2,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 10774, name: "Perform inventory accounting"
// APQC PCF 8.0, element 10774, definition: "Conducting accounting for assets, and finding reasons for changes (depreciation, obsolescence, deterioration, change in customer taste, increased demand, decreased market supply, etc.)."
export const e9_1_3_1: Element = {
  id: "9.1.3.1", level: 4, parent: E9_1_3,
  pcf_id: 10774,
  verb: { generic: hole("not derived yet"), content: proposed("account", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PurchaseOrder, place: "inside" },
    { record: Product, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 14057, name: "Perform profit center accounting"
// APQC PCF 8.0, element 14057, definition: "Determining the revenue, profits, and losses incurred by each unit within the organization that produces profit."
export const e9_1_3_2: Element = {
  id: "9.1.3.2", level: 4, parent: E9_1_3,
  pcf_id: 14057,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("account", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Profitability, type: "computed", place: "inside", by: ProfitabilityComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JournalEntry, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10775, name: "Perform cost of sales analysis"
// APQC PCF 8.0, element 10775, definition: "Studying expenses directly associated with product. Analyze the cost of sales, which is the cost of manufacturing products."
export const e9_1_3_3: Element = {
  id: "9.1.3.3", level: 4, parent: E9_1_3,
  pcf_id: 10775,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.56), content: proposed("perform", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Profitability, type: "computed", place: "inside", by: ProfitabilityComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JournalEntry, place: "inside" },
    { record: LedgerAccount, place: "inside" },
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10776, name: "Perform product costing"
// APQC PCF 8.0, element 10776, definition: "Studying and finding out the relevant cost center for a product by studying every resource used in its making."
export const e9_1_3_4: Element = {
  id: "9.1.3.4", level: 4, parent: E9_1_3,
  pcf_id: 10776,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.61), content: proposed("perform", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Profitability, type: "computed", place: "inside", by: ProfitabilityComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JournalEntry, place: "inside" },
    { record: LedgerAccount, place: "inside" },
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10777, name: "Perform variance analysis"
// APQC PCF 8.0, element 10777, definition: "Discovering the changes between forecasted and actual costing. Analyze actual and planned behavior by reviewing the amount of a variance on a trend line in order to maintain control over a business."
export const e9_1_3_5: Element = {
  id: "9.1.3.5", level: 4, parent: E9_1_3,
  pcf_id: 10777,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.46), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: CostVariance, type: "computed", place: "inside", by: CostVarianceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Budget, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11175, name: "Report on profitability"
// APQC PCF 8.0, element 11175, definition: "Making a report about revenues generated by the organization or business unit concerned. This process requires the organization to create a report which shows how business is generating profits. Profits are the part which is left after paying all expenses directly related to the generation of the revenue, such as producing a product, and other expenses related to conducting business activities."
export const e9_1_3_6: Element = {
  id: "9.1.3.6", level: 4, parent: E9_1_3,
  pcf_id: 11175,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("report", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Profitability, type: "computed", place: "inside", by: ProfitabilityComputation },
    { record: ProfitabilityReportDocument, type: "compiled", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed","compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JournalEntry, place: "inside" },
    { record: CostVariance, place: "inside" },
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
