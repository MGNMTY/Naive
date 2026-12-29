import { E9_2_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { FeedbackTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AdjustmentDecision, FinanceAgent } from "../../../../shared/owed.ts";
import { CustomerAccount } from "../../../../../records/types/customer-account.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 10812, name: "Discuss resolution with internal parties"
// APQC PCF 8.0, element 10812, definition: "Discussing and planning with internal parties (department heads, managers, and senior management) about rules to follow in coming months."
// Ours, printed from the slots below, name: "Gather the feedback on a disputed bill from colleagues who sold or delivered"
// Ours, printed from the slots below, definition: "Gather the feedback on a disputed bill from colleagues who sold or delivered, so that what people think of a disputed bill from colleagues who sold or delivered changes what the business does next. Who gave it is stated by nothing, because no record says which colleague was asked about a disputed bill. What it is about is stated by the invoice record and the support case record. What they said is stated by the adjustment decision. What it adds up to is stated by the adjustment decision. What was done with it is stated by the adjustment decision. It starts when a customer short-pays an invoice or a customer disputes an invoice. It reads the invoice, support case and customer account records. It is held to the adjustments policy record. The finance agent performs it. It records the adjustment decision."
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
  outputs: proposed([{ record: AdjustmentDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Invoice, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
