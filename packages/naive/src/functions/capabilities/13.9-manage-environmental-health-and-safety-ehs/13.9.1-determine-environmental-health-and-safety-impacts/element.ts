import { E10_4_9 } from "../../../assets/handles.ts";
import { E13_10_1, E13_1_5, E13_4_1, E13_8_10, E13_8_11, E13_9, E13_9_1_1 } from "../../handles.ts";
import { E12_3_2 } from "../../../external-relationships/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { RiskTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E11_1_1, E11_1_2, E11_1_3, E11_2_1, E11_3_1, E11_3_6, E11_4_5 } from "../../../risk-and-compliance/handles.ts";
import { CapabilitiesAgent, EhsAuditRequest, ProductAdded, SupplierAdded } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { EhsEvent } from "../../../../records/types/ehs-event.record.ts";
import { EnvironmentalAspect } from "../../../../records/types/environmental-aspect.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { HazardousSubstance } from "../../../../records/types/hazardous-substance.record.ts";
import { Lease } from "../../../../records/types/lease.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

const SiteAdded = owed("site-added", "trigger", "an event with no module yet", "a site is added");
const AssetAdded = owed("asset-added", "trigger", "an event with no module yet", "an asset is added");
const EhsReviewDue = owed("ehs-review-due", "trigger", "a schedule with no module yet", "the yearly EHS review falls due");

// APQC PCF 8.0, element 11180, name: "Determine environmental health and safety impacts"
// APQC PCF 8.0, element 11180, definition: "Determining the impact of EHS offering--and the procedures it employs to process them--on the environment at large, as well as the health and safety of employees. Evaluate the environmental impact of the organization's products, services, and operations. Conduct health, safety, and environmental audits."
// Ours, printed from the slots below, name: "Find each risk to people and the environment from the business's own work"
// Ours, printed from the slots below, definition: "Find each risk to people and the environment from the business's own work, so that what could harm people and the environment from the business's own work is answered before it happens. What could happen is stated by the request record that activity 13.9.1.1 writes. What would cause it is stated by the product record, the fixed asset record, the lease record, the supplier record and the hazardous substance record. Its likelihood is stated by the risk record. What it would do is stated by the risk record. What is done about it is stated by the risk record. Who answers for it is stated by the risk record. When it is looked at again is stated by the risk record. It starts when a product is added, a site is added, an asset is added, a supplier is added or the yearly EHS review falls due. It reads the product, fixed asset, lease, supplier, hazardous substance, risk and obligation records. The capabilities agent performs it. It writes the request, environmental aspect, metric and metric reading records. It raises an EHS audit request."
export const e13_9_1: Element = {
  id: "13.9.1", level: 3, parent: E13_9,
  pcf_id: 11180,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("find", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RiskTemplate, { of: EhsEvent, words: "people and the environment from the business's own work" }, {
    event: proposed({ record: Request, writer: E13_9_1_1 }, TEMPLATE_DRAFT),
    source: proposed([{ record: Product }, { record: FixedAsset }, { record: Lease }, { record: Supplier }, { record: HazardousSubstance }], TEMPLATE_DRAFT),
    likelihood: proposed({ record: Risk }, TEMPLATE_DRAFT),
    effect: proposed({ record: Risk }, TEMPLATE_DRAFT),
    answer: proposed({ record: Risk }, TEMPLATE_DRAFT),
    owner: proposed({ record: Risk }, TEMPLATE_DRAFT),
    review: proposed({ record: Risk }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Request, type: "stored", place: "inside" },
    { record: EhsAuditRequest, type: "stored", place: "inside" },
    { record: EnvironmentalAspect, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
    { record: MetricReading, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Lease, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: HazardousSubstance, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Obligation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ProductAdded },
    { kind: "event", ref: SiteAdded },
    { kind: "event", ref: AssetAdded },
    { kind: "event", ref: SupplierAdded },
    { kind: "schedule", ref: EhsReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E11_3_1,"kind":"input"},{"to":E11_4_5,"kind":"input"},{"to":E11_3_6,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E11_1_2,"kind":"input"},{"to":E11_2_1,"kind":"input"},{"to":E12_3_2,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E11_1_3,"kind":"input"},{"to":E13_10_1,"kind":"input"},{"to":E10_4_9,"kind":"input"},{"to":E11_1_1,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
