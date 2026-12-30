import { E9_2_1, E9_2_1_3, E9_2_1_7, E9_2_3_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PROGRAM_SLOTS, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AccountStatusRequest, CreditDecision, CreditScoreComputation, FinanceAgent, ReceivablesComputation } from "../../../../shared/owed.ts";
import { CustomerAccount } from "../../../../../records/types/customer-account.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { CreditReview } from "../../../../../records/types/credit-review.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 10791, name: "Review existing accounts"
// APQC PCF 8.0, element 10791, definition: "Evaluating existing account holders and their past performance. Regularly review existing accounts to get the required information about the status at present."
// Ours, printed from the slots below, name: "Review the decision about credit an existing customer already has"
// Ours, printed from the slots below, definition: "Review the decision about credit an existing customer already has, so that the choice about credit an existing customer already has is made once, by the one who may make it, for reasons that can be read later. The question is stated by the credit decision. What could be chosen is stated by the credit decision. The options are judged by the policy record. What is known about each option is stated by receivables, which activity 9.2.3.4 computes, credit score, which activity 9.2.1.3 computes and the payment record. Who may decide is stated by the decision rights record. What follows from it is stated by an account status request that activity 9.2.1.7 raises. It starts when a new customer asks for terms or a scheduled credit review falls due. It reads the invoice, payment, decision record, interaction and journal entry records. It is held to the policy and decision rights records. The finance agent performs it. It writes the decision record and credit review records."
export const e9_2_1_5: Element = {
  id: "9.2.1.5", level: 4, parent: E9_2_1,
  pcf_id: 10791,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.64), content: proposed("review", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(DecisionTemplate, { of: CustomerAccount, words: "credit an existing customer already has" }, {
    question: proposed({ decision: CreditDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: CreditDecision }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Policy }, TEMPLATE_DRAFT),
    evidence: proposed([{ computed: ReceivablesComputation, from: E9_2_3_4 }, { computed: CreditScoreComputation, from: E9_2_1_3 }, { record: Payment }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ request: AccountStatusRequest, raised_by: E9_2_1_7 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: CreditReview, type: "stored", place: "inside" },
  ], PROGRAM_SLOTS),
  output_types: proposed(["stored"], PROGRAM_SLOTS),
  inputs: proposed([
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
    { record: DecisionRecord, place: "inside" },
    { record: Interaction, place: "inside" },
    { record: JournalEntry, place: "inside" },
  ], PROGRAM_SLOTS),
  controls: proposed([
    { ref: Policy, source: E9_2_1 },
    { ref: DecisionRights, source: E9_2_1 },
  ], PROGRAM_SLOTS),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to get the required information about the status at present", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
