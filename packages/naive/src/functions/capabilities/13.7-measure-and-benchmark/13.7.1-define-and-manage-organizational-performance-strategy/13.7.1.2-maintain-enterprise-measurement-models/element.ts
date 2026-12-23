import { E13_7_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";

const VentureGoal = owed("venture-goal", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 21586, name: "Maintain enterprise measurement models"
// APQC PCF 8.0, element 21586, definition: "Reviewing, evaluating, and updating enterprise measurement models. Align measurement models to current and future goals and performance targets and make adjustments to support visibility and reporting needs across the organization."
// Ours, printed from the slots below, name: "Make each change to a metric already in use"
// Ours, printed from the slots below, definition: "Make each change to a metric already in use, so that a metric already in use is altered on purpose, and what depended on the old way still works. What is altered is stated by the metric record. Why it is made is stated by the goal record and the metric reading record. Whom and what it touches is stated by the goal record and the metric record. What could go wrong is stated by nothing, because no risk is written down for changing a metric. How it is undone is stated by the metric record. It is approved only by the decision rights record. That it took hold is shown by the metric reading record. It starts when a goal is accepted or any process group asks for a new measure. It reads the metric, goal and venture goal records. It is held to the values record. The capabilities agent performs it. It writes the metric record."
export const e13_7_1_2: Element = {
  id: "13.7.1.2", level: 4, parent: E13_7_1,
  pcf_id: 21586,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: Metric, words: "a metric already in use" }, {
    from_to: proposed({ record: Metric }, TEMPLATE_DRAFT),
    reason: proposed([{ record: Goal }, { record: MetricReading }], TEMPLATE_DRAFT),
    touches: proposed([{ record: Goal }, { record: Metric }], TEMPLATE_DRAFT),
    risk: proposed({ none: "no risk is written down for changing a metric" }, TEMPLATE_DRAFT),
    back: proposed({ record: Metric }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Metric, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Metric, place: "inside" },
    { record: Goal, place: "inside" },
    { record: VentureGoal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support visibility", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
