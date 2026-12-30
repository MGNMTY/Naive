import { BUSINESS } from "../../../../core/element-id.ts";
import { E10_4_9 } from "../../../assets/handles.ts";
import { E13_1_4, E13_4_1, E13_5_4, E13_6_5, E13_6_6, E13_8, E13_8_11, E13_8_6, E13_8_7 } from "../../handles.ts";
import { E8_2_5, E8_4_4 } from "../../../it/handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ReportTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E11_3_1 } from "../../../risk-and-compliance/handles.ts";
import { AnalysisReportDocument, AnalysisResultComputation, AnalyticModel, AnalyticModelComputation, CapabilitiesAgent } from "../../../shared/owed.ts";
import { E1_2_3, E1_2_7, E1_2_8, E1_3_1, E1_3_6 } from "../../../strategy/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { AnalysisResult } from "../../../../records/types/analysis-result.record.ts";
import { Bet } from "../../../../records/types/bet.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { PublicationPolicy } from "../../../../records/types/publication-policy.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Project } from "../../../../records/types/project.record.ts";

const AnalyticModelAccepted = owed("analytic-model-accepted", "trigger", "an event with no module yet", "the analytic model is accepted");

// APQC PCF 8.0, element 20963, name: "Report on analysis"
// APQC PCF 8.0, element 20963, definition: "Summarizing and documenting the results of data analysis. Create graphs and visualizations to illustrate numerical findings to make them more accessible to readers."
// Ours, printed from the slots below, name: "Write the report on the outcome of a study"
// Ours, printed from the slots below, definition: "Write the report on the outcome of a study, so that its readers know how the outcome of a study stands, and can trust the figures without asking again. Who reads it is stated by the project record. What they decide with it is stated by the goal record and the bet record. The period it covers is stated by nothing, because the report does not say which period its data covers. What it says is stated by the analysis report record. Its figures come from analysis result, which process 13.8.6 computes and analytic model, which process 13.8.7 computes. When it is due is stated by the project record. Who stands behind it is stated by the publication policy record. It starts when the analytic model is accepted. It reads the analysis result, analytic model and goal records. It is held to the publication policy record. The capabilities agent performs it. It writes the request record. It compiles analysis report."
export const e13_8_10: Element = {
  id: "13.8.10", level: 3, parent: E13_8,
  pcf_id: 20963,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: AnalysisResult, words: "the outcome of a study" }, {
    readers: proposed({ record: Project }, TEMPLATE_DRAFT),
    decides: proposed([{ record: Goal }, { record: Bet }], TEMPLATE_DRAFT),
    period: proposed({ none: "the report does not say which period its data covers" }, TEMPLATE_DRAFT),
    content: proposed({ record: AnalysisReportDocument }, TEMPLATE_DRAFT),
    source: proposed([{ computed: AnalysisResultComputation, from: E13_8_6 }, { computed: AnalyticModelComputation, from: E13_8_7 }], TEMPLATE_DRAFT),
    due: proposed({ record: Project }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: AnalysisReportDocument, type: "compiled", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["compiled", "stored"],
  inputs: proposed([
    { record: AnalysisResult, place: "inside" },
    { record: AnalyticModel, place: "inside" },
    { record: Goal, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: PublicationPolicy, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: AnalyticModelAccepted }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to make them more accessible to readers", DEFINITION_CUE, 1, ["grounded"]),
  arrows: proposed([{"to":E13_6_5,"kind":"input"},{"to":E13_6_6,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E11_3_1,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E1_3_6,"kind":"input"},{"to":E10_4_9,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E13_5_4,"kind":"input"},{"to":E8_4_4,"kind":"input"},{"to":E13_1_4,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E1_2_3,"kind":"input"},{"to":E1_2_8,"kind":"input"},{"to":E8_2_5,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
