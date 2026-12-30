import { E6_2_1, E6_2_1_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { MetricTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CustomerServiceAgent, WorkforceUtilization, WorkforceUtilizationComputation } from "../../../../shared/owed.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { Timesheet } from "../../../../../records/types/timesheet.record.ts";

// APQC PCF 8.0, element 10392, name: "Track work force utilization"
// APQC PCF 8.0, element 10392, definition: "Tracking the utilization of workforce deployed for managing customer service operations. Monitor the utility of the workforce deployed for managing customer service operations in order to evaluate its efficiency and cost effectiveness. Calculate the overall labor effectiveness, which measures the utility, performance, and quality of the workforce."
// Ours, printed from the slots below, name: "Track each metric of staff time spent on customers"
// Ours, printed from the slots below, definition: "Track each metric of staff time spent on customers, so that how staff time spent on customers is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the support case record and the team plan record. It is worked out by the metric record. The latest reading is workforce utilization, which activity 6.2.1.3 computes. Later readings are compared with the metric reading record. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when a period starts or the contact forecast moves past capacity. It reads the support case, team plan, timesheet and metric records. It is held to the support policy record. The customer service agent performs it. It writes the metric reading record. It computes workforce utilization."
export const e6_2_1_3: Element = {
  id: "6.2.1.3", level: 4, parent: E6_2_1,
  pcf_id: 10392,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.57), content: proposed("track", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(MetricTemplate, { of: TeamPlan, words: "staff time spent on customers" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed([{ record: SupportCase }, { record: TeamPlan }], TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ computed: WorkforceUtilizationComputation, from: E6_2_1_3 }, TEMPLATE_DRAFT),
    baseline: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    target: proposed({ record: Metric }, TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: WorkforceUtilization, type: "computed", place: "inside", by: WorkforceUtilizationComputation },
    { record: MetricReading, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Timesheet, place: "inside" },
    { record: Metric, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("evaluate its efficiency", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
