import { E9_5_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { TransactionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { MoneyAccount } from "../../../../../records/types/money-account.record.ts";
import { PayRun } from "../../../../../records/types/pay-run.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";

// APQC PCF 8.0, element 10862, name: "Process and distribute payments"
// APQC PCF 8.0, element 10862, definition: "Processing and distributing salaries to all employees. Execute the payroll management function through the dispensation of employee salaries. Leverage a centralized database of all payroll expenses."
// Ours, printed from the slots below, name: "Send each transaction for each person's pay for the period"
// Ours, printed from the slots below, definition: "Send each transaction for each person's pay for the period, so that the money for each person's pay for the period moves once, to the right party, for a reason anyone can check. Who pays, and who is paid, is stated by the pay run record and the payment record. How much is stated by the pay run record. What entitles it is stated by the pay run record. When it is due, and when it moved, is stated by the pay run record and the payment record. It is approved only by the decision rights record and the delegation record. Where it is booked is stated by the journal entry record. It starts when the pay run record is written. It reads the pay run, money account and connection records. It is held to the decision rights and delegation records. The founder performs it. It writes the payment record."
export const e9_5_2_5: Element = {
  id: "9.5.2.5", level: 4, parent: E9_5_2,
  pcf_id: 10862,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.55), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TransactionTemplate, { of: Payment, words: "each person's pay for the period" }, {
    parties: proposed([{ record: PayRun }, { record: Payment }], TEMPLATE_DRAFT),
    amount: proposed({ record: PayRun }, TEMPLATE_DRAFT),
    reason: proposed({ record: PayRun }, TEMPLATE_DRAFT),
    date: proposed([{ record: PayRun }, { record: Payment }], TEMPLATE_DRAFT),
    approved_by: proposed([{ record: DecisionRights }, { record: Delegation }], TEMPLATE_DRAFT),
    booked: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Payment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PayRun, place: "inside" },
    { record: MoneyAccount, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E9_5_2 },
    { ref: Delegation, source: E9_5_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
