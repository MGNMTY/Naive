import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProductTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_1_1_2, E5_4_2 } from "../../../handles.ts";
import { EngagementMarginComputation, Founder } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";
import { ServiceSolution } from "../../../../../records/types/service-solution.record.ts";

// APQC PCF 8.0, element 20076, name: "Deploy solution"
// APQC PCF 8.0, element 20076, definition: "Providing the customer with promised services and solutions."
// Ours, printed from the slots below, name: "Hand over each product or service in the finished solution"
// Ours, printed from the slots below, definition: "Hand over each product or service in the finished solution, so that the customers the finished solution is for get what they pay for, and the business earns from it. Which customers it is for is stated by the service engagement record. What it does for them is stated by the service solution record. What it is made of is stated by the service solution record. What it costs them is stated by the service engagement record. How it reaches them is stated by the service engagement record. Whether it is being made, sold or withdrawn is stated by the service engagement record. What it earns is seen from engagement margin, which activity 5.1.1.2 computes. It starts when a deliverable of an active service engagement is due to start or a change to a service engagement is raised. It reads the service engagement and service solution records. It is held to the decision rights record. The founder performs it. It writes the service engagement and service solution records."
export const e5_4_2_7: Element = {
  id: "5.4.2.7", level: 4, parent: E5_4_2,
  pcf_id: 20076,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.44), content: proposed("hand over", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProductTemplate, { of: ServiceEngagement, words: "the finished solution" }, {
    for: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    benefit: proposed({ record: ServiceSolution }, TEMPLATE_DRAFT),
    made_of: proposed({ record: ServiceSolution }, TEMPLATE_DRAFT),
    price: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    delivered: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    stage: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    earns: proposed({ computed: EngagementMarginComputation, from: E5_1_1_2 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ServiceEngagement, type: "stored", place: "inside" },
    { record: ServiceSolution, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceEngagement, place: "inside" },
    { record: ServiceSolution, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E5_4_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
