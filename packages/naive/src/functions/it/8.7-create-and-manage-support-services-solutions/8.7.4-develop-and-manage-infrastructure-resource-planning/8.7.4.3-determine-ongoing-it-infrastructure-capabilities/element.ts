import { E8_1_5_2, E8_7_4, E8_7_4_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CapabilityTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { InfrastructureCapacity, InfrastructureCapacityComputation, ItAgent, ItDemandForecastComputation } from "../../../../shared/owed.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20891, name: "Determine ongoing IT infrastructure capabilities"
// APQC PCF 8.0, element 20891, definition: "Determining existing IT infrastructure capabilities. Identify the gaps and needs in order to enhance the existing IT infrastructure to meet growth objectives."
// Ours, printed from the slots below, name: "Work out the capability for carrying today's IT load and the load to come"
// Ours, printed from the slots below, definition: "Work out the capability for carrying today's IT load and the load to come, so that the business can do what carrying today's IT load and the load to come asks of it when it is needed. What it lets the business do is stated by the configuration item record. How well it can do it today is stated by infrastructure capacity, which activity 8.7.4.3 computes. How well it needs to is stated by it demand forecast, which activity 8.1.5.2 computes. It rests on the configuration item record and the fixed asset record. What the shortfall costs is stated by nothing, because no record puts a cost on running out of capacity. Who answers for it is stated by the configuration item record. It starts when infrastructure capacity crosses a line or the budget cycle starts. It reads the configuration item, forecast and goal records. It is held to the decision rights record. The IT agent performs it. It writes the metric, requirement and request records. It computes infrastructure capacity."
export const e8_7_4_3: Element = {
  id: "8.7.4.3", level: 4, parent: E8_7_4,
  pcf_id: 20891,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.51), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CapabilityTemplate, { of: ConfigurationItem, words: "carrying today's IT load and the load to come" }, {
    does: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    level: proposed({ computed: InfrastructureCapacityComputation, from: E8_7_4_3 }, TEMPLATE_DRAFT),
    needed: proposed({ computed: ItDemandForecastComputation, from: E8_1_5_2 }, TEMPLATE_DRAFT),
    rests_on: proposed([{ record: ConfigurationItem }, { record: FixedAsset }], TEMPLATE_DRAFT),
    shortfall: proposed({ none: "no record puts a cost on running out of capacity" }, TEMPLATE_DRAFT),
    owner: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: InfrastructureCapacity, type: "computed", place: "inside", by: InfrastructureCapacityComputation },
    { record: Metric, type: "stored", place: "inside" },
    { record: Requirement, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed", "stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConfigurationItem, place: "inside" },
    { record: Forecast, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("enhance the existing IT infrastructure to meet growth objectives", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
