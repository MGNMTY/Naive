import { E8_1_7_1, E8_2_5, E8_2_5_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItMeasuresAndAllocationDecision, ItPerformance, ItPerformanceComputation, ItServicePerformance, ItServicePerformanceComputation } from "../../../../shared/owed.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Incident } from "../../../../../records/types/incident.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";

// APQC PCF 8.0, element 20685, name: "Monitor and analyze overall IT performance"
// APQC PCF 8.0, element 20685, definition: "Monitoring and analyzing information technology performance measures to ensure timely completion, and that quality assurance is met at all steps of IT services."
// Ours, printed from the slots below, name: "Watch the performance of IT as a whole"
// Ours, printed from the slots below, definition: "Watch the performance of IT as a whole, so that where IT as a whole falls short is seen while there is still time to act. What was expected is stated by the IT measures and allocation decision and the goal record. What happened is stated by it service performance, which activity 8.1.7.1 computes and the project record. How far apart the two are is it performance, which activity 8.2.5.3 computes. Why they differ is stated by the incident record. What is done about it is stated by the IT measures and allocation decision. It starts when the IT measures and allocation decision is taken. It reads the IT measures and allocation, it service performance, service and project records. It is held to the decision rights record. The IT agent performs it. It computes it performance."
export const e8_2_5_3: Element = {
  id: "8.2.5.3", level: 4, parent: E8_2_5,
  pcf_id: 20685,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: ItMeasuresAndAllocationDecision, words: "IT as a whole" }, {
    expected: proposed([{ decision: ItMeasuresAndAllocationDecision }, { record: Goal }], TEMPLATE_DRAFT),
    happened: proposed([{ computed: ItServicePerformanceComputation, from: E8_1_7_1 }, { record: Project }], TEMPLATE_DRAFT),
    gap: proposed({ computed: ItPerformanceComputation, from: E8_2_5_3 }, TEMPLATE_DRAFT),
    causes: proposed({ record: Incident }, TEMPLATE_DRAFT),
    answer: proposed({ decision: ItMeasuresAndAllocationDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItPerformance, type: "computed", place: "inside", by: ItPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ItMeasuresAndAllocationDecision, place: "inside" },
    { record: ItServicePerformance, place: "inside" },
    { record: Service, place: "inside" },
    { record: Project, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure timely completion", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
