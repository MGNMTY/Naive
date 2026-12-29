import { E3_2_7, E3_2_7_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { LoyaltyPerformance, LoyaltyPerformanceComputation, MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { CustomerAccount } from "../../../../../records/types/customer-account.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { LoyaltyProgram } from "../../../../../records/types/loyalty-program.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";

// APQC PCF 8.0, element 18927, name: "Optimize loyalty program value to both the enterprise and the customer"
// APQC PCF 8.0, element 18927, definition: "Enhancing the customer loyalty program so that it will yield maximum value both for the company and for the patrons enrolled in the program, increasing customer retention and continued engagement."
// Ours, printed from the slots below, name: "Make each change to the loyalty program"
// Ours, printed from the slots below, definition: "Make each change to the loyalty program, so that the loyalty program is altered on purpose, and what depended on the old way still works. What is altered is stated by the loyalty program record. Why it is made is stated by loyalty performance, which activity 3.2.7.4 computes. Whom and what it touches is stated by the customer account record and the obligation record. What could go wrong is stated by nothing, because no record says what could go wrong when members' rewards change. How it is undone is stated by nothing, because the program keeps no earlier version to go back to. It is approved only by the decision rights record. That it took hold is shown by loyalty performance, which activity 3.2.7.4 computes. It starts when the loyalty performance record is written. It reads the loyalty program, loyalty performance and obligation records. It is held to the publication policy and decision rights records. The marketing and sales agent performs it. It writes the loyalty program record."
export const e3_2_7_5: Element = {
  id: "3.2.7.5", level: 4, parent: E3_2_7,
  pcf_id: 18927,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: LoyaltyProgram, words: "the loyalty program" }, {
    from_to: proposed({ record: LoyaltyProgram }, TEMPLATE_DRAFT),
    reason: proposed({ computed: LoyaltyPerformanceComputation, from: E3_2_7_4 }, TEMPLATE_DRAFT),
    touches: proposed([{ record: CustomerAccount }, { record: Obligation }], TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what could go wrong when members' rewards change" }, TEMPLATE_DRAFT),
    back: proposed({ none: "the program keeps no earlier version to go back to" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ computed: LoyaltyPerformanceComputation, from: E3_2_7_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: LoyaltyProgram, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: LoyaltyProgram, place: "inside" },
    { record: LoyaltyPerformance, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PublicationPolicy, source: E3_2_7 },
    { ref: DecisionRights, source: E3_2_7 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("it will yield maximum value both for the company", DEFINITION_CUE, 0.93, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
