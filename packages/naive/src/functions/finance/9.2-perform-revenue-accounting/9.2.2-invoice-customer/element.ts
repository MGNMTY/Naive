import { E13_6_6, E13_7_3, E13_8_5, E13_8_6 } from "../../../capabilities/handles.ts";
import { E9_1_5, E9_2, E9_2_3, E9_2_4, E9_3_2, E9_3_4, E9_9_1 } from "../../handles.ts";
import { E3_1_1, E3_3_5 } from "../../../marketing-and-sales/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_AND_PROGRAM, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E11_2_2 } from "../../../risk-and-compliance/handles.ts";
import { FinanceAgent } from "../../../shared/owed.ts";
import { CustomerAccount } from "../../../../records/types/customer-account.record.ts";
import { owed } from "../../../../records/record-type.ts";
import { Customer } from "../../../../records/types/customer.record.ts";
import { ElementOwners } from "../../../../records/types/element-owners.record.ts";
import { ExchangeRate } from "../../../../records/types/exchange-rate.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../records/types/ledger-account.record.ts";
import { Opportunity } from "../../../../records/types/opportunity.record.ts";
import { Party } from "../../../../records/types/party.record.ts";
import { PriceList } from "../../../../records/types/price-list.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { ServiceEngagement } from "../../../../records/types/service-engagement.record.ts";
import { ServiceOffer } from "../../../../records/types/service-offer.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { TaxRegistration } from "../../../../records/types/tax-registration.record.ts";

const SaleWon = owed("sale-won", "trigger", "an event with no module yet", "a sale is won");
const ServiceMilestoneAccepted = owed("service-milestone-accepted", "trigger", "an event with no module yet", "a service milestone is accepted");
const BillingPeriodEnded = owed("billing-period-ended", "trigger", "a schedule with no module yet", "a billing period ends");

// APQC PCF 8.0, element 10743, name: "Invoice customer"
// APQC PCF 8.0, element 10743, definition: "Preparing detailed reports of customer purchases. Prepare a commercial document between the seller and customer with details about transaction. Detail the quantity purchased, price of products/services, date, parties involved, unique invoice number, and tax information."
// Ours, printed from the slots below, name: "Run the process for billing customers"
// Ours, printed from the slots below, definition: "Run the process for billing customers, so that billing customers comes out the same way each time, whoever does the work. What starts it is stated by the opportunity record and the service engagement record. What it takes in is stated by the customer account record, the product record, the service offer record, the tax registration record and the exchange rate record. The steps are stated by the process record. The rules it is held to are stated by nothing, because the design names no policy that billing is held to. What comes out is stated by the invoice record and the journal entry record. Whether it goes right is seen from the support case record and the invoice record. Who answers for it is stated by the process record and the element owners record. It starts when a sale is won, a service milestone is accepted or a billing period ends. It reads the customer, party, product, price list, service offer, service engagement, support case, ledger account, tax registration and exchange rate records. The finance agent performs it. It writes the invoice, journal entry and request records."
export const e9_2_2: Element = {
  id: "9.2.2", level: 3, parent: E9_2,
  pcf_id: 10743,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Invoice, words: "billing customers" }, {
    start: proposed([{ record: Opportunity }, { record: ServiceEngagement }], TEMPLATE_DRAFT),
    uses: proposed([{ record: CustomerAccount }, { record: Product }, { record: ServiceOffer }, { record: TaxRegistration }, { record: ExchangeRate }], TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed({ none: "the design names no policy that billing is held to" }, TEMPLATE_DRAFT),
    result: proposed([{ record: Invoice }, { record: JournalEntry }], TEMPLATE_DRAFT),
    watched: proposed([{ record: SupportCase }, { record: Invoice }], TEMPLATE_DRAFT),
    owner: proposed([{ record: Process }, { record: ElementOwners }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Invoice, type: "stored", place: "inside" },
    { record: JournalEntry, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], VIEW_AND_PROGRAM),
  output_types: proposed(["stored"], VIEW_AND_PROGRAM),
  inputs: proposed([
    { record: Customer, place: "inside" },
    { record: Party, place: "inside" },
    { record: Product, place: "inside" },
    { record: PriceList, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: LedgerAccount, place: "inside" },
    { record: TaxRegistration, place: "inside" },
    { record: ExchangeRate, place: "inside" },
  ], VIEW_AND_PROGRAM),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: SaleWon },
    { kind: "event", ref: ServiceMilestoneAccepted },
    { kind: "schedule", ref: BillingPeriodEnded },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E9_2_3,"kind":"input"},{"to":E9_3_2,"kind":"input"},{"to":E9_1_5,"kind":"input"},{"to":E9_2_4,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E9_3_4,"kind":"input"},{"to":E11_2_2,"kind":"input"},{"to":E13_6_6,"kind":"input"},{"to":E9_9_1,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E3_1_1,"kind":"input"},{"to":E3_3_5,"kind":"input"},{"to":E13_7_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
