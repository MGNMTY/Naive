// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E13_8, E13_8_6, E13_8_11 } from "./handles.ts";
import { E11_3_1, E11_3_6 } from "../../risk-and-compliance/pcf/handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist } from "../../metamodel/derivations.ts";
import { IssueTemplate } from "../../metamodel/head-nouns.ts";
import { Postmortem } from "../../../records/types/postmortem.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const AnalysisResultComputation = owed("analysis-result", "computation", "a computation with no module yet");
const AnalysisReportDocument = owed("analysis-report", "document-kind", "a document kind with no module yet", "analysis report");
const AnalysisResult = owed("analysis-result", "record-type", "a derived record type with no module yet");
const RemedialActionRequest = owed("remedial-action", "request", "a request kind with no module yet", "remedial action");
const CapabilitiesAgent = owed("capabilities-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const AnalysisReportShortcomingFound = owed("analysis-report-shortcoming-found", "trigger", "an event with no module yet", "the analysis report shows a shortcoming");

// APQC PCF 8.0, element 20964, name: "Identify remedial actions"
// APQC PCF 8.0, element 20964, definition: "Determining the steps that need to be taken to correct the shortcomings."
// Ours, printed from the slots below, name: "Find a fix for each issue with the work a study found wanting"
// Ours, printed from the slots below, definition: "Find a fix for each issue with the work a study found wanting, so that what has gone wrong with the work a study found wanting is put right, and does not come back. What went wrong is stated by the analysis report record. Whom it harms, and how badly, is stated by the process record. Why it happened is stated by analysis result, which process 13.8.6 computes and the postmortem record. What puts it right is stated by a remedial action request that process 13.8.11 raises. Who answers for it is stated by the process record. That it is over is shown by nothing, because nothing written says how it is known that the fix worked. It starts when the analysis report shows a shortcoming. It reads the analysis result, process and postmortem records. The capabilities agent performs it. It raises a remedial action request."
export const e13_8_11: Element = {
  id: "13.8.11", level: 3, parent: E13_8,
  pcf_id: 20964,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("find a fix for", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IssueTemplate, { of: AnalysisResult, words: "the work a study found wanting" }, {
    what: proposed({ record: AnalysisReportDocument }, TEMPLATE_DRAFT),
    harmed: proposed({ record: Process }, TEMPLATE_DRAFT),
    cause: proposed([{ computed: AnalysisResultComputation, from: E13_8_6 }, { record: Postmortem }], TEMPLATE_DRAFT),
    fix: proposed({ request: RemedialActionRequest, raised_by: E13_8_11 }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
    closed_when: proposed({ none: "nothing written says how it is known that the fix worked" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: RemedialActionRequest, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: AnalysisResult, place: "inside" },
    { record: Process, place: "inside" },
    { record: Postmortem, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: AnalysisReportShortcomingFound }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to be taken to correct the shortcomings", DEFINITION_CUE, 0.9, ["grounded"]),
  arrows: proposed([{"to":E11_3_1,"kind":"input"},{"to":E11_3_6,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};
