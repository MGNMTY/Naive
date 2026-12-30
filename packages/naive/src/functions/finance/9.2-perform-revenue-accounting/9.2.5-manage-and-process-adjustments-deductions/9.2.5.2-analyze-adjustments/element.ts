import { E9_2_5 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PROGRAM_SLOTS, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AdjustmentDecision, Founder } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 10810, name: "Analyze adjustments"
// APQC PCF 8.0, element 10810, definition: "Checking changes made in accounts during the year. Examine the alterations made in final accounts to rectify errors/omissions."
// Ours, printed from the slots below, name: "Make the decision about an amount a customer disputes or holds back"
// Ours, printed from the slots below, definition: "Make the decision about an amount a customer disputes or holds back, so that the choice about an amount a customer disputes or holds back is made once, by the one who may make it, for reasons that can be read later. The question is stated by the adjustment decision. What could be chosen is stated by the adjustment decision. The options are judged by the policy record. What is known about each option is stated by the invoice record, the payment record and the support case record. Who may decide is stated by the decision rights record. What follows from it is stated by the invoice record and the journal entry record. It starts when a customer short-pays an invoice or a customer disputes an invoice. It reads the invoice, support case and journal entry records. It is held to the policy record. The founder performs it. It writes the decision record record."
export const e9_2_5_2: Element = {
  id: "9.2.5.2", level: 4, parent: E9_2_5,
  pcf_id: 10810,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.52), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Invoice, words: "an amount a customer disputes or holds back" }, {
    question: proposed({ decision: AdjustmentDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: AdjustmentDecision }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Policy }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Invoice }, { record: Payment }, { record: SupportCase }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ record: Invoice }, { record: JournalEntry }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DecisionRecord, type: "stored", place: "inside" }], PROGRAM_SLOTS),
  output_types: proposed(["stored"], PROGRAM_SLOTS),
  inputs: proposed([
    { record: Invoice, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: JournalEntry, place: "inside" },
  ], PROGRAM_SLOTS),
  controls: proposed([{ ref: Policy, source: E9_2_5 }], PROGRAM_SLOTS),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to rectify errors / omissions", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};
