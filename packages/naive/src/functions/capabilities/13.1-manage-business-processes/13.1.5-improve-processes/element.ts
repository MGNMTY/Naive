import { BUSINESS } from "../../../../core/element-id.ts";
import { E13, E13_1, E13_1_5_1 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { CapabilitiesAgent, GovernanceApproachDecision, ImprovementMethodDecision, ImprovementOpportunitiesComputation, ProcessPerformanceReportDocument } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { BenchmarkComparison } from "../../../../records/types/benchmark-comparison.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Postmortem } from "../../../../records/types/postmortem.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { ProcessImprovement } from "../../../../records/types/process-improvement.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

const ReadingMissedTarget = owed("reading-missed-target", "trigger", "an event with no module yet", "a reading misses its target");
const PostmortemNamedProcessCondition = owed("postmortem-named-process-condition", "trigger", "an event with no module yet", "a postmortem names a process condition");
const BenchmarkGapFound = owed("benchmark-gap-found", "trigger", "an event with no module yet", "a benchmark shows a gap");

// APQC PCF 8.0, element 21453, name: "Improve processes"
// APQC PCF 8.0, element 21453, definition: "Identifying, selecting, and managing improvements. Based on the type and scope of the improvement, determination of the appropriate improvement methodology (e.g., Lean, Six Sigma, etc.) should guide the effort. This includes continuous improvement, process redesign, process reengineering, and application of the organizations approaches for Manage projects."
// Ours, printed from the slots below, name: "Make each change to a process that could run better"
// Ours, printed from the slots below, definition: "Make each change to a process that could run better, so that a process that could run better is altered on purpose, and what depended on the old way still works. What is altered is stated by the process record. Why it is made is stated by improvement opportunities, which activity 13.1.5.1 computes. Whom and what it touches is stated by the process record. What could go wrong is stated by nothing, because no record says what could go wrong when a process is changed. How it is undone is stated by nothing, because no record keeps how a change to a process is undone. It is approved only by the decision rights record. That it took hold is shown by the metric reading record and the process performance report record. It starts when a reading misses its target, a postmortem names a process condition or a benchmark shows a gap. It reads the process, metric reading, postmortem, benchmark comparison and goal records. It is held to the governance approach and decision rights records. The capabilities agent performs it. It writes the process, process improvement, request, project, decision record, knowledge article and project stakeholder register records. It records the improvement method decision."
export const e13_1_5: Element = {
  id: "13.1.5", level: 3, parent: E13_1,
  pcf_id: 21453,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: Process, words: "a process that could run better" }, {
    from_to: proposed({ record: Process }, TEMPLATE_DRAFT),
    reason: proposed({ computed: ImprovementOpportunitiesComputation, from: E13_1_5_1 }, TEMPLATE_DRAFT),
    touches: proposed({ record: Process }, TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what could go wrong when a process is changed" }, TEMPLATE_DRAFT),
    back: proposed({ none: "no record keeps how a change to a process is undone" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed([{ record: MetricReading }, { record: ProcessPerformanceReportDocument }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Process, type: "stored", place: "inside" },
    { record: ProcessImprovement, type: "stored", place: "inside" },
    { record: ImprovementMethodDecision, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: KnowledgeArticle, type: "stored", place: "inside" },
    { record: ProjectStakeholderRegister, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: Postmortem, place: "inside" },
    { record: BenchmarkComparison, place: "inside" },
    { record: Goal, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: GovernanceApproachDecision, source: E13 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ReadingMissedTarget },
    { kind: "event", ref: PostmortemNamedProcessCondition },
    { kind: "event", ref: BenchmarkGapFound },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
