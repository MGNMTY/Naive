import { E7_1_3, E7_1_3_1, E7_1_3_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { MetricTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HrObjectiveRealization, HrObjectiveRealizationComputation, HumanCapitalAgent } from "../../../../shared/owed.ts";
import { ActivitySummary } from "../../../../../records/types/activity-summary.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";

// APQC PCF 8.0, element 10435, name: "Measure contribution of HR to business strategy"
// APQC PCF 8.0, element 10435, definition: "Determining the role of the HR function in implementing the organizational strategy. Measure the correlation between the HR and workforce performance and the overall business strategy. Calculate the amount of contribution of the HR function to the overall business growth."
// Ours, printed from the slots below, name: "Work out each metric of HR work's part in reaching the business's goals"
// Ours, printed from the slots below, definition: "Work out each metric of HR work's part in reaching the business's goals, so that how HR work's part in reaching the business's goals is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the goal record. What is measured is stated by hr objective realization, which activity 7.1.3.1 computes and the money summary record. It is worked out by hr objective realization, which activity 7.1.3.2 computes. The latest reading is hr objective realization, which activity 7.1.3.2 computes. Later readings are compared with the metric reading record. The target, and the bands around it, are stated by the goal record. Who answers for it is stated by the goal record. It starts when the quarterly team review falls due or a goal changes. It reads the hr objective realization, goal, activity summary and money summary records. It is held to the decision rights record. The human capital agent performs it. It computes hr objective realization."
export const e7_1_3_2: Element = {
  id: "7.1.3.2", level: 4, parent: E7_1_3,
  pcf_id: 10435,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: Goal, words: "HR work's part in reaching the business's goals" }, {
    question: proposed({ record: Goal }, TEMPLATE_DRAFT),
    measured: proposed([{ computed: HrObjectiveRealizationComputation, from: E7_1_3_1 }, { record: MoneySummary }], TEMPLATE_DRAFT),
    calculation: proposed({ computed: HrObjectiveRealizationComputation, from: E7_1_3_2 }, TEMPLATE_DRAFT),
    latest: proposed({ computed: HrObjectiveRealizationComputation, from: E7_1_3_2 }, TEMPLATE_DRAFT),
    baseline: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    target: proposed({ record: Goal }, TEMPLATE_DRAFT),
    owner: proposed({ record: Goal }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: HrObjectiveRealization, type: "computed", place: "inside", by: HrObjectiveRealizationComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: HrObjectiveRealization, place: "inside" },
    { record: Goal, place: "inside" },
    { record: ActivitySummary, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
