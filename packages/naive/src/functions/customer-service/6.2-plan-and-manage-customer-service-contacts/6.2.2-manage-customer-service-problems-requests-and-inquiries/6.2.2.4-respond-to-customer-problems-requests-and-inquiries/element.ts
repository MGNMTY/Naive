import { E6_2_2 } from "../../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CommunicationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ClusterArticleApproved, ConsentControl, CustomerServiceAgent, HelpArticle, QuestionCluster, ReplyDocument } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Activity } from "../../../../../records/types/activity.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10396, name: "Respond to customer problems, requests, and inquiries"
// APQC PCF 8.0, element 10396, definition: "Responding to customer requests by email, conversation, interactive voice response, mail, etc. with the most appropriate reply. Instill a robust process to locate the right information for a solution to a customer's problem."
// Ours, printed from the slots below, name: "Send the communication about the answer to a customer's question"
// Ours, printed from the slots below, definition: "Send the communication about the answer to a customer's question, so that the people the answer to a customer's question matters to know what they need to know, in time to use it. Whom it is for is stated by the support case record and the relationship record. What it says is stated by the reply record and the help article record. In whose name it is sent is stated by the publication policy record. Where and when it reaches them is stated by the support case record and the support policy record. What it changed is seen from the support case record. It goes out only once approved by the publication policy record and the decision rights record. It starts when a question cluster's help article is approved and its open requests wait. It reads the support case, request, activity, support policy, product, help article, knowledge article and question cluster records. It is held to the support policy, consent and publication policy records. The customer service agent performs it. It writes the support case and help article records. It compiles reply."
export const e6_2_2_4: Element = {
  id: "6.2.2.4", level: 4, parent: E6_2_2,
  pcf_id: 10396,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.46), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: SupportCase, words: "the answer to a customer's question" }, {
    audience: proposed([{ record: SupportCase }, { record: Relationship }], TEMPLATE_DRAFT),
    message: proposed([{ record: ReplyDocument }, { record: HelpArticle }], TEMPLATE_DRAFT),
    sender: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    channel: proposed([{ record: SupportCase }, { record: SupportPolicy }], TEMPLATE_DRAFT),
    effect: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    approved_by: proposed([{ record: PublicationPolicy }, { record: DecisionRights }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SupportCase, type: "stored", place: "inside" },
    { record: HelpArticle, type: "stored", place: "inside" },
    { record: ReplyDocument, type: "compiled", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Request, place: "inside" },
    { record: Activity, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: Product, place: "inside" },
    { record: HelpArticle, place: "inside" },
    { record: KnowledgeArticle, place: "inside" },
    { record: QuestionCluster, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: SupportPolicy, source: E6_2_2 },
    { ref: ConsentControl, source: E6_2_2 },
    { ref: PublicationPolicy, source: E6_2_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "event", ref: ClusterArticleApproved }], CONTRACT_CHOICE),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to locate the right information for a solution to a customer 's problem", DEFINITION_CUE, 0.77),
  arrows: derived(readersOfWhatItWrites),
};
