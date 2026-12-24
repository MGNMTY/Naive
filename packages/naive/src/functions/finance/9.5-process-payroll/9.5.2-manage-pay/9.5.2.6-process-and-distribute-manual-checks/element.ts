import { E9_5_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { TransactionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { MoneyAccount } from "../../../../../records/types/money-account.record.ts";
import { PayRun } from "../../../../../records/types/pay-run.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";
import { People } from "../../../../../records/types/people.record.ts";

// APQC PCF 8.0, element 10863, name: "Process and distribute manual checks"
// APQC PCF 8.0, element 10863, definition: "Handling incorrect/omitted salary payments."
// Ours, printed from the slots below, name: "Make by hand each transaction for pay that was missed or wrong"
// Ours, printed from the slots below, definition: "Make by hand each transaction for pay that was missed or wrong, so that the money for pay that was missed or wrong moves once, to the right party, for a reason anyone can check. Who pays, and who is paid, is stated by the payment record and the people record. How much is stated by the payment record. What entitles it is stated by the pay run record. When it is due, and when it moved, is stated by the payment record. It is approved only by the decision rights record and the delegation record. Where it is booked is stated by the journal entry record. It starts when the pay run record is written. It reads the pay run, people and money account records. It is held to the decision rights and delegation records. The founder performs it. It writes the payment record."
export const e9_5_2_6: Element = {
  id: "9.5.2.6", level: 4, parent: E9_5_2,
  pcf_id: 10863,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.35), content: proposed("make by hand", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TransactionTemplate, { of: Payment, words: "pay that was missed or wrong" }, {
    parties: proposed([{ record: Payment }, { record: People }], TEMPLATE_DRAFT),
    amount: proposed({ record: Payment }, TEMPLATE_DRAFT),
    reason: proposed({ record: PayRun }, TEMPLATE_DRAFT),
    date: proposed({ record: Payment }, TEMPLATE_DRAFT),
    approved_by: proposed([{ record: DecisionRights }, { record: Delegation }], TEMPLATE_DRAFT),
    booked: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Payment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PayRun, place: "inside" },
    { record: People, place: "inside" },
    { record: MoneyAccount, place: "inside" },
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
