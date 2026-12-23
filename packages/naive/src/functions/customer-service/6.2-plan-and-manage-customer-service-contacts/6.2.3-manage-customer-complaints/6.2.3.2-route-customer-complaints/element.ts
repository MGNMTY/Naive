import { E6_2_3, E6_2_3_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CustomerServiceAgent, FileBugRequest, InternationalComplaintsHandlingStandardControl } from "../../../../shared/owed.ts";
import { Bug } from "../../../../../records/types/bug.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 10398, name: "Route customer complaints"
// APQC PCF 8.0, element 10398, definition: "Routing any complaints or grievances received from customers in order to address them in the most appropriate manner. Direct complaints to the best suited personnel or system. Implement a system or procedure capable of efficiently channeling the various objections, complaints, and criticism from customers over the offerings provided by the organization."
// Ours, printed from the slots below, name: "Make the decision about who handles a complaint"
// Ours, printed from the slots below, definition: "Make the decision about who handles a complaint, so that the choice about who handles a complaint is made once, by the one who may make it, for reasons that can be read later. The question is stated by the support case record. What could be chosen is stated by the team plan record. The options are judged by the support policy record. What is known about each option is stated by the support case record, the product record, the bug record and the risk record. Who may decide is stated by the support policy record. What follows from it is stated by the support case record and a request to file bug that activity 6.2.3.2 raises. It starts when a customer request is classed as a complaint or a support case is reclassed as a complaint. It reads the support case, product, bug and risk records. It is held to the support policy and international complaints handling standard records. The customer service agent performs it. It writes the support case record. It raises a request to file bug."
export const e6_2_3_2: Element = {
  id: "6.2.3.2", level: 4, parent: E6_2_3,
  pcf_id: 10398,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.69), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: SupportCase, words: "who handles a complaint" }, {
    question: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    options: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    criteria: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: SupportCase }, { record: Product }, { record: Bug }, { record: Risk }], TEMPLATE_DRAFT),
    decider: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    consequences: proposed([{ record: SupportCase }, { request: FileBugRequest, raised_by: E6_2_3_2 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SupportCase, type: "stored", place: "inside" },
    { record: FileBugRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Product, place: "inside" },
    { record: Bug, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: SupportPolicy, source: E6_2_3 },
    { ref: InternationalComplaintsHandlingStandardControl, source: E6_2_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("customers in order to address them in the most appropriate manner", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
