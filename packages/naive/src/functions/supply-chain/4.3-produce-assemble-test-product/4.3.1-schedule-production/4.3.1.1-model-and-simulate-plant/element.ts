import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ForecastTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { PlantModel, PlantModelComputation, ProductionPerformanceComputation, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_3_1, E4_3_1_1, E4_3_2_6 } from "../../../handles.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { ProductionStrategy } from "../../../../../records/types/production-strategy.record.ts";

// APQC PCF 8.0, element 19563, name: "Model and simulate plant"
// APQC PCF 8.0, element 19563, definition: "Creating a representation of plant facilities to optimize material flow, resource utilization, and logistics for all levels of plant planning from global production facilities, through local plants, to specific lines and enabling the comparison of production alternatives."
// Ours, printed from the slots below, name: "Model the forecast of output and bottlenecks on the production floor"
// Ours, printed from the slots below, definition: "Model the forecast of output and bottlenecks on the production floor, so that the business prepares for the output and bottlenecks on the production floor it is likely to see, and learns how far off it was. What is expected is stated by plant model, which activity 4.3.1.1 computes. The period it is for is stated by nothing, because the design sets no period for the model of the production floor. It is worked out from the fixed asset record and the production strategy record. What it takes for granted is stated by the production strategy record. The certainty is stated by nothing, because the design does not say how sure the model is. How far off it turned out is seen from production performance, which activity 4.3.2.6 computes. It starts when planned production orders enter the short horizon or equipment availability changes. It reads the fixed asset and production strategy records. It is held to the function switch record. The supply chain agent performs it. It computes plant model."
export const e4_3_1_1: Element = {
  id: "4.3.1.1", level: 4, parent: E4_3_1,
  pcf_id: 19563,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("model", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ForecastTemplate, { of: FixedAsset, words: "output and bottlenecks on the production floor" }, {
    figure: proposed({ computed: PlantModelComputation, from: E4_3_1_1 }, TEMPLATE_DRAFT),
    horizon: proposed({ none: "the design sets no period for the model of the production floor" }, TEMPLATE_DRAFT),
    basis: proposed([{ record: FixedAsset }, { record: ProductionStrategy }], TEMPLATE_DRAFT),
    assumes: proposed({ record: ProductionStrategy }, TEMPLATE_DRAFT),
    sure: proposed({ none: "the design does not say how sure the model is" }, TEMPLATE_DRAFT),
    error: proposed({ computed: ProductionPerformanceComputation, from: E4_3_2_6 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PlantModel, type: "computed", place: "inside", by: PlantModelComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FixedAsset, place: "inside" },
    { record: ProductionStrategy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
