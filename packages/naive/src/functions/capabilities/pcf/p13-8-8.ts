// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E13_8, E13_8_1, E13_8_6, E13_8_7 } from "./handles.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { DecisionTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const AnalysisResultComputation = owed("analysis-result", "computation", "a computation with no module yet");
const AnalyticModelComputation = owed("analytic-model", "computation", "a computation with no module yet");
const ModelAcceptedDecision = owed("model-accepted", "decision", "a decision kind with no module yet", "model accepted");
const AnalyticModel = owed("analytic-model", "record-type", "a derived record type with no module yet");
const AnalyticsProjectRequest = owed("analytics-project", "request", "a request kind with no module yet", "analytics project");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const AnalyticModelBuilt = owed("analytic-model-built", "trigger", "an event with no module yet", "the analytic model is built");

// APQC PCF 8.0, element 21463, name: "Review data models with stakeholders"
// APQC PCF 8.0, element 21463, definition: "Confirm data models represent the hypothesis supporting the original research question"
// Ours, printed from the slots below, name: "Make the decision about whether the model answers the question"
// Ours, printed from the slots below, definition: "Make the decision about whether the model answers the question, so that the choice about whether the model answers the question is made once, by the one who may make it, for reasons that can be read later. The question is stated by an analytics project request that process 13.8.1 raises. What could be chosen is stated by the model accepted decision. The options are judged by an analytics project request that process 13.8.1 raises. What is known about each option is stated by analytic model, which process 13.8.7 computes and analysis result, which process 13.8.6 computes. Who may decide is stated by the decision rights record. What follows from it is stated by the model accepted decision. It starts when the analytic model is built. It reads the analytic model record. The founder performs it. It records the model accepted decision."
export const e13_8_8: Element = {
  id: "13.8.8", level: 3, parent: E13_8,
  pcf_id: 21463,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: AnalyticModel, words: "whether the model answers the question" }, {
    question: proposed({ request: AnalyticsProjectRequest, raised_by: E13_8_1 }, TEMPLATE_DRAFT),
    options: proposed({ decision: ModelAcceptedDecision }, TEMPLATE_DRAFT),
    criteria: proposed({ request: AnalyticsProjectRequest, raised_by: E13_8_1 }, TEMPLATE_DRAFT),
    evidence: proposed([{ computed: AnalyticModelComputation, from: E13_8_7 }, { computed: AnalysisResultComputation, from: E13_8_6 }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ decision: ModelAcceptedDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ModelAcceptedDecision, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([{ record: AnalyticModel, place: "inside" }], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: Founder, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: AnalyticModelBuilt }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
