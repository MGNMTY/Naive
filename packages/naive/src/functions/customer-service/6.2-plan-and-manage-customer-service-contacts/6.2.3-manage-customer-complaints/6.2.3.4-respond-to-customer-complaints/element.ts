import { E6_2_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CommunicationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CustomerServiceAgent, InternationalComplaintsHandlingStandardControl, RedressDecision, ReplyDocument } from "../../../../shared/owed.ts";
import { Activity } from "../../../../../records/types/activity.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";

// APQC PCF 8.0, element 10400, name: "Respond to customer complaints"
// APQC PCF 8.0, element 10400, definition: "Responding to customer complaints including all activities necessitated to service any objections, complaints, or grievances with the most appropriate reply. Source the right information to formulate a response that eases the discomfort being experienced by the customer. (Closely coordinate with Resolve customer complaints [10399].)"
// Ours, printed from the slots below, name: "Send the communication about how a customer's complaint was settled"
// Ours, printed from the slots below, definition: "Send the communication about how a customer's complaint was settled, so that the people how a customer's complaint was settled matters to know what they need to know, in time to use it. Whom it is for is stated by the support case record. What it says is stated by the reply record and the redress decision. In whose name it is sent is stated by nothing, because no record says in whose name a private reply is sent. Where and when it reaches them is stated by the support case record and the support policy record. What it changed is seen from the support case record. It goes out only once approved by the decision rights record. It starts when the redress decision is taken. It reads the support case, redress, request, activity and knowledge article records. It is held to the support policy and international complaints handling standard records. The customer service agent performs it. It writes the support case and knowledge article records. It compiles reply."
export const e6_2_3_4: Element = {
  id: "6.2.3.4", level: 4, parent: E6_2_3,
  pcf_id: 10400,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.48), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: RedressDecision, words: "how a customer's complaint was settled" }, {
    audience: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    message: proposed([{ record: ReplyDocument }, { decision: RedressDecision }], TEMPLATE_DRAFT),
    sender: proposed({ none: "no record says in whose name a private reply is sent" }, TEMPLATE_DRAFT),
    channel: proposed([{ record: SupportCase }, { record: SupportPolicy }], TEMPLATE_DRAFT),
    effect: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SupportCase, type: "stored", place: "inside" },
    { record: KnowledgeArticle, type: "stored", place: "inside" },
    { record: ReplyDocument, type: "compiled", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: RedressDecision, place: "inside" },
    { record: Request, place: "inside" },
    { record: Activity, place: "inside" },
    { record: KnowledgeArticle, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: SupportPolicy, source: E6_2_3 },
    { ref: InternationalComplaintsHandlingStandardControl, source: E6_2_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to formulate a response that eases the discomfort being experienced by the customer", DEFINITION_CUE, 0.96, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
