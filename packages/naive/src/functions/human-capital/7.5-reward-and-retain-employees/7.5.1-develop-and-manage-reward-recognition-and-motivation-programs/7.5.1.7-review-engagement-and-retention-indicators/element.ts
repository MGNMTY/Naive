import { E7_5_1, E7_5_1_7 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { MetricTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { EmployeeSurveyResponse, EngagementAndRetentionIndicators, EngagementAndRetentionIndicatorsComputation, HumanCapitalAgent } from "../../../../shared/owed.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { EmployeeSuggestion } from "../../../../../records/types/employee-suggestion.record.ts";

// APQC PCF 8.0, element 10510, name: "Review engagement and retention indicators"
// APQC PCF 8.0, element 10510, definition: "Reassessing the indicators for retention and motivation of employees. Monitor the indicators that signal the levels of motivation and retention. Regularly update and upgrade indicators to avoid depreciation and ensure high efficiency."
// Ours, printed from the slots below, name: "Review each metric of people's will to stay and do good work"
// Ours, printed from the slots below, definition: "Review each metric of people's will to stay and do good work, so that how people's will to stay and do good work is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the employee survey response record, the employee suggestion record and the people record. It is worked out by engagement and retention indicators, which activity 7.5.1.7 computes. The latest reading is engagement and retention indicators, which activity 7.5.1.7 computes. Later readings are compared with the metric reading record. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when the decision on total compensation and rewards is taken or a review of pay and rewards falls due. It reads the employee survey response, employee suggestion and people records. It is held to the decision rights and delegation records. The human capital agent performs it. It computes engagement and retention indicators."
export const e7_5_1_7: Element = {
  id: "7.5.1.7", level: 4, parent: E7_5_1,
  pcf_id: 10510,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("review", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(MetricTemplate, { of: Metric, words: "people's will to stay and do good work" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed([{ record: EmployeeSurveyResponse }, { record: EmployeeSuggestion }, { record: People }], TEMPLATE_DRAFT),
    calculation: proposed({ computed: EngagementAndRetentionIndicatorsComputation, from: E7_5_1_7 }, TEMPLATE_DRAFT),
    latest: proposed({ computed: EngagementAndRetentionIndicatorsComputation, from: E7_5_1_7 }, TEMPLATE_DRAFT),
    baseline: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    target: proposed({ record: Metric }, TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: EngagementAndRetentionIndicators, type: "computed", place: "inside", by: EngagementAndRetentionIndicatorsComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: EmployeeSurveyResponse, place: "inside" },
    { record: EmployeeSuggestion, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
