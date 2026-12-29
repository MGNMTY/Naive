import { E9_2_1, E9_2_1_4, E9_2_3_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ForecastTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CreditPolicyControl, CreditScore, CreditScoreComputation, FinanceAgent, Receivables, ReceivablesComputation } from "../../../../shared/owed.ts";
import { CustomerAccount } from "../../../../../records/types/customer-account.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";

// APQC PCF 8.0, element 14188, name: "Forecast credit scoring requirement"
// APQC PCF 8.0, element 14188, definition: "Planning credit score requirements based on established credit policies."
// Ours, printed from the slots below, name: "Prepare the forecast of demand for credit"
// Ours, printed from the slots below, definition: "Prepare the forecast of demand for credit, so that the business prepares for the demand for credit it is likely to see, and learns how far off it was. What is expected is stated by credit score, which activity 9.2.1.4 computes. The period it is for is stated by the opportunity record. It is worked out from the opportunity record and receivables, which activity 9.2.3.4 computes. What it takes for granted is stated by nothing, because no record says what the credit forecast takes for granted. The certainty is stated by nothing, because no record says how sure the credit forecast is. How far off it turned out is seen from nothing, because no record sets the credit forecast beside the credit later given. It starts when a new customer asks for terms or a scheduled credit review falls due. It reads the opportunity, receivables and customer account records. It is held to the credit policy record. The finance agent performs it. It computes credit score."
export const e9_2_1_4: Element = {
  id: "9.2.1.4", level: 4, parent: E9_2_1,
  pcf_id: 14188,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.5), content: proposed("prepare", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ForecastTemplate, { of: Opportunity, words: "demand for credit" }, {
    figure: proposed({ computed: CreditScoreComputation, from: E9_2_1_4 }, TEMPLATE_DRAFT),
    horizon: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    basis: proposed([{ record: Opportunity }, { computed: ReceivablesComputation, from: E9_2_3_4 }], TEMPLATE_DRAFT),
    assumes: proposed({ none: "no record says what the credit forecast takes for granted" }, TEMPLATE_DRAFT),
    sure: proposed({ none: "no record says how sure the credit forecast is" }, TEMPLATE_DRAFT),
    error: proposed({ none: "no record sets the credit forecast beside the credit later given" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CreditScore, type: "computed", place: "inside", by: CreditScoreComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: Receivables, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: CreditPolicyControl, source: E9_2_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
