import { E6_2_2, E6_5_1_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { NeedTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CustomerServiceAgent, QuestionCluster, QuestionClusterComputation } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Activity } from "../../../../../records/types/activity.record.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 13482, name: "Analyze problems, requests, and inquiries"
// APQC PCF 8.0, element 13482, definition: "Analyzing various requests and inquiries from customers regarding products/services. Provide answers and offerings to satisfy the customer's needs."
// Ours, printed from the slots below, name: "Analyze each need of a customer who asks for help"
// Ours, printed from the slots below, definition: "Analyze each need of a customer who asks for help, so that the business can tell which needs of a customer who asks for help are worth meeting, and when one has been met. Who has it is stated by the support case record and the relationship record. What is lacking is stated by the support case record and the activity record. Whether it is needed or wanted is stated by the support case record. How often it is felt, and what it costs, is stated by the support case record and question cluster, which activity 6.5.1.2 computes. How it is met today is stated by the product record and the knowledge article record. That it is real is shown by the activity record. What would count as met is stated by the support case record. It starts when a customer request opens on a support channel or a question cluster's help article is approved and its open requests wait. It reads the support case, activity, question cluster and product records. It is held to the support policy record. The customer service agent performs it. It writes the support case record."
export const e6_2_2_2: Element = {
  id: "6.2.2.2", level: 4, parent: E6_2_2,
  pcf_id: 13482,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.68), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(NeedTemplate, { of: SupportCase, words: "a customer who asks for help" }, {
    who: proposed([{ record: SupportCase }, { record: Relationship }], TEMPLATE_DRAFT),
    lack: proposed([{ record: SupportCase }, { record: Activity }], TEMPLATE_DRAFT),
    kind: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    weight: proposed([{ record: SupportCase }, { computed: QuestionClusterComputation, from: E6_5_1_2 }], TEMPLATE_DRAFT),
    met_today: proposed([{ record: Product }, { record: KnowledgeArticle }], TEMPLATE_DRAFT),
    evidence: proposed({ record: Activity }, TEMPLATE_DRAFT),
    met_when: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupportCase, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Activity, place: "inside" },
    { record: QuestionCluster, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: SupportPolicy, source: E6_2_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to satisfy the customer 's needs", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};
