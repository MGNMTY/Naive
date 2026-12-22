// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E9_1_5, E9_2, E9_2_2, E9_2_3, E9_2_4, E9_3_2, E9_3_4, E9_9_1 } from "./handles.ts";
import { E13_6_6, E13_7_3, E13_8_5, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { E3_1_1, E3_3_5 } from "../../marketing-and-sales/pcf/handles.ts";
import { E11_2_2 } from "../../risk-and-compliance/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { CustomerAccount } from "../../metamodel/owed-records.ts";
import { FixBillingDataRequest } from "../../metamodel/owed-requests.ts";
import { FinanceAgent, Founder } from "../../metamodel/owed-roles.ts";
import { BillingPeriodEnded, BillingQuestionAsked, SaleWon, ServiceMilestoneAccepted } from "../../metamodel/owed-triggers.ts";
import { ExchangeRate } from "../../../records/types/exchange-rate.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../records/types/ledger-account.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { ServiceEngagement } from "../../../records/types/service-engagement.record.ts";
import { ServiceOffer } from "../../../records/types/service-offer.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { TaxRegistration } from "../../../records/types/tax-registration.record.ts";

// APQC PCF 8.0, element 10743, name: "Invoice customer"
// APQC PCF 8.0, element 10743, definition: "Preparing detailed reports of customer purchases. Prepare a commercial document between the seller and customer with details about transaction. Detail the quantity purchased, price of products/services, date, parties involved, unique invoice number, and tax information."
export const e9_2_2: Element = {
  id: "9.2.2", level: 3, parent: E9_2,
  pcf_id: 10743,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("invoice", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Invoice, type: "stored", place: "inside" },
    { record: JournalEntry, type: "stored", place: "inside" },
    { record: FixBillingDataRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: LedgerAccount, place: "inside" },
    { record: TaxRegistration, place: "inside" },
    { record: ExchangeRate, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: SaleWon },
    { kind: "event", ref: ServiceMilestoneAccepted },
    { kind: "schedule", ref: BillingPeriodEnded },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E9_2_3,"kind":"input"},{"to":E9_3_2,"kind":"input"},{"to":E9_1_5,"kind":"input"},{"to":E9_2_4,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E9_3_4,"kind":"input"},{"to":E11_2_2,"kind":"input"},{"to":E13_6_6,"kind":"input"},{"to":E9_9_1,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E3_1_1,"kind":"input"},{"to":E3_3_5,"kind":"input"},{"to":E13_7_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10794, name: "Maintain customer/product master files"
// APQC PCF 8.0, element 10794, definition: "Creating and updating a record of customers and the products being purchased by them in a database. This process element requires the organization to maintain a database of customers and their purchases. Such a master-file can be used to ensure customer touch point, enhance customer satisfaction, explore cross selling opportunities, and identify future trends. This database will include several particulars about the personal details of the organization's customers and a tracking of the products being sold."
export const e9_2_2_1: Element = {
  id: "9.2.2.1", level: 4, parent: E9_2_2,
  pcf_id: 10794,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: FixBillingDataRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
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

// APQC PCF 8.0, element 10795, name: "Generate customer billing data"
// APQC PCF 8.0, element 10795, definition: "Preparing detailed reports about products purchased by customers. Record and generate a detail account of transactions made by customers fat a particular time and location. Include all details about products such as price, quantity, and name."
export const e9_2_2_2: Element = {
  id: "9.2.2.2", level: 4, parent: E9_2_2,
  pcf_id: 10795,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("generate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Invoice, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
    { record: TaxRegistration, place: "inside" },
    { record: ExchangeRate, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10796, name: "Transmit billing data to customers"
// APQC PCF 8.0, element 10796, definition: "Providing information to customers about purchases made by them. Communicate the details of purchases. Provide customers with a copy of details for their reference."
export const e9_2_2_3: Element = {
  id: "9.2.2.3", level: 4, parent: E9_2_2,
  pcf_id: 10796,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.47), content: proposed("transmit", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Invoice, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Invoice, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10797, name: "Post receivable entries"
// APQC PCF 8.0, element 10797, definition: "Registering transactions and their scheduled payments."
export const e9_2_2_4: Element = {
  id: "9.2.2.4", level: 4, parent: E9_2_2,
  pcf_id: 10797,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("post", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Invoice, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10798, name: "Resolve customer billing inquiries"
// APQC PCF 8.0, element 10798, definition: "Checking and solving billing queries raised by customers."
export const e9_2_2_5: Element = {
  id: "9.2.2.5", level: 4, parent: E9_2_2,
  pcf_id: 10798,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("resolve", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Invoice, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "request", ref: BillingQuestionAsked }], CONTRACT_CHOICE),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
