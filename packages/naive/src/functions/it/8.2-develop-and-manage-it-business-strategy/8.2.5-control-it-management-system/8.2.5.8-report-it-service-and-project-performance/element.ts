import { E8_1_7_1, E8_2_5, E8_2_5_3, E8_2_5_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ReportTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItMeasuresAndAllocationDecision, ItPerformance, ItPerformanceComputation, ItPerformanceReportDocument, ItServicePerformance, ItServicePerformanceComputation, ItSpend, ItSpendComputation } from "../../../../shared/owed.ts";
import { Department } from "../../../../../records/types/department.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";

// APQC PCF 8.0, element 20690, name: "Report IT service and project performance"
// APQC PCF 8.0, element 20690, definition: "Process of collecting, analyzing, and reporting information regarding the performance of IT services and projects."
// Ours, printed from the slots below, name: "Send the report on IT as a whole"
// Ours, printed from the slots below, definition: "Send the report on IT as a whole, so that its readers know how IT as a whole stands, and can trust the figures without asking again. Who reads it is stated by nothing, because no record names who the report on IT as a whole is sent to. What they decide with it is stated by the IT measures and allocation decision. The period it covers is stated by the IT performance report record. What it says is stated by the IT performance report record. Its figures come from it performance, which activity 8.2.5.3 computes, it spend, which activity 8.2.5.4 computes, it service performance, which activity 8.1.7.1 computes and the project record. When it is due is stated by the IT performance report record. Who stands behind it is stated by the department record. It starts when the it performance record is written or the it spend record is written. It reads the it performance, it spend, it service performance and project records. It is held to the decision rights record. The IT agent performs it. It compiles IT performance report."
export const e8_2_5_8: Element = {
  id: "8.2.5.8", level: 4, parent: E8_2_5,
  pcf_id: 20690,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.7, ["stable"]), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: ItPerformanceReportDocument, words: "IT as a whole" }, {
    readers: proposed({ none: "no record names who the report on IT as a whole is sent to" }, TEMPLATE_DRAFT),
    decides: proposed({ decision: ItMeasuresAndAllocationDecision }, TEMPLATE_DRAFT),
    period: proposed({ record: ItPerformanceReportDocument }, TEMPLATE_DRAFT),
    content: proposed({ record: ItPerformanceReportDocument }, TEMPLATE_DRAFT),
    source: proposed([{ computed: ItPerformanceComputation, from: E8_2_5_3 }, { computed: ItSpendComputation, from: E8_2_5_4 }, { computed: ItServicePerformanceComputation, from: E8_1_7_1 }, { record: Project }], TEMPLATE_DRAFT),
    due: proposed({ record: ItPerformanceReportDocument }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: Department }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItPerformanceReportDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ItPerformance, place: "inside" },
    { record: ItSpend, place: "inside" },
    { record: ItServicePerformance, place: "inside" },
    { record: Project, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
