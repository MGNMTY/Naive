import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_4_1, E13_4_3, E13_8_11 } from "../../../capabilities/handles.ts";
import { E8_5_5, E8_6_2, E8_6_4, E8_6_5 } from "../../../it/handles.ts";
import { E3_3, E3_3_6_2, E3_3_6_3, E3_3_6_5 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { FeedbackTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E2_2_3, E2_3_1 } from "../../../products/handles.ts";
import { E11_3_1, E11_3_3 } from "../../../risk-and-compliance/handles.ts";
import { E5_3_3, E5_4_2 } from "../../../service-delivery/handles.ts";
import { ConsentControl, CustomerInsight, CustomerInsightComputation, FeedbackArrived, FixOrFeatureRequest, MarketingAndSalesAgent } from "../../../shared/owed.ts";
import { E1_2_8 } from "../../../strategy/handles.ts";
import { E4_1_2 } from "../../../supply-chain/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { CustomerJourney } from "../../../../records/types/customer-journey.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Interaction } from "../../../../records/types/interaction.record.ts";
import { MarketingSitemap } from "../../../../records/types/marketing-sitemap.record.ts";
import { PriceList } from "../../../../records/types/price-list.record.ts";
import { PublicationPolicy } from "../../../../records/types/publication-policy.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { SalesOrder } from "../../../../records/types/sales-order.record.ts";
import { SitePresence } from "../../../../records/types/site-presence.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { ValidationFeedback } from "../../../../records/types/validation-feedback.record.ts";

const PostArrived = owed("post-arrived", "trigger", "an event with no module yet", "a post arrives");
const SiteDataArrived = owed("site-data-arrived", "trigger", "an event with no module yet", "a period's site data arrives");

// APQC PCF 8.0, element 16613, name: "Analyze and respond to customer insight"
// APQC PCF 8.0, element 16613, definition: "Reviewing and responding to customer feedback. Create tickets to initiate bug fixes or to propose feature updates. Monitor and track progress."
// Ours, printed from the slots below, name: "Analyze and answer the feedback on the business's products and service"
// Ours, printed from the slots below, definition: "Analyze and answer the feedback on the business's products and service, so that what people think of the business's products and service changes what the business does next. Who gave it is stated by the interaction record, the support case record and the validation feedback record. What it is about is stated by the interaction record, the support case record and the validation feedback record. What they said is stated by the interaction record, the support case record and the validation feedback record. What it adds up to is stated by customer insight, which activity 3.3.6.2 computes, customer insight, which activity 3.3.6.3 computes and customer insight, which activity 3.3.6.5 computes. What was done with it is stated by the interaction record and a request to fix or feature that activity 3.3.6.5 raises. It starts when feedback arrives, a post arrives or a period's site data arrives. It reads the interaction, sales order, customer journey, marketing sitemap, price list, support case, validation feedback and site presence records. It is held to the publication policy and consent records. The marketing and sales agent performs it. It writes the decision record, request, interaction and price list records. It raises a request to fix or feature. It computes customer insight."
export const e3_3_6: Element = {
  id: "3.3.6", level: 3, parent: E3_3,
  pcf_id: 16613,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.55), content: proposed("analyze and answer", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FeedbackTemplate, { of: Interaction, words: "the business's products and service" }, {
    from: proposed([{ record: Interaction }, { record: SupportCase }, { record: ValidationFeedback }], TEMPLATE_DRAFT),
    about: proposed([{ record: Interaction }, { record: SupportCase }, { record: ValidationFeedback }], TEMPLATE_DRAFT),
    says: proposed([{ record: Interaction }, { record: SupportCase }, { record: ValidationFeedback }], TEMPLATE_DRAFT),
    means: proposed([{ computed: CustomerInsightComputation, from: E3_3_6_2 }, { computed: CustomerInsightComputation, from: E3_3_6_3 }, { computed: CustomerInsightComputation, from: E3_3_6_5 }], TEMPLATE_DRAFT),
    answer: proposed([{ record: Interaction }, { request: FixOrFeatureRequest, raised_by: E3_3_6_5 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: CustomerInsight, type: "computed", place: "inside", by: CustomerInsightComputation },
    { record: Interaction, type: "stored", place: "inside" },
    { record: PriceList, type: "stored", place: "inside" },
    { record: FixOrFeatureRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Interaction, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: CustomerJourney, place: "inside" },
    { record: MarketingSitemap, place: "inside" },
    { record: PriceList, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: ValidationFeedback, place: "inside" },
    { record: SitePresence, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: ConsentControl, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: FeedbackArrived },
    { kind: "event", ref: PostArrived },
    { kind: "event", ref: SiteDataArrived },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E8_5_5,"kind":"input"},{"to":E1_2_8,"kind":"input"},{"to":E2_2_3,"kind":"input"},{"to":E2_3_1,"kind":"input"},{"to":E8_6_2,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E13_4_3,"kind":"input"},{"to":E8_6_5,"kind":"input"},{"to":E11_3_1,"kind":"input"},{"to":E11_3_3,"kind":"input"},{"to":E4_1_2,"kind":"input"},{"to":E5_3_3,"kind":"input"},{"to":E5_4_2,"kind":"input"},{"to":E8_6_4,"kind":"input"},{"to":E13_8_11,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};
