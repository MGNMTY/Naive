// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E9, E9_2, E9_2_5, E9_3_4 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { AdjustmentsPolicyControl } from "../../metamodel/owed-controls.ts";
import { AdjustmentDecision } from "../../metamodel/owed-decisions.ts";
import { CustomerAccount } from "../../metamodel/owed-records.ts";
import { AnswerCustomerRequest } from "../../metamodel/owed-requests.ts";
import { FinanceAgent, Founder } from "../../metamodel/owed-roles.ts";
import { InvoiceDisputed, InvoiceShortPaid } from "../../metamodel/owed-triggers.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { ServiceOffer } from "../../../records/types/service-offer.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 10746, name: "Manage and process adjustments/deductions"
// APQC PCF 8.0, element 10746, definition: "Creating and providing funds for necessary adjustments and deductions, including all expenses that were required for the business at certain point in time."
export const e9_2_5: Element = {
  id: "9.2.5", level: 3, parent: E9_2,
  pcf_id: 10746,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.35), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Invoice, type: "stored", place: "inside" },
    { record: AdjustmentDecision, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
    { record: JournalEntry, type: "stored", place: "inside" },
    { record: AnswerCustomerRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: Product, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: AdjustmentsPolicyControl, source: E9 }], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: InvoiceShortPaid },
    { kind: "event", ref: InvoiceDisputed },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E9_3_4,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};

// APQC PCF 8.0, element 10809, name: "Establish policies/procedures for adjustments"
// APQC PCF 8.0, element 10809, definition: "Creating guidelines to follow in case of adjustments to business processes."
export const e9_2_5_1: Element = {
  id: "9.2.5.1", level: 4, parent: E9_2_5,
  pcf_id: 10809,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Invoice, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10810, name: "Analyze adjustments"
// APQC PCF 8.0, element 10810, definition: "Checking changes made in accounts during the year. Examine the alterations made in final accounts to rectify errors/omissions."
export const e9_2_5_2: Element = {
  id: "9.2.5.2", level: 4, parent: E9_2_5,
  pcf_id: 10810,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.52), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: AdjustmentDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: Product, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: AdjustmentsPolicyControl, source: E9_2_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to rectify errors / omissions", DEFINITION_CUE, 1),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10811, name: "Correspond/Negotiate with customer"
// APQC PCF 8.0, element 10811, definition: "Providing suitable offers to customers. Present different offers (e.g., discounts) available for customers or buyers."
export const e9_2_5_3: Element = {
  id: "9.2.5.3", level: 4, parent: E9_2_5,
  pcf_id: 10811,
  verb: { generic: hole("not derived yet"), content: proposed("correspond", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: AnswerCustomerRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: AdjustmentDecision, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: AdjustmentsPolicyControl, source: E9_2_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10812, name: "Discuss resolution with internal parties"
// APQC PCF 8.0, element 10812, definition: "Discussing and planning with internal parties (department heads, managers, and senior management) about rules to follow in coming months."
export const e9_2_5_4: Element = {
  id: "9.2.5.4", level: 4, parent: E9_2_5,
  pcf_id: 10812,
  verb: { generic: hole("not derived yet"), content: proposed("discuss", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: AdjustmentDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Invoice, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10813, name: "Prepare chargeback invoices"
// APQC PCF 8.0, element 10813, definition: "Creating a mechanism for consumer protection in case of a higher price charged. When a supplier sells a product at a higher price to the distributor than the price they have set with the end user, submit a chargeback to the supplier to recover the money lost in the transaction."
export const e9_2_5_5: Element = {
  id: "9.2.5.5", level: 4, parent: E9_2_5,
  pcf_id: 10813,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Invoice, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: AdjustmentDecision, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: AdjustmentsPolicyControl, source: E9_2_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10814, name: "Process related entries"
// APQC PCF 8.0, element 10814, definition: "Recording business transactions as they occur in order to provide a balanced accounts for financial reporting."
export const e9_2_5_6: Element = {
  id: "9.2.5.6", level: 4, parent: E9_2_5,
  pcf_id: 10814,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("process", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: AdjustmentDecision, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("provide a balanced accounts for financial reporting", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: hole("not derived yet"),
};
