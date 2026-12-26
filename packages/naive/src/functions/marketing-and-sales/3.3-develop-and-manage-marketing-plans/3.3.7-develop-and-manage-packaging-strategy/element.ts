import { BUSINESS } from "../../../../core/element-id.ts";
import { E3_3 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, PackagingOnProductRequest, PackagingStrategyDecision, ProductAdded } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { MarketingBrand } from "../../../../records/types/marketing-brand.record.ts";
import { PreRegistration } from "../../../../records/types/pre-registration.record.ts";
import { PriceList } from "../../../../records/types/price-list.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Segment } from "../../../../records/types/segment.record.ts";
import { ServiceOffer } from "../../../../records/types/service-offer.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { ValidationPricing } from "../../../../records/types/validation-pricing.record.ts";

const TestReportedPackagingFailure = owed("test-reported-packaging-failure", "trigger", "an event with no module yet", "a test says the packaging fails");
const FeedbackReportedPackagingFailure = owed("feedback-reported-packaging-failure", "trigger", "an event with no module yet", "feedback says the packaging fails");

// APQC PCF 8.0, element 10154, name: "Develop and manage packaging strategy"
// APQC PCF 8.0, element 10154, definition: "Creating, executing, and administering a strategic road map for packaging products/services. Determine how to package products/services into finished offerings that can be directly marketed to prospective customers. Consider physicality, perishability, and shelf-life. Develop a strategy for packaging products/services. Test alternatives. Collect feedback. Refine the option chosen for execution. Have marketing, product development, and supply chain functions work together to develop sound packaging."
// Ours, printed from the slots below, name: "Develop and manage the strategy for packaging and bundling products"
// Ours, printed from the slots below, definition: "Develop and manage the strategy for packaging and bundling products, so that the separate choices about packaging and bundling products pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the support case record. The approach chosen is stated by the packaging strategy decision. What it chooses not to do is stated by the packaging strategy decision. Why it should work is stated by the validation pricing record and the segment record. Whether it works is seen from the support case record. It is settled, and changed, only by the decision rights record. It starts when a product is added, a test says the packaging fails or feedback says the packaging fails. It reads the product, service offer, validation pricing, support case, segment, marketing brand, price list and pre registration records. It is held to the decision rights record. The marketing and sales agent performs it. It writes the decision record and request records. It records the packaging strategy decision. It raises a packaging on product request."
export const e3_3_7: Element = {
  id: "3.3.7", level: 3, parent: E3_3,
  pcf_id: 10154,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.66), content: proposed("develop and manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: PackagingStrategyDecision, words: "packaging and bundling products" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    approach: proposed({ decision: PackagingStrategyDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: PackagingStrategyDecision }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: ValidationPricing }, { record: Segment }], TEMPLATE_DRAFT),
    progress: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PackagingStrategyDecision, type: "stored", place: "inside" },
    { record: PackagingOnProductRequest, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: ValidationPricing, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Segment, place: "inside" },
    { record: MarketingBrand, place: "inside" },
    { record: PriceList, place: "inside" },
    { record: PreRegistration, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ProductAdded },
    { kind: "event", ref: TestReportedPackagingFailure },
    { kind: "event", ref: FeedbackReportedPackagingFailure },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
