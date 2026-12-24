import { E3_5_4, E3_5_4_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AccessAndRetentionDecision, FulfilOrderRequest, MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";

// APQC PCF 8.0, element 11518, name: "Provide product tracking"
// APQC PCF 8.0, element 11518, definition: "Providing visibility into the status and progress of products associated with customer orders to support order fulfillment, customer communication, and issue resolution."
// Ours, printed from the slots below, name: "Give the information about where an order has got to"
// Ours, printed from the slots below, definition: "Give the information about where an order has got to, so that anyone who may see it can rely on what is on record about where an order has got to. What it says is stated by the sales order record and the service engagement record. Where it comes from is stated by a request to fulfil order that activity 3.5.4.4 raises and the service engagement record. What it is used for is stated by the sales order record. That it is right is shown by nothing, because nothing checks the reported progress against the delivery itself. Who may see and change it is stated by the access and retention decision. How long it is kept is stated by the access and retention decision. It starts when the fulfil order request is raised. It reads the sales order, fulfil order and service engagement records. It is held to the decision rights record and the rule that only a person accepts an order or commits a relationship. The marketing and sales agent performs it. It writes the sales order record."
export const e3_5_4_7: Element = {
  id: "3.5.4.7", level: 4, parent: E3_5_4,
  pcf_id: 11518,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.68), content: proposed("give", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: SalesOrder, words: "where an order has got to" }, {
    holds: proposed([{ record: SalesOrder }, { record: ServiceEngagement }], TEMPLATE_DRAFT),
    source: proposed([{ request: FulfilOrderRequest, raised_by: E3_5_4_4 }, { record: ServiceEngagement }], TEMPLATE_DRAFT),
    used_for: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    correct: proposed({ none: "nothing checks the reported progress against the delivery itself" }, TEMPLATE_DRAFT),
    access: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SalesOrder, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SalesOrder, place: "inside" },
    { record: FulfilOrderRequest, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
