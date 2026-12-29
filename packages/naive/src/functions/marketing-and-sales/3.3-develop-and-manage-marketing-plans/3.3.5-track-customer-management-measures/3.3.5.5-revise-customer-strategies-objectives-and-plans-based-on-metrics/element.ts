import { E3_3_5, E3_3_5_3, E3_3_5_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CustomerManagementMeasuresDecision, CustomerMeasures, CustomerMeasuresComputation, MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { CustomerAccount } from "../../../../../records/types/customer-account.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { MarketingPlan } from "../../../../../records/types/marketing-plan.record.ts";

// APQC PCF 8.0, element 10177, name: "Revise customer strategies, objectives, and plans based on metrics"
// APQC PCF 8.0, element 10177, definition: "Reviewing and reappraising the strategies, objectives, and plans for all customer- centered processes. Revisit all customer-focused processes and activities--which relate to their acquisition, conversion, and retention--with the objective of revising them in light of customer analysis. Revise accordingly."
// Ours, printed from the slots below, name: "Make each change to how the business wins and keeps customers"
// Ours, printed from the slots below, definition: "Make each change to how the business wins and keeps customers, so that how the business wins and keeps customers is altered on purpose, and what depended on the old way still works. What is altered is stated by the marketing plan record and the customer account record. Why it is made is stated by customer measures, which activity 3.3.5.4 computes. Whom and what it touches is stated by the customer account record. What could go wrong is stated by nothing, because no record says what could go wrong when a customer plan changes. How it is undone is stated by nothing, because neither the marketing plan nor a customer account keeps an earlier version. It is approved only by the decision rights record. That it took hold is shown by customer measures, which activity 3.3.5.3 computes. It starts when the customer measures record is written. It reads the customer measures, marketing plan and customer account records. It is held to the customer management measures record. The marketing and sales agent performs it. It writes the marketing plan and customer account records."
export const e3_3_5_5: Element = {
  id: "3.3.5.5", level: 4, parent: E3_3_5,
  pcf_id: 10177,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: MarketingPlan, words: "how the business wins and keeps customers" }, {
    from_to: proposed([{ record: MarketingPlan }, { record: CustomerAccount }], TEMPLATE_DRAFT),
    reason: proposed({ computed: CustomerMeasuresComputation, from: E3_3_5_4 }, TEMPLATE_DRAFT),
    touches: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what could go wrong when a customer plan changes" }, TEMPLATE_DRAFT),
    back: proposed({ none: "neither the marketing plan nor a customer account keeps an earlier version" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ computed: CustomerMeasuresComputation, from: E3_3_5_3 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: MarketingPlan, type: "stored", place: "inside" },
    { record: CustomerAccount, type: "stored", place: "inside" },
  ],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerMeasures, place: "inside" },
    { record: MarketingPlan, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: CustomerManagementMeasuresDecision, source: E3_3_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
