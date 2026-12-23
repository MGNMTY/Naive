// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E13_1_4, E13_4_1, E13_5_4, E13_6_5, E13_6_6, E13_8, E13_8_1, E13_8_6, E13_8_7, E13_8_11 } from "./handles.ts";
import { E10_4_9 } from "../../assets/pcf/handles.ts";
import { E8_2_5, E8_4_4 } from "../../it/pcf/handles.ts";
import { E11_3_1 } from "../../risk-and-compliance/pcf/handles.ts";
import { E1_2_3, E1_2_7, E1_2_8, E1_3_1, E1_3_6 } from "../../strategy/pcf/handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist } from "../../metamodel/derivations.ts";
import { ReportTemplate } from "../../metamodel/head-nouns.ts";
import { Bet } from "../../../records/types/bet.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const AnalysisResultComputation = owed("analysis-result", "computation", "a computation with no module yet");
const AnalyticModelComputation = owed("analytic-model", "computation", "a computation with no module yet");
const AnalysisReportDocument = owed("analysis-report", "document-kind", "a document kind with no module yet", "analysis report");
const AnalysisResult = owed("analysis-result", "record-type", "a derived record type with no module yet");
const AnalyticModel = owed("analytic-model", "record-type", "a derived record type with no module yet");
const AnalyticsProjectRequest = owed("analytics-project", "request", "a request kind with no module yet", "analytics project");
const CapabilitiesAgent = owed("capabilities-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const AnalyticModelAccepted = owed("analytic-model-accepted", "trigger", "an event with no module yet", "the analytic model is accepted");

// APQC PCF 8.0, element 20963, name: "Report on analysis"
// APQC PCF 8.0, element 20963, definition: "Summarizing and documenting the results of data analysis. Create graphs and visualizations to illustrate numerical findings to make them more accessible to readers."
// Ours, printed from the slots below, name: "Write the report on the outcome of a study"
// Ours, printed from the slots below, definition: "Write the report on the outcome of a study, so that its readers know how the outcome of a study stands, and can trust the figures without asking again. Who reads it is stated by an analytics project request that process 13.8.1 raises. What they decide with it is stated by the goal record and the bet record. The period it covers is stated by nothing, because the report does not say which period its data covers. What it says is stated by the analysis report record. Its figures come from analysis result, which process 13.8.6 computes and analytic model, which process 13.8.7 computes. When it is due is stated by an analytics project request that process 13.8.1 raises. Who stands behind it is stated by the publication policy record. It starts when the analytic model is accepted. It reads the analysis result, analytic model and goal records. It is held to the publication policy record. The capabilities agent performs it. It compiles analysis report."
export const e13_8_10: Element = {
  id: "13.8.10", level: 3, parent: E13_8,
  pcf_id: 20963,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: AnalysisResult, words: "the outcome of a study" }, {
    readers: proposed({ request: AnalyticsProjectRequest, raised_by: E13_8_1 }, TEMPLATE_DRAFT),
    decides: proposed([{ record: Goal }, { record: Bet }], TEMPLATE_DRAFT),
    period: proposed({ none: "the report does not say which period its data covers" }, TEMPLATE_DRAFT),
    content: proposed({ record: AnalysisReportDocument }, TEMPLATE_DRAFT),
    source: proposed([{ computed: AnalysisResultComputation, from: E13_8_6 }, { computed: AnalyticModelComputation, from: E13_8_7 }], TEMPLATE_DRAFT),
    due: proposed({ request: AnalyticsProjectRequest, raised_by: E13_8_1 }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: AnalysisReportDocument, type: "compiled", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["compiled"], VIEW_DRAFT),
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
