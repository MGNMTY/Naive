// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E13_8, E13_8_1, E13_8_6, E13_8_7, E13_8_8, E13_8_9 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { DesignTemplate } from "../../metamodel/head-nouns.ts";
import { VentureDataModel } from "../../../records/types/venture-data-model.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const AnalysisResultComputation = owed("analysis-result", "computation", "a computation with no module yet");
const AnalyticModelComputation = owed("analytic-model", "computation", "a computation with no module yet");
const ModelAcceptedDecision = owed("model-accepted", "decision", "a decision kind with no module yet", "model accepted");
const AnalyticModel = owed("analytic-model", "record-type", "a derived record type with no module yet");
const PreparedDataSet = owed("prepared-data-set", "record-type", "a derived record type with no module yet");
const AnalyticsProjectRequest = owed("analytics-project", "request", "a request kind with no module yet", "analytics project");
const CapabilitiesAgent = owed("capabilities-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const AnalysisResultReady = owed("analysis-result-ready", "trigger", "an event with no module yet", "the analysis result is ready");

// APQC PCF 8.0, element 21462, name: "Create data models"
// APQC PCF 8.0, element 21462, definition: "Creation of conceptual and physical data models as an outline for data structure and storage."
// Ours, printed from the slots below, name: "Create the design of the model that gives a study its answer"
// Ours, printed from the slots below, definition: "Create the design of the model that gives a study its answer, so that whoever makes the model that gives a study its answer knows what to make, and it does what it is for once made. What it must do is stated by an analytics project request that process 13.8.1 raises. Its parts, and how they fit, are stated by analytic model, which process 13.8.7 computes. How it behaves in use is stated by analytic model, which process 13.8.7 computes. What it must stay within is stated by the venture data model record. Why this was chosen is stated by analysis result, which process 13.8.6 computes. That it works is shown by the model accepted decision. It is approved only by the model accepted decision. It starts when the analysis result is ready. It reads the prepared data set and venture data model records. The capabilities agent performs it. It computes analytic model."
export const e13_8_7: Element = {
  id: "13.8.7", level: 3, parent: E13_8,
  pcf_id: 21462,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(DesignTemplate, { of: AnalyticModel, words: "the model that gives a study its answer" }, {
    does: proposed({ request: AnalyticsProjectRequest, raised_by: E13_8_1 }, TEMPLATE_DRAFT),
    made_of: proposed({ computed: AnalyticModelComputation, from: E13_8_7 }, TEMPLATE_DRAFT),
    behaves: proposed({ computed: AnalyticModelComputation, from: E13_8_7 }, TEMPLATE_DRAFT),
    limits: proposed({ record: VentureDataModel }, TEMPLATE_DRAFT),
    why: proposed({ computed: AnalysisResultComputation, from: E13_8_6 }, TEMPLATE_DRAFT),
    shown_by: proposed({ decision: ModelAcceptedDecision }, TEMPLATE_DRAFT),
    approved_by: proposed({ decision: ModelAcceptedDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: AnalyticModel, type: "computed", place: "inside", by: AnalyticModelComputation }], VIEW_DRAFT),
  output_types: proposed(["computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: PreparedDataSet, place: "inside" },
    { record: VentureDataModel, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: AnalysisResultReady }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_8_8,"kind":"input"},{"to":E13_8_9,"kind":"input"}], PAIRWISE_ARROWS, 1),
};
