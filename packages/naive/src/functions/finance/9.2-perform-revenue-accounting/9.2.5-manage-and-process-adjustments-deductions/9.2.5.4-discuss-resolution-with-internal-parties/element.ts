import { E9_2_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { FeedbackTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, PROGRAM_SLOTS, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AdjustmentDecision, FinanceAgent } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { Meeting } from "../../../../../records/types/meeting.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 10812, name: "Discuss resolution with internal parties"
// APQC PCF 8.0, element 10812, definition: "Discussing and planning with internal parties (department heads, managers, and senior management) about rules to follow in coming months."
// Ours, printed from the slots below, name: "Gather the feedback on a disputed bill from colleagues who sold or delivered"
// Ours, printed from the slots below, definition: "Gather the feedback on a disputed bill from colleagues who sold or delivered, so that what people think of a disputed bill from colleagues who sold or delivered changes what the business does next. Who gave it is stated by nothing, because no record says which colleague was asked about a disputed bill. What it is about is stated by the invoice record and the support case record. What they said is stated by the adjustment decision. What it adds up to is stated by the adjustment decision. What was done with it is stated by the adjustment decision. It starts when a customer short-pays an invoice or a customer disputes an invoice. It reads the invoice, support case and decision record records. It is held to the policy record. The finance agent performs it. It writes the decision record and meeting records."
export const e9_2_5_4: Element = {
  id: "9.2.5.4", level: 4, parent: E9_2_5,
  pcf_id: 10812,
  verb: { generic: proposed("combine", TEMPLATE_DRAFT), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FeedbackTemplate, { of: SupportCase, words: "a disputed bill from colleagues who sold or delivered" }, {
    from: proposed({ none: "no record says which colleague was asked about a disputed bill" }, TEMPLATE_DRAFT),
    about: proposed([{ record: Invoice }, { record: SupportCase }], TEMPLATE_DRAFT),
    says: proposed({ decision: AdjustmentDecision }, TEMPLATE_DRAFT),
    means: proposed({ decision: AdjustmentDecision }, TEMPLATE_DRAFT),
    answer: proposed({ decision: AdjustmentDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Meeting, type: "stored", place: "inside" },
  ], PROGRAM_SLOTS),
  output_types: proposed(["stored"], PROGRAM_SLOTS),
  inputs: proposed([
    { record: Invoice, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: DecisionRecord, place: "inside" },
  ], PROGRAM_SLOTS),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
