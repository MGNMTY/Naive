import { E8_2_5, E8_2_5_4, E8_2_5_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItMeasuresAndAllocationDecision, ItPerformance, ItPerformanceComputation, ItSpend, ItSpendComputation } from "../../../../shared/owed.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";

// APQC PCF 8.0, element 20687, name: "Monitor and analyze IT value and benefits"
// APQC PCF 8.0, element 20687, definition: "Examining and analyzing the value and benefits of IT service management to ensure benefits outweigh incurred costs."
// Ours, printed from the slots below, name: "Make the assessment of the benefit IT brings for what it costs"
// Ours, printed from the slots below, definition: "Make the assessment of the benefit IT brings for what it costs, so that whether the benefit IT brings for what it costs is good enough is known from evidence, and something is done about it. What is looked at is stated by the project record and the service record. It is held against the goal record and the project record. The evidence is stated by it spend, which activity 8.2.5.4 computes and the project record. What was found is stated by it performance, which activity 8.2.5.5 computes. Who judges is stated by nothing, because code works out the result from the projects and the spend. What is done about it is stated by the IT measures and allocation decision. It starts when the it spend record is written. It reads the project, goal, it spend, decision record and metric reading records. It is held to the decision rights record. The IT agent performs it. It writes the decision record record. It computes it performance."
export const e8_2_5_5: Element = {
  id: "8.2.5.5", level: 4, parent: E8_2_5,
  pcf_id: 20687,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Project, words: "the benefit IT brings for what it costs" }, {
    of: proposed([{ record: Project }, { record: Service }], TEMPLATE_DRAFT),
    against: proposed([{ record: Goal }, { record: Project }], TEMPLATE_DRAFT),
    evidence: proposed([{ computed: ItSpendComputation, from: E8_2_5_4 }, { record: Project }], TEMPLATE_DRAFT),
    found: proposed({ computed: ItPerformanceComputation, from: E8_2_5_5 }, TEMPLATE_DRAFT),
    by: proposed({ none: "code works out the result from the projects and the spend" }, TEMPLATE_DRAFT),
    next: proposed({ decision: ItMeasuresAndAllocationDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItPerformance, type: "computed", place: "inside", by: ItPerformanceComputation },
    { record: DecisionRecord, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed", "stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Goal, place: "inside" },
    { record: ItSpend, place: "inside" },
    { record: DecisionRecord, place: "inside" },
    { record: MetricReading, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to ensure benefits", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
