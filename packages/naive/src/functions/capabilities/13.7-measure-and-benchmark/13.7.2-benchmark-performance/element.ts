import { E13, E13_1_5, E13_4_1, E13_7, E13_7_1, E13_8_10, E13_8_11, E13_8_6 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E11_3_1 } from "../../../risk-and-compliance/handles.ts";
import { E5_1_2 } from "../../../service-delivery/handles.ts";
import { BenchmarkSourcesDecision, CapabilitiesAgent, PublicSourcesOnlyControl } from "../../../shared/owed.ts";
import { E1_2_2, E1_2_3, E1_2_6, E1_2_7, E1_3_1, E1_3_3, E1_3_7 } from "../../../strategy/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { BenchmarkComparison } from "../../../../records/types/benchmark-comparison.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { IndustryAnatomy } from "../../../../records/types/industry-anatomy.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { OrganizationalChange } from "../../../../records/types/organizational-change.record.ts";
import { PerformanceAssessment } from "../../../../records/types/performance-assessment.record.ts";
import { ProcessImprovement } from "../../../../records/types/process-improvement.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

const MeasureReachedYearOfReadings = owed("measure-reached-year-of-readings", "trigger", "an event with no module yet", "a measure has a year of readings");
const BenchmarkReviewDue = owed("benchmark-review-due", "trigger", "a schedule with no module yet", "the benchmark review falls due");

// APQC PCF 8.0, element 11072, name: "Benchmark performance"
// APQC PCF 8.0, element 11072, definition: "Comparing organizational performance internally or externally with other organizations."
// Ours, printed from the slots below, name: "Make the assessment of the business beside its peers"
// Ours, printed from the slots below, definition: "Make the assessment of the business beside its peers, so that whether the business beside its peers is good enough is known from evidence, and something is done about it. What is looked at is stated by the metric reading record. It is held against the benchmark comparison record. The evidence is stated by the benchmark comparison record. What was found is stated by the benchmark comparison record. Who judges is stated by nothing, because nobody is named to judge what the comparison means. What is done about it is stated by the organizational change record. It starts when a measure has a year of readings or the benchmark review falls due. It reads the metric, metric reading and industry anatomy records. It is held to the rule that only public sources are used. The capabilities agent performs it. It writes the benchmark comparison, organizational change, performance assessment, process improvement, process, metric, request, decision record, project and project stakeholder register records. It records the benchmark sources decision."
export const e13_7_2: Element = {
  id: "13.7.2", level: 3, parent: E13_7,
  pcf_id: 11072,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: BenchmarkComparison, words: "the business beside its peers" }, {
    of: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    against: proposed({ record: BenchmarkComparison }, TEMPLATE_DRAFT),
    evidence: proposed({ record: BenchmarkComparison }, TEMPLATE_DRAFT),
    found: proposed({ record: BenchmarkComparison }, TEMPLATE_DRAFT),
    by: proposed({ none: "nobody is named to judge what the comparison means" }, TEMPLATE_DRAFT),
    next: proposed({ record: OrganizationalChange }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: BenchmarkComparison, type: "stored", place: "inside" },
    { record: BenchmarkSourcesDecision, type: "stored", place: "inside" },
    { record: OrganizationalChange, type: "stored", place: "inside" },
    { record: PerformanceAssessment, type: "stored", place: "inside" },
    { record: ProcessImprovement, type: "stored", place: "inside" },
    { record: Process, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
    { record: ProjectStakeholderRegister, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Metric, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: PublicSourcesOnlyControl, source: E13 }], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: MeasureReachedYearOfReadings },
    { kind: "schedule", ref: BenchmarkReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E1_2_3,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E1_3_7,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E5_1_2,"kind":"input"},{"to":E11_3_1,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E13_7_1,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E1_2_2,"kind":"input"},{"to":E1_2_6,"kind":"input"},{"to":E1_3_3,"kind":"input"},{"to":E13_8_6,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
