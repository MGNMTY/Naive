import { E9_5_1, E9_5_1_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { MetricTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent, LeaveAndUtilization, LeaveAndUtilizationComputation } from "../../../../shared/owed.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";
import { Timesheet } from "../../../../../records/types/timesheet.record.ts";

// APQC PCF 8.0, element 10857, name: "Analyze and report employee utilization"
// APQC PCF 8.0, element 10857, definition: "Monitoring the number of productive hours for employees."
// Ours, printed from the slots below, name: "Work out each metric of working time spent on productive work"
// Ours, printed from the slots below, definition: "Work out each metric of working time spent on productive work, so that how working time spent on productive work is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the time entry record, the service engagement record and the project record. It is worked out by the metric record. The latest reading is leave and utilization, which activity 9.5.1.5 computes. Later readings are compared with the metric reading record. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when the time entry record is written. It reads the time entry, people, service engagement and project records. It is held to the time policy record. The finance agent performs it. It computes leave and utilization."
export const e9_5_1_5: Element = {
  id: "9.5.1.5", level: 4, parent: E9_5_1,
  pcf_id: 10857,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.53), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: People, words: "working time spent on productive work" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed([{ record: Timesheet }, { record: ServiceEngagement }, { record: Project }], TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ computed: LeaveAndUtilizationComputation, from: E9_5_1_5 }, TEMPLATE_DRAFT),
    baseline: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    target: proposed({ record: Metric }, TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: LeaveAndUtilization, type: "computed", place: "inside", by: LeaveAndUtilizationComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Timesheet, place: "inside" },
    { record: Metric, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
