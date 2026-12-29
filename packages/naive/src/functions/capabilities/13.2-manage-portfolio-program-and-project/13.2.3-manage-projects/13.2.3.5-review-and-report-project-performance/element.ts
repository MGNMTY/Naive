import { E13_2_3, E13_2_3_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ProjectPerformanceComputation } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { PerformanceAssessment } from "../../../../../records/types/performance-assessment.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 16417, name: "Review and report project performance"
// APQC PCF 8.0, element 16417, definition: "Measuring the performance of a business project against key performance indicators including the project scope, schedule, quality, cost, and risk criteria. Identify any deviations from the plan. Assess the impact of these deviations on the project, as well as on the overall program. Report results to key stakeholders."
// Ours, printed from the slots below, name: "Review the performance of each project"
// Ours, printed from the slots below, definition: "Review the performance of each project, so that where each project falls short is seen while there is still time to act. What was expected is stated by the project record and the metric record. What happened is stated by the metric reading record and the project record. How far apart the two are is project performance, which activity 13.2.3.5 computes. Why they differ is stated by nothing, because no record says why a project is late or over its budget. What is done about it is stated by the project record. It starts when the metric record is written. It reads the project, metric, metric reading and budget records. It is held to the portfolio governance and decision rights records. The capabilities agent performs it. It writes the performance assessment, metric reading, project, decision record and request records."
export const e13_2_3_5: Element = {
  id: "13.2.3.5", level: 4, parent: E13_2_3,
  pcf_id: 16417,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.53), content: proposed("review", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: PerformanceAssessment, words: "each project" }, {
    expected: proposed([{ record: Project }, { record: Metric }], TEMPLATE_DRAFT),
    happened: proposed([{ record: MetricReading }, { record: Project }], TEMPLATE_DRAFT),
    gap: proposed({ computed: ProjectPerformanceComputation, from: E13_2_3_5 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "no record says why a project is late or over its budget" }, TEMPLATE_DRAFT),
    answer: proposed({ record: Project }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: PerformanceAssessment, type: "stored", place: "inside" },
    { record: MetricReading, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Metric, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
