import { BUSINESS } from "../../../../core/element-id.ts";
import { E6_3_2 } from "../../../customer-service/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { PolicyTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E2, E2_3 } from "../../handles.ts";
import { CapabilityAboutToLaunch, CommunicateWarrantyRequest, ProductsAgent, SupplierWarrantyTermsRequest, WarrantyPerformanceComputation, WarrantyPolicy, WarrantyPromiseDecision } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Bug } from "../../../../records/types/bug.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { MarketingMessage } from "../../../../records/types/marketing-message.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { PolicyException } from "../../../../records/types/policy-exception.record.ts";
import { ProductCapability } from "../../../../records/types/product-capability.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../../records/types/publication-policy.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../records/types/support-policy.record.ts";
import { ValidationPricing } from "../../../../records/types/validation-pricing.record.ts";
import { WarrantyClaimCode } from "../../../../records/types/warranty-claim-code.record.ts";

const WarrantyClaimsCrossedLine = owed("warranty-claims-crossed-line", "trigger", "an event with no module yet", "warranty claims cross a line");

// APQC PCF 8.0, element 20089, name: "Define warranty claims"
// APQC PCF 8.0, element 20089, definition: "Determining the exact terms and conditions under which specific warranties apply to certain goods or services."
// Ours, printed from the slots below, name: "Define the policy on a product that fails after it is sold"
// Ours, printed from the slots below, definition: "Define the policy on a product that fails after it is sold, so that every case of a product that fails after it is sold is decided the same way, without asking each time. The rules are stated by the warranty policy record and the obligation record. Whom and what they bind is stated by the product record and the supplier record. The figures it fixes are stated by the warranty policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from warranty performance, which activity 6.5.4.2 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by nothing, because the warranty policy is opened again when claims cross a line, and no date is set. It starts when a capability is about to launch or warranty claims cross a line. It reads the warranty policy, product, product capability, bug, support policy, support case, obligation, risk, validation pricing, supplier, marketing message and money summary records. It is held to the obligation and publication policy records. The products agent performs it. It writes the warranty policy and warranty claim code records. It records the warranty promise decision. It raises a supplier warranty terms request and a request to communicate warranty."
export const e2_3_4: Element = {
  id: "2.3.4", level: 3, parent: E2_3,
  pcf_id: 20089,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.61), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PolicyTemplate, { of: WarrantyPolicy, words: "a product that fails after it is sold" }, {
    rules: proposed([{ record: WarrantyPolicy }, { record: Obligation }], TEMPLATE_DRAFT),
    binds: proposed([{ record: Product }, { record: Supplier }], TEMPLATE_DRAFT),
    limits: proposed({ record: WarrantyPolicy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ computed: WarrantyPerformanceComputation }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ none: "the warranty policy is opened again when claims cross a line, and no date is set" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: WarrantyPolicy, type: "stored", place: "inside" },
    { record: WarrantyClaimCode, type: "stored", place: "inside" },
    { record: WarrantyPromiseDecision, type: "stored", place: "inside" },
    { record: SupplierWarrantyTermsRequest, type: "stored", place: "inside" },
    { record: CommunicateWarrantyRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: WarrantyPolicy, place: "inside" },
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Bug, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
    { record: ValidationPricing, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: MarketingMessage, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: Obligation, source: E2 },
    { ref: PublicationPolicy, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: CapabilityAboutToLaunch },
    { kind: "event", ref: WarrantyClaimsCrossedLine },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E6_3_2,"kind":"control"}], PAIRWISE_ARROWS, 0.97),
};
