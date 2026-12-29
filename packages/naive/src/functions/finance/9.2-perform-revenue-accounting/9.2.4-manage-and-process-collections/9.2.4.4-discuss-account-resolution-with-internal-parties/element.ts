import { E9_2_3_4, E9_2_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { FeedbackTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CollectionDecision, DelinquencyPolicyControl, FinanceAgent, Receivables, ReceivablesComputation } from "../../../../shared/owed.ts";
import { CustomerAccount } from "../../../../../records/types/customer-account.record.ts";

// APQC PCF 8.0, element 10807, name: "Discuss account resolution with internal parties"
// APQC PCF 8.0, element 10807, definition: "Determining rules for handling accounts. Discuss and plan with internal parties (department heads, managers, and senior management) about rules to follow in coming months."
// Ours, printed from the slots below, name: "Gather the feedback on a late account from colleagues who know the customer"
// Ours, printed from the slots below, definition: "Gather the feedback on a late account from colleagues who know the customer, so that what people think of a late account from colleagues who know the customer changes what the business does next. Who gave it is stated by nothing, because no record says which colleague was asked about a late account. What it is about is stated by the customer account record and receivables, which activity 9.2.3.4 computes. What they said is stated by nothing, because no record holds what each colleague said. What it adds up to is stated by the collection decision. What was done with it is stated by the collection decision. It starts when an invoice passes its due date. It reads the receivables and customer account records. It is held to the delinquency policy record. The finance agent performs it. It records the collection decision."
export const e9_2_4_4: Element = {
  id: "9.2.4.4", level: 4, parent: E9_2_4,
  pcf_id: 10807,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.51), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FeedbackTemplate, { of: CustomerAccount, words: "a late account from colleagues who know the customer" }, {
    from: proposed({ none: "no record says which colleague was asked about a late account" }, TEMPLATE_DRAFT),
    about: proposed([{ record: CustomerAccount }, { computed: ReceivablesComputation, from: E9_2_3_4 }], TEMPLATE_DRAFT),
    says: proposed({ none: "no record holds what each colleague said" }, TEMPLATE_DRAFT),
    means: proposed({ decision: CollectionDecision }, TEMPLATE_DRAFT),
    answer: proposed({ decision: CollectionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CollectionDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Receivables, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DelinquencyPolicyControl, source: E9_2_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
