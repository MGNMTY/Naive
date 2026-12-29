import { E13_9_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent } from "../../../../shared/owed.ts";
import { Control } from "../../../../../records/types/control.record.ts";
import { EnvironmentalAspect } from "../../../../../records/types/environmental-aspect.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { HazardousSubstance } from "../../../../../records/types/hazardous-substance.record.ts";
import { Lease } from "../../../../../records/types/lease.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 11186, name: "Evaluate environmental impact of products, services, and operations"
// APQC PCF 8.0, element 11186, definition: "Evaluating the impact of offerings and the auxiliary operations required to process them on the immediate ecosystem and the environment at large. Study the lifecycle of the products/services offered by the organization. Estimate any affect on the environment through metrics such as a calculation of carbon footprint."
// Ours, printed from the slots below, name: "Make the assessment of the effect of products, sites and suppliers on the environment"
// Ours, printed from the slots below, definition: "Make the assessment of the effect of products, sites and suppliers on the environment, so that whether the effect of products, sites and suppliers on the environment is good enough is known from evidence, and something is done about it. What is looked at is stated by the product record, the fixed asset record, the lease record and the supplier record. It is held against the obligation record. The evidence is stated by the hazardous substance record, the product record and the supplier record. What was found is stated by the environmental aspect record. Who judges is stated by nothing, because nobody is named to judge the effect on the environment. What is done about it is stated by the control record. It starts when a product is added, a site is added, an asset is added, a supplier is added or the yearly EHS review falls due. It reads the product, fixed asset, lease, supplier, hazardous substance and risk records. The capabilities agent performs it. It writes the environmental aspect, metric, metric reading and request records."
export const e13_9_1_1: Element = {
  id: "13.9.1.1", level: 4, parent: E13_9_1,
  pcf_id: 11186,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Product, words: "the effect of products, sites and suppliers on the environment" }, {
    of: proposed([{ record: Product }, { record: FixedAsset }, { record: Lease }, { record: Supplier }], TEMPLATE_DRAFT),
    against: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: HazardousSubstance }, { record: Product }, { record: Supplier }], TEMPLATE_DRAFT),
    found: proposed({ record: EnvironmentalAspect }, TEMPLATE_DRAFT),
    by: proposed({ none: "nobody is named to judge the effect on the environment" }, TEMPLATE_DRAFT),
    next: proposed({ record: Control }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: EnvironmentalAspect, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
    { record: MetricReading, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Lease, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: HazardousSubstance, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
