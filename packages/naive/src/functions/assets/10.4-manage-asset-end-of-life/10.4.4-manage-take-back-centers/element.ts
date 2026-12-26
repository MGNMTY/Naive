import { BUSINESS } from "../../../../core/element-id.ts";
import { E10_4, E10_4_4, E10_4_9 } from "../../handles.ts";
import { E13_7_3 } from "../../../capabilities/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { InformationTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { AssetDispositionDecision, AssetsAgent } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { TakeBackRoute } from "../../../../records/types/take-back-route.record.ts";

const ProductTakeBackRequest = owed("product-take-back", "request", "a request kind with no module yet", "product take-back");
const AssetTakeBackDecided = owed("asset-take-back-decided", "trigger", "an event with no module yet", "a disposition decision names take-back");
const PhysicalProductSalesStarted = owed("physical-product-sales-started", "trigger", "an event with no module yet", "the business starts selling a physical product");

// APQC PCF 8.0, element 12717, name: "Manage take-back centers"
// APQC PCF 8.0, element 12717, definition: "Managing locations where end-of-life assets are evaluated for decommissioning, disassembly, recycling, etc."
// Ours, printed from the slots below, name: "Keep the information about who takes old items back, and on what terms"
// Ours, printed from the slots below, definition: "Keep the information about who takes old items back, and on what terms, so that anyone who may see it can rely on what is on record about who takes old items back, and on what terms. What it says is stated by the take back route record. Where it comes from is stated by the take back route record. What it is used for is stated by the asset disposition decision and a product take-back request that process 10.4.4 raises. That it is right is shown by the take back route record. Who may see and change it is stated by the decision rights record. How long it is kept is stated by nothing, because no record says when a way to hand items back is read again or dropped. It starts when a disposition decision names take-back or the business starts selling a physical product. It reads the fixed asset and product records. It is held to the decision rights record. The assets agent performs it. It writes the take back route and fixed asset records. It raises a product take-back request."
export const e10_4_4: Element = {
  id: "10.4.4", level: 3, parent: E10_4,
  pcf_id: 12717,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: TakeBackRoute, words: "who takes old items back, and on what terms" }, {
    holds: proposed({ record: TakeBackRoute }, TEMPLATE_DRAFT),
    source: proposed({ record: TakeBackRoute }, TEMPLATE_DRAFT),
    used_for: proposed([{ decision: AssetDispositionDecision }, { request: ProductTakeBackRequest, raised_by: E10_4_4 }], TEMPLATE_DRAFT),
    correct: proposed({ record: TakeBackRoute }, TEMPLATE_DRAFT),
    access: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no record says when a way to hand items back is read again or dropped" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: TakeBackRoute, type: "stored", place: "inside" },
    { record: FixedAsset, type: "stored", place: "inside" },
    { record: ProductTakeBackRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: FixedAsset, place: "inside" },
    { record: Product, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: AssetTakeBackDecided },
    { kind: "event", ref: PhysicalProductSalesStarted },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E10_4_9,"kind":"input"},{"to":E13_7_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
