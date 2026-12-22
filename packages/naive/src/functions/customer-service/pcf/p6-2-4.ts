// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E6, E6_2, E6_2_4, E6_2_4_2 } from "./handles.ts";
import { E10_4_6, E10_4_7 } from "../../assets/pcf/handles.ts";
import { E13_8_5, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { InformationTemplate, ProcessTemplate, RequestTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { ReturnAuthorisation } from "../../../records/types/return-authorisation.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const AccessAndRetentionDecision = owed("access-and-retention", "decision", "a decision kind with no module yet", "access and retention");
const RefundDecision = owed("refund", "decision", "a decision kind with no module yet", "refund");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const ReceiveStockRequest = owed("receive-stock", "request", "a request kind with no module yet", "receive stock");
const RefundPaymentRequest = owed("refund-payment", "request", "a request kind with no module yet", "refund payment");
const CustomerServiceAgent = owed("customer-service-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const CustomerReturnRequested = owed("customer-return-requested", "trigger", "a request with no module yet", "a customer asks to return goods");

// APQC PCF 8.0, element 20094, name: "Process returns"
// APQC PCF 8.0, element 20094, definition: "Acquiring returns and identify if the returns are scraped or salvaged."
// Ours, printed from the slots below, name: "Run the process for taking goods back from customers"
// Ours, printed from the slots below, definition: "Run the process for taking goods back from customers, so that taking goods back from customers comes out the same way each time, whoever does the work. What starts it is stated by the support case record. What it takes in is stated by the sales order record, the product record and the relationship record. The steps are stated by the support policy record and the process record. The rules it is held to are stated by the support policy record and the decision rights record. What comes out is stated by the return authorisation record and the refund decision. Whether it goes right is seen from the return authorisation record. Who answers for it is stated by the process record. It starts when a customer asks to return goods. It reads the support case, support policy, sales order, product and relationship records. It is held to the support policy and decision rights records. The customer service agent performs it. It writes the return authorisation record. It records the refund decision. It raises a request to refund payment and a request to receive stock."
export const e6_2_4: Element = {
  id: "6.2.4", level: 3, parent: E6_2,
  pcf_id: 20094,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: ReturnAuthorisation, words: "taking goods back from customers" }, {
    start: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    uses: proposed([{ record: SalesOrder }, { record: Product }, { record: Relationship }], TEMPLATE_DRAFT),
    steps: proposed([{ record: SupportPolicy }, { record: Process }], TEMPLATE_DRAFT),
    rules: proposed([{ record: SupportPolicy }, { record: DecisionRights }], TEMPLATE_DRAFT),
    result: proposed([{ record: ReturnAuthorisation }, { decision: RefundDecision }], TEMPLATE_DRAFT),
    watched: proposed({ record: ReturnAuthorisation }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ReturnAuthorisation, type: "stored", place: "inside" },
    { record: RefundDecision, type: "stored", place: "inside" },
    { record: RefundPaymentRequest, type: "stored", place: "inside" },
    { record: ReceiveStockRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: Product, place: "inside" },
    { record: Relationship, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: SupportPolicy, source: E6 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "request", ref: CustomerReturnRequested }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E10_4_6,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E10_4_7,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10364, name: "Authorize return"
// APQC PCF 8.0, element 10364, definition: "Approving and carrying forward the requests by the customers to return the product. This is part of the process of returning a product in order to receive a refund, replacement, or repair during the product's warranty period."
// Ours, printed from the slots below, name: "Decide each request for permission to return goods"
// Ours, printed from the slots below, definition: "Decide each request for permission to return goods, so that whoever asks for permission to return goods gets a fair answer in time. Who asks is stated by the return authorisation record. What is asked is stated by the return authorisation record and the support case record. What entitles them to it is stated by the support policy record and the sales order record. Who may answer it is stated by the decision rights record. By when it is answered is stated by the support policy record. The answer, and why, is stated by the return authorisation record and the refund decision. It starts when a customer asks to return goods. It reads the support case, support policy, sales order, product and relationship records. It is held to the support policy and decision rights records. The founder performs it. It writes the return authorisation record. It records the refund decision."
export const e6_2_4_1: Element = {
  id: "6.2.4.1", level: 4, parent: E6_2_4,
  pcf_id: 10364,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("decide", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: ReturnAuthorisation, words: "permission to return goods" }, {
    asker: proposed({ record: ReturnAuthorisation }, TEMPLATE_DRAFT),
    asked: proposed([{ record: ReturnAuthorisation }, { record: SupportCase }], TEMPLATE_DRAFT),
    entitled: proposed([{ record: SupportPolicy }, { record: SalesOrder }], TEMPLATE_DRAFT),
    answered_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    due: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    answer: proposed([{ record: ReturnAuthorisation }, { decision: RefundDecision }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ReturnAuthorisation, type: "stored", place: "inside" },
    { record: RefundDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: Product, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: SupportPolicy, source: E6_2_4 },
    { ref: DecisionRights, source: E6_2_4 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20095, name: "Process return and record reason"
// APQC PCF 8.0, element 20095, definition: "Notating the reason for the return of the product."
// Ours, printed from the slots below, name: "Record the information about goods that customers sent back, and why"
// Ours, printed from the slots below, definition: "Record the information about goods that customers sent back, and why, so that anyone who may see it can rely on what is on record about goods that customers sent back, and why. What it says is stated by the return authorisation record. Where it comes from is stated by the return authorisation record and the sales order record. What it is used for is stated by a request to refund payment that activity 6.2.4.2 raises and a request to receive stock that activity 6.2.4.2 raises. That it is right is shown by the sales order record. Who may see and change it is stated by the access and retention decision. How long it is kept is stated by the access and retention decision. It starts when the refund decision is taken. It reads the return authorisation, refund, sales order and product records. It is held to the support policy and decision rights records. The customer service agent performs it. It writes the return authorisation record. It raises a request to refund payment and a request to receive stock."
export const e6_2_4_2: Element = {
  id: "6.2.4.2", level: 4, parent: E6_2_4,
  pcf_id: 20095,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.63), content: proposed("record", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: ReturnAuthorisation, words: "goods that customers sent back, and why" }, {
    holds: proposed({ record: ReturnAuthorisation }, TEMPLATE_DRAFT),
    source: proposed([{ record: ReturnAuthorisation }, { record: SalesOrder }], TEMPLATE_DRAFT),
    used_for: proposed([{ request: RefundPaymentRequest, raised_by: E6_2_4_2 }, { request: ReceiveStockRequest, raised_by: E6_2_4_2 }], TEMPLATE_DRAFT),
    correct: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    access: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ReturnAuthorisation, type: "stored", place: "inside" },
    { record: RefundPaymentRequest, type: "stored", place: "inside" },
    { record: ReceiveStockRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ReturnAuthorisation, place: "inside" },
    { record: RefundDecision, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
