import { E9_2_1, E9_2_1_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CreditDecision, CreditPolicyControl, CreditScore, CreditScoreComputation, FinanceAgent } from "../../../../shared/owed.ts";
import { CustomerAccount } from "../../../../../records/types/customer-account.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 10790, name: "Analyze/Approve new account applications"
// APQC PCF 8.0, element 10790, definition: "Checking and accepting new requests based on eligibility criteria. Analyze the status of applicants and requirements to be met for a new account."
// Ours, printed from the slots below, name: "Make the decision about credit for a new customer who asks for it"
// Ours, printed from the slots below, definition: "Make the decision about credit for a new customer who asks for it, so that the choice about credit for a new customer who asks for it is made once, by the one who may make it, for reasons that can be read later. The question is stated by the credit decision and the opportunity record. What could be chosen is stated by the credit decision. The options are judged by the policy record. What is known about each option is stated by credit score, which activity 9.2.1.3 computes and the opportunity record. Who may decide is stated by the decision rights record. What follows from it is stated by the invoice record. It starts when a new customer asks for terms or a scheduled credit review falls due. It reads the opportunity, customer account and credit score records. It is held to the credit policy and decision rights records. The finance agent performs it. It records the credit decision."
export const e9_2_1_2: Element = {
  id: "9.2.1.2", level: 4, parent: E9_2_1,
  pcf_id: 10790,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Opportunity, words: "credit for a new customer who asks for it" }, {
    question: proposed([{ decision: CreditDecision }, { record: Opportunity }], TEMPLATE_DRAFT),
    options: proposed({ decision: CreditDecision }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Policy }, TEMPLATE_DRAFT),
    evidence: proposed([{ computed: CreditScoreComputation, from: E9_2_1_3 }, { record: Opportunity }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: Invoice }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CreditDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: CustomerAccount, place: "inside" },
    { record: CreditScore, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: CreditPolicyControl, source: E9_2_1 },
    { ref: DecisionRights, source: E9_2_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
