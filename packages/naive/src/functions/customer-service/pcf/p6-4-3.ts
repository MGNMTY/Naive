// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E6_4 } from "./handles.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { CommunicationTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { MarketingBrand } from "../../../records/types/marketing-brand.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Recall } from "../../../records/types/recall.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ConsentControl = owed("consent", "control", "a rule the function views name, with no module yet", "consent");
const RecallNoticeDocument = owed("recall-notice", "document-kind", "a document kind with no module yet", "recall notice");
const ProductRegistration = owed("product-registration", "record-type", "the function views name it; its schema is not built");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const PressReleaseRequest = owed("press-release", "request", "a request kind with no module yet", "press release");
const CustomerServiceAgent = owed("customer-service-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const RecallHazardAssessed = owed("recall-hazard-assessed", "trigger", "an event with no module yet", "a recall's hazard is assessed");

// APQC PCF 8.0, element 20113, name: "Manage recall related communications"
// APQC PCF 8.0, element 20113, definition: "Handling communications that are related to product recalls."
// Ours, printed from the slots below, name: "Manage the communication about a product recall"
// Ours, printed from the slots below, definition: "Manage the communication about a product recall, so that the people a product recall matters to know what they need to know, in time to use it. Whom it is for is stated by the product registration record and the sales order record. What it says is stated by the recall notice record. In whose name it is sent is stated by the publication policy record. Where and when it reaches them is stated by the support policy record and the publication policy record. What it changed is seen from the recall record. It goes out only once approved by the publication policy record and the decision rights record. It starts when a recall's hazard is assessed. It reads the recall, product registration, sales order, marketing brand and relationship records. It is held to the publication policy and consent records. The customer service agent performs it. It writes the recall record. It raises a press release request. It compiles recall notice."
export const e6_4_3: Element = {
  id: "6.4.3", level: 3, parent: E6_4,
  pcf_id: 20113,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: RecallNoticeDocument, words: "a product recall" }, {
    audience: proposed([{ record: ProductRegistration }, { record: SalesOrder }], TEMPLATE_DRAFT),
    message: proposed({ record: RecallNoticeDocument }, TEMPLATE_DRAFT),
    sender: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    channel: proposed([{ record: SupportPolicy }, { record: PublicationPolicy }], TEMPLATE_DRAFT),
    effect: proposed({ record: Recall }, TEMPLATE_DRAFT),
    approved_by: proposed([{ record: PublicationPolicy }, { record: DecisionRights }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: RecallNoticeDocument, type: "compiled", place: "inside" },
    { record: Recall, type: "stored", place: "inside" },
    { record: PressReleaseRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["compiled","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Recall, place: "inside" },
    { record: ProductRegistration, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: MarketingBrand, place: "inside" },
    { record: Relationship, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: ConsentControl, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: RecallHazardAssessed }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
