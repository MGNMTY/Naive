// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E9, E9_2_3_4 } from "./handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { ProcessTemplate } from "../../metamodel/head-nouns.ts";
import { ElementOwners } from "../../../records/types/element-owners.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { Opportunity } from "../../../records/types/opportunity.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { ServiceEngagement } from "../../../records/types/service-engagement.record.ts";
import { ServiceOffer } from "../../../records/types/service-offer.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ReceivablesComputation = owed("receivables", "computation", "a computation with no module yet");
const CustomerAccount = owed("customer-account", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10729, name: "Perform revenue accounting"
// APQC PCF 8.0, element 10729, definition: "Comparing revenue targets to reality. Review all transactions and entries passed in final accounts in a year in order to examine profits. Suggested KPIs"
// Ours, printed from the slots below, name: "Run the process for getting paid by customers"
// Ours, printed from the slots below, definition: "Run the process for getting paid by customers, so that getting paid by customers comes out the same way each time, whoever does the work. What starts it is stated by the opportunity record, the service engagement record and the process record. What it takes in is stated by the customer account record, the product record and the service offer record. The steps are stated by the process record. The rules it is held to are stated by the policy record. What comes out is stated by the payment record and the journal entry record. Whether it goes right is seen from receivables, which activity 9.2.3.4 computes. Who answers for it is stated by the element owners record. It starts when a new customer asks for terms, a scheduled credit review falls due, a sale is won, a service milestone is accepted, a billing period ends, the bank sync reports money in, an invoice passes its due date, a customer short-pays an invoice or a customer disputes an invoice. It reads the opportunity, service engagement, ledger account, tax registration, exchange rate, money account, connection, support case, service offer, product and customer account records. It is held to the credit policy, AR policy, delinquency policy, decision rights and adjustments policy records. The finance agent performs it. It writes the payment, invoice, policy and journal entry records. It records the credit, collection and adjustment decisions. It raises an account status request, a request to fix billing data, a recovery request and a request to answer customer. It computes credit score and receivables. It compiles credit and collection report."
export const e9_2: Element = {
  id: "9.2", level: 2, parent: E9,
  pcf_id: 10729,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.52), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: CustomerAccount, words: "getting paid by customers" }, {
    start: proposed([{ record: Opportunity }, { record: ServiceEngagement }, { record: Process }], TEMPLATE_DRAFT),
    uses: proposed([{ record: CustomerAccount }, { record: Product }, { record: ServiceOffer }], TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    result: proposed([{ record: Payment }, { record: JournalEntry }], TEMPLATE_DRAFT),
    watched: proposed({ computed: ReceivablesComputation, from: E9_2_3_4 }, TEMPLATE_DRAFT),
    owner: proposed({ record: ElementOwners }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: derived(outputsOfItsProcesses),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: derived(inputsFromOutside),
  controls: derived(controlsOfItsProcesses),
  mechanism: derived(roleOfItsProcesses),
  trigger: derived(startsOfItsProcesses),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("examine profits", DEFINITION_CUE, 0.95, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
