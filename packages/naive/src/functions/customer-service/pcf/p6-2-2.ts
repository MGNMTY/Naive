// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E6, E6_2, E6_2_2, E6_2_2_3, E6_2_2_6, E6_5_1_2 } from "./handles.ts";
import { E13_7_3, E13_8_4 } from "../../capabilities/pcf/handles.ts";
import { E3_3_5 } from "../../marketing-and-sales/pcf/handles.ts";
import { E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { CommunicationTemplate, IssueTemplate, NeedTemplate, RequestTemplate, SalesOpportunity } from "../../metamodel/head-nouns.ts";
import { Activity } from "../../../records/types/activity.record.ts";
import { Bug } from "../../../records/types/bug.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { KnowledgeArticle } from "../../../records/types/knowledge-article.record.ts";
import { Opportunity } from "../../../records/types/opportunity.record.ts";
import { PriceList } from "../../../records/types/price-list.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Request } from "../../../records/types/request.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const QuestionClusterComputation = owed("question-cluster", "computation", "a computation with no module yet");
const ConsentControl = owed("consent", "control", "a rule the function views name, with no module yet", "consent");
const ReplyDocument = owed("reply", "document-kind", "a document kind with no module yet", "reply");
const HelpArticle = owed("help-article", "record-type", "the function views name it; its schema is not built");
const QuestionCluster = owed("question-cluster", "record-type", "a derived record type with no module yet");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const FileBugRequest = owed("file-bug", "request", "a request kind with no module yet", "file bug");
const OpenOpportunityRequest = owed("open-opportunity", "request", "a request kind with no module yet", "open opportunity");
const RouteToOwnerRequest = owed("route-to-owner", "request", "a request kind with no module yet", "route to owner");
const CustomerServiceAgent = owed("customer-service-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ClusterArticleApproved = owed("cluster-article-approved", "trigger", "an event with no module yet", "a question cluster's help article is approved and its open requests wait");
const CustomerRequestOpened = owed("customer-request-opened", "trigger", "a request with no module yet", "a customer request opens on a support channel");

// APQC PCF 8.0, element 10388, name: "Manage customer service problems, requests, and inquiries"
// APQC PCF 8.0, element 10388, definition: "Handling the requests and inquiries from customers that seek information regarding the organization's products/services. Obtain the customer requests online and by phone. Direct these requests to higher-level representatives. Approve requests, and respond to customers."
// Ours, printed from the slots below, name: "Manage each request for help with a product or service"
// Ours, printed from the slots below, definition: "Manage each request for help with a product or service, so that whoever asks for help with a product or service gets a fair answer in time. Who asks is stated by the support case record and the relationship record. What is asked is stated by the support case record and the activity record. What entitles them to it is stated by the support policy record. Who may answer it is stated by the support policy record and the support case record. By when it is answered is stated by the support policy record. The answer, and why, is stated by the reply record and the support case record. It starts when a customer request opens on a support channel or a question cluster's help article is approved and its open requests wait. It reads the request, activity, support policy, product, bug, help article, knowledge article, question cluster and relationship records. It is held to the support policy, consent and publication policy records. The customer service agent performs it. It writes the support case and help article records. It raises a request to route to owner, a request to file bug and a request to open opportunity. It compiles reply."
export const e6_2_2: Element = {
  id: "6.2.2", level: 3, parent: E6_2,
  pcf_id: 10388,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequestTemplate, { of: SupportCase, words: "help with a product or service" }, {
    asker: proposed([{ record: SupportCase }, { record: Relationship }], TEMPLATE_DRAFT),
    asked: proposed([{ record: SupportCase }, { record: Activity }], TEMPLATE_DRAFT),
    entitled: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    answered_by: proposed([{ record: SupportPolicy }, { record: SupportCase }], TEMPLATE_DRAFT),
    due: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    answer: proposed([{ record: ReplyDocument }, { record: SupportCase }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SupportCase, type: "stored", place: "inside" },
    { record: HelpArticle, type: "stored", place: "inside" },
    { record: ReplyDocument, type: "compiled", place: "inside" },
    { record: RouteToOwnerRequest, type: "stored", place: "inside" },
    { record: FileBugRequest, type: "stored", place: "inside" },
    { record: OpenOpportunityRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Request, place: "inside" },
    { record: Activity, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: Product, place: "inside" },
    { record: Bug, place: "inside" },
    { record: HelpArticle, place: "inside" },
    { record: KnowledgeArticle, place: "inside" },
    { record: QuestionCluster, place: "inside" },
    { record: Relationship, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: SupportPolicy, source: E6 },
    { ref: ConsentControl, source: BUSINESS },
    { ref: PublicationPolicy, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "request", ref: CustomerRequestOpened },
    { kind: "event", ref: ClusterArticleApproved },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E3_3_5,"kind":"input"},{"to":E5_4_2,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_8_4,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10394, name: "Receive customer problems, requests, and inquiries"
// APQC PCF 8.0, element 10394, definition: "Receiving requests for information from customers over multiple channels. Receive various requests and inquiries from customers regarding products/services. Accept these inquiries through channels such as email, telephone, online forms, text messages, social media, and in person. Supply dedicated equipment, systems, and personnel."
// Ours, printed from the slots below, name: "Receive each request for help that reaches a customer service channel"
// Ours, printed from the slots below, definition: "Receive each request for help that reaches a customer service channel, so that whoever asks for help that reaches a customer service channel gets a fair answer in time. Who asks is stated by the activity record and the relationship record. What is asked is stated by the activity record and the support case record. What entitles them to it is stated by the support policy record. Who may answer it is stated by the support policy record. By when it is answered is stated by the support policy record. The answer, and why, is stated by the reply record. It starts when a customer request opens on a support channel. It reads the request, activity and relationship records. It is held to the support policy, consent and publication policy records. The customer service agent performs it. It writes the support case record."
export const e6_2_2_1: Element = {
  id: "6.2.2.1", level: 4, parent: E6_2_2,
  pcf_id: 10394,
  verb: { generic: proposed("combine", TEMPLATE_DRAFT), content: proposed("receive", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequestTemplate, { of: Request, words: "help that reaches a customer service channel" }, {
    asker: proposed([{ record: Activity }, { record: Relationship }], TEMPLATE_DRAFT),
    asked: proposed([{ record: Activity }, { record: SupportCase }], TEMPLATE_DRAFT),
    entitled: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    due: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    answer: proposed({ record: ReplyDocument }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupportCase, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Request, place: "inside" },
    { record: Activity, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "request", ref: CustomerRequestOpened }], CONTRACT_CHOICE),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 13482, name: "Analyze problems, requests, and inquiries"
// APQC PCF 8.0, element 13482, definition: "Analyzing various requests and inquiries from customers regarding products/services. Provide answers and offerings to satisfy the customer's needs."
// Ours, printed from the slots below, name: "Analyze each need of a customer who asks for help"
// Ours, printed from the slots below, definition: "Analyze each need of a customer who asks for help, so that the business can tell which needs of a customer who asks for help are worth meeting, and when one has been met. Who has it is stated by the support case record and the relationship record. What is lacking is stated by the support case record and the activity record. Whether it is needed or wanted is stated by the support case record. How often it is felt, and what it costs, is stated by the support case record and question cluster, which activity 6.5.1.2 computes. How it is met today is stated by the product record and the help article record. That it is real is shown by the activity record. What would count as met is stated by the support case record. It starts when a customer request opens on a support channel or a question cluster's help article is approved and its open requests wait. It reads the support case, activity, question cluster and product records. It is held to the support policy record. The customer service agent performs it. It writes the support case record."
export const e6_2_2_2: Element = {
  id: "6.2.2.2", level: 4, parent: E6_2_2,
  pcf_id: 13482,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.68), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(NeedTemplate, { of: SupportCase, words: "a customer who asks for help" }, {
    who: proposed([{ record: SupportCase }, { record: Relationship }], TEMPLATE_DRAFT),
    lack: proposed([{ record: SupportCase }, { record: Activity }], TEMPLATE_DRAFT),
    kind: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    weight: proposed([{ record: SupportCase }, { computed: QuestionClusterComputation, from: E6_5_1_2 }], TEMPLATE_DRAFT),
    met_today: proposed([{ record: Product }, { record: HelpArticle }], TEMPLATE_DRAFT),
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

// APQC PCF 8.0, element 10395, name: "Resolve customer problems, requests, and inquiries"
// APQC PCF 8.0, element 10395, definition: "Routing customer inquiries in order to service them with the most apposite response. Direct customer inquires to the best suited personnel or system. Have a system or procedure capable of efficiently channeling these requests."
// Ours, printed from the slots below, name: "Resolve each issue with a product or service that a customer asks for help with"
// Ours, printed from the slots below, definition: "Resolve each issue with a product or service that a customer asks for help with, so that what has gone wrong with a product or service that a customer asks for help with is put right, and does not come back. What went wrong is stated by the support case record. Whom it harms, and how badly, is stated by the support case record. Why it happened is stated by the support case record and the bug record. What puts it right is stated by the support case record, a request to route to owner that activity 6.2.2.3 raises and a request to file bug that activity 6.2.2.3 raises. Who answers for it is stated by the support case record and a request to route to owner that activity 6.2.2.3 raises. That it is over is shown by the support case record. It starts when a customer request opens on a support channel or a question cluster's help article is approved and its open requests wait. It reads the support case, product and bug records. It is held to the support policy record. The customer service agent performs it. It writes the support case record. It raises a request to route to owner and a request to file bug."
export const e6_2_2_3: Element = {
  id: "6.2.2.3", level: 4, parent: E6_2_2,
  pcf_id: 10395,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.55), content: proposed("resolve", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(IssueTemplate, { of: SupportCase, words: "a product or service that a customer asks for help with" }, {
    what: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    harmed: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    cause: proposed([{ record: SupportCase }, { record: Bug }], TEMPLATE_DRAFT),
    fix: proposed([{ record: SupportCase }, { request: RouteToOwnerRequest, raised_by: E6_2_2_3 }, { request: FileBugRequest, raised_by: E6_2_2_3 }], TEMPLATE_DRAFT),
    owner: proposed([{ record: SupportCase }, { request: RouteToOwnerRequest, raised_by: E6_2_2_3 }], TEMPLATE_DRAFT),
    closed_when: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SupportCase, type: "stored", place: "inside" },
    { record: RouteToOwnerRequest, type: "stored", place: "inside" },
    { record: FileBugRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Product, place: "inside" },
    { record: Bug, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: SupportPolicy, source: E6_2_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("service them with the most apposite response", DEFINITION_CUE, 0.86, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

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

// APQC PCF 8.0, element 16928, name: "Identify and capture upsell/cross-sell opportunities"
// APQC PCF 8.0, element 16928, definition: "Utilizing customer inquiries as opportunities to either provide a comparable service to the one in question, offer additional complimentary service, or suggest a service that is better than what was initially offered."
// Ours, printed from the slots below, name: "Identify each sales opportunity with a customer who contacts customer service"
// Ours, printed from the slots below, definition: "Identify each sales opportunity with a customer who contacts customer service, so that the business spends its selling time on the sales to a customer who contacts customer service it can win and wants to win. Who may buy is stated by the support case record and the relationship record. What they want to solve is stated by the support case record. What is offered, and at what price, is stated by the product record and the price list record. Who decides on their side, and by when, is stated by the opportunity record. Its likelihood is stated by the opportunity record. What it is worth to the business is stated by the opportunity record. What happens next is stated by a request to open opportunity that activity 6.2.2.6 raises. It starts when a customer request opens on a support channel or a question cluster's help article is approved and its open requests wait. It reads the support case, activity, product and relationship records. It is held to the support policy, consent and publication policy records. The customer service agent performs it. It writes the support case record."
export const e6_2_2_5: Element = {
  id: "6.2.2.5", level: 4, parent: E6_2_2,
  pcf_id: 16928,
  verb: { generic: proposed("decide", TEMPLATE_DRAFT), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(SalesOpportunity, { of: SupportCase, words: "a customer who contacts customer service" }, {
    customer: proposed([{ record: SupportCase }, { record: Relationship }], TEMPLATE_DRAFT),
    need: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    offer: proposed([{ record: Product }, { record: PriceList }], TEMPLATE_DRAFT),
    buyer: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    chance: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    worth: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    next: proposed({ request: OpenOpportunityRequest, raised_by: E6_2_2_6 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupportCase, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Activity, place: "inside" },
    { record: Product, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16937, name: "Deliver opportunity to sales team"
// APQC PCF 8.0, element 16937, definition: "Providing possible sales leads to the sales team in an effort to garner more business opportunities."
// Ours, printed from the slots below, name: "Hand over each sales opportunity with a customer who asked for help and wants to buy more"
// Ours, printed from the slots below, definition: "Hand over each sales opportunity with a customer who asked for help and wants to buy more, so that the business spends its selling time on the sales to a customer who asked for help and wants to buy more it can win and wants to win. Who may buy is stated by the support case record and the relationship record. What they want to solve is stated by the support case record. What is offered, and at what price, is stated by the product record and the price list record. Who decides on their side, and by when, is stated by the opportunity record. Its likelihood is stated by the opportunity record. What it is worth to the business is stated by the opportunity record. What happens next is stated by a request to open opportunity that activity 6.2.2.6 raises and the opportunity record. It starts when the support case record is written. It reads the support case and relationship records. It is held to the support policy, consent and publication policy records. The customer service agent performs it. It raises a request to open opportunity."
export const e6_2_2_6: Element = {
  id: "6.2.2.6", level: 4, parent: E6_2_2,
  pcf_id: 16937,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.54), content: proposed("hand over", TEMPLATE_DRAFT) },
  object: proposed(objectOf(SalesOpportunity, { of: Opportunity, words: "a customer who asked for help and wants to buy more" }, {
    customer: proposed([{ record: SupportCase }, { record: Relationship }], TEMPLATE_DRAFT),
    need: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    offer: proposed([{ record: Product }, { record: PriceList }], TEMPLATE_DRAFT),
    buyer: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    chance: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    worth: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    next: proposed([{ request: OpenOpportunityRequest, raised_by: E6_2_2_6 }, { record: Opportunity }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: OpenOpportunityRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
