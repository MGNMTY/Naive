import { E7_1_3, E7_1_3_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { MetricTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HrObjectiveRealization, HrObjectiveRealizationComputation, HumanCapitalAgent } from "../../../../shared/owed.ts";
import { ActivitySummary } from "../../../../../records/types/activity-summary.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 10434, name: "Measure realization of HR objectives"
// APQC PCF 8.0, element 10434, definition: "Determining the accomplishment of HR and workforce goals and objectives. Evaluate the effectiveness of the HR function by estimating the present rate of achievement of the established objectives. Use metrics to determine if the objectives are being realized. Leverage measures such as turnover, training, return on human capital, costs of labor, and expenses per employee."
// Ours, printed from the slots below, name: "Work out each metric of progress on the HR objectives"
// Ours, printed from the slots below, definition: "Work out each metric of progress on the HR objectives, so that how progress on the HR objectives is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the team plan record. What is measured is stated by the people record and the team plan record. It is worked out by hr objective realization, which activity 7.1.3.1 computes. The latest reading is hr objective realization, which activity 7.1.3.1 computes. Later readings are compared with the metric reading record. The target, and the bands around it, are stated by the team plan record. Who answers for it is stated by nothing, because no record says who answers for the readings of the HR objectives. It starts when the quarterly team review falls due or a goal changes. It reads the team plan, people and activity summary records. It is held to the decision rights record. The human capital agent performs it. It computes hr objective realization."
export const e7_1_3_1: Element = {
  id: "7.1.3.1", level: 4, parent: E7_1_3,
  pcf_id: 10434,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: TeamPlan, words: "progress on the HR objectives" }, {
    question: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    measured: proposed([{ record: People }, { record: TeamPlan }], TEMPLATE_DRAFT),
    calculation: proposed({ computed: HrObjectiveRealizationComputation, from: E7_1_3_1 }, TEMPLATE_DRAFT),
    latest: proposed({ computed: HrObjectiveRealizationComputation, from: E7_1_3_1 }, TEMPLATE_DRAFT),
    baseline: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    target: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    owner: proposed({ none: "no record says who answers for the readings of the HR objectives" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: HrObjectiveRealization, type: "computed", place: "inside", by: HrObjectiveRealizationComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: People, place: "inside" },
    { record: ActivitySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
