import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_7_3, E13_8_5, E13_8_6 } from "../../../capabilities/handles.ts";
import { E12_3_1 } from "../../../external-relationships/handles.ts";
import { E9, E9_1_5, E9_2, E9_2_3_4, E9_3_2, E9_3_4 } from "../../handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { CollectionDecision, DelinquencyPolicyControl, FinanceAgent, Receivables, ReceivablesComputation, RecoveryRequest } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { CustomerAccount } from "../../../../records/types/customer-account.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { ElementOwners } from "../../../../records/types/element-owners.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Process } from "../../../../records/types/process.record.ts";

const InvoicePastDue = owed("invoice-past-due", "trigger", "a schedule with no module yet", "an invoice passes its due date");

// APQC PCF 8.0, element 10745, name: "Manage and process collections"
// APQC PCF 8.0, element 10745, definition: "Posting entries to respective accounts, and preparing accounts for receivables. Manage the cash collected by the business from its debtors. Record it in the books of accounts to provide clear information about the availability of the cash."
// Ours, printed from the slots below, name: "Run the process for collecting money customers are late in paying"
// Ours, printed from the slots below, definition: "Run the process for collecting money customers are late in paying, so that collecting money customers are late in paying comes out the same way each time, whoever does the work. What starts it is stated by the invoice record and receivables, which activity 9.2.3.4 computes. What it takes in is stated by the invoice record, the payment record and the customer account record. The steps are stated by the process record. The rules it is held to are stated by the policy record. What comes out is stated by the collection decision and the payment record. Whether it goes right is seen from receivables, which activity 9.2.3.4 computes. Who answers for it is stated by the process record and the element owners record. It starts when an invoice passes its due date. It reads the receivables, invoice, payment and customer account records. It is held to the delinquency policy and decision rights records. The finance agent performs it. It writes the policy and journal entry records. It records the collection decision. It raises a recovery request."
export const e9_2_4: Element = {
  id: "9.2.4", level: 3, parent: E9_2,
  pcf_id: 10745,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.38), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Invoice, words: "collecting money customers are late in paying" }, {
    start: proposed([{ record: Invoice }, { computed: ReceivablesComputation, from: E9_2_3_4 }], TEMPLATE_DRAFT),
    uses: proposed([{ record: Invoice }, { record: Payment }, { record: CustomerAccount }], TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    result: proposed([{ decision: CollectionDecision }, { record: Payment }], TEMPLATE_DRAFT),
    watched: proposed({ computed: ReceivablesComputation, from: E9_2_3_4 }, TEMPLATE_DRAFT),
    owner: proposed([{ record: Process }, { record: ElementOwners }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: CollectionDecision, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
    { record: JournalEntry, type: "stored", place: "inside" },
    { record: RecoveryRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Receivables, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DelinquencyPolicyControl, source: E9 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "schedule", ref: InvoicePastDue }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to provide clear information about the availability of the cash", DEFINITION_CUE, 1, ["grounded"]),
  arrows: proposed([{"to":E9_3_4,"kind":"input"},{"to":E9_3_2,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E9_1_5,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E12_3_1,"kind":"input"},{"to":E13_8_5,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
