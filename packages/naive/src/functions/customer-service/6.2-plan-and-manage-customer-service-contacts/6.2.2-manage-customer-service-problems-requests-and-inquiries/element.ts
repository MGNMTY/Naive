import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_7_3, E13_8_4 } from "../../../capabilities/handles.ts";
import { E6, E6_2 } from "../../handles.ts";
import { E3_3_5 } from "../../../marketing-and-sales/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { RequestTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_4_2 } from "../../../service-delivery/handles.ts";
import { ClusterArticleApproved, CustomerRequestOpened, CustomerServiceAgent, FileBugRequest, HelpArticle, OpenOpportunityRequest, QuestionCluster, ReplyDocument, RouteToOwnerRequest } from "../../../shared/owed.ts";
import { Activity } from "../../../../records/types/activity.record.ts";
import { Bug } from "../../../../records/types/bug.record.ts";
import { Consent } from "../../../../records/types/consent.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../../records/types/publication-policy.record.ts";
import { Relationship } from "../../../../records/types/relationship.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../records/types/support-policy.record.ts";

// APQC PCF 8.0, element 10388, name: "Manage customer service problems, requests, and inquiries"
// APQC PCF 8.0, element 10388, definition: "Handling the requests and inquiries from customers that seek information regarding the organization's products/services. Obtain the customer requests online and by phone. Direct these requests to higher-level representatives. Approve requests, and respond to customers."
// Ours, printed from the slots below, name: "Manage each request for help with a product or service"
// Ours, printed from the slots below, definition: "Manage each request for help with a product or service, so that whoever asks for help with a product or service gets a fair answer in time. Who asks is stated by the support case record and the relationship record. What is asked is stated by the support case record and the activity record. What entitles them to it is stated by the support policy record. Who may answer it is stated by the support policy record and the support case record. By when it is answered is stated by the support policy record. The answer, and why, is stated by the reply record and the support case record. It starts when a customer request opens on a support channel or a question cluster's help article is approved and its open requests wait. It reads the request, activity, support policy, product, bug, help article, knowledge article, question cluster and relationship records. It is held to the support policy, consent and publication policy records. The customer service agent performs it. It writes the support case, help article and consent records. It raises a request to route to owner, a request to file bug and a request to open opportunity. It compiles reply."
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
    { record: Consent, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled", "stored"], VIEW_DRAFT),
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
    { ref: Consent, source: BUSINESS },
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
