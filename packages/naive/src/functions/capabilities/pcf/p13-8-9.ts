// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E13_8, E13_8_9 } from "./handles.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ChangeTemplate } from "../../metamodel/head-nouns.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const AnalyticModelComputation = owed("analytic-model", "computation", "a computation with no module yet");
const ModelAcceptedDecision = owed("model-accepted", "decision", "a decision kind with no module yet", "model accepted");
const AnalyticModel = owed("analytic-model", "record-type", "a derived record type with no module yet");
const PreparedDataSet = owed("prepared-data-set", "record-type", "a derived record type with no module yet");
const CapabilitiesAgent = owed("capabilities-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const AnalyticModelSentBack = owed("analytic-model-sent-back", "trigger", "an event with no module yet", "the review sends the analytic model back");

// APQC PCF 8.0, element 21464, name: "Refine data models"
// APQC PCF 8.0, element 21464, definition: "Make required changes to data model based upon review with stakeholders."
// Ours, printed from the slots below, name: "Make each change to a model the review sent back"
// Ours, printed from the slots below, definition: "Make each change to a model the review sent back, so that a model the review sent back is altered on purpose, and what depended on the old way still works. What is altered is stated by analytic model, which process 13.8.9 computes. Why it is made is stated by the model accepted decision. Whom and what it touches is stated by nothing, because the review does not say who already relies on the model. What could go wrong is stated by nothing, because no risk is written down for changing a model. How it is undone is stated by nothing, because nothing written says how to go back to the model before. It is approved only by the model accepted decision. That it took hold is shown by the model accepted decision. It starts when the review sends the analytic model back. It reads the analytic model and prepared data set records. The capabilities agent performs it. It computes analytic model."
export const e13_8_9: Element = {
  id: "13.8.9", level: 3, parent: E13_8,
  pcf_id: 21464,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: AnalyticModel, words: "a model the review sent back" }, {
    from_to: proposed({ computed: AnalyticModelComputation, from: E13_8_9 }, TEMPLATE_DRAFT),
    reason: proposed({ decision: ModelAcceptedDecision }, TEMPLATE_DRAFT),
    touches: proposed({ none: "the review does not say who already relies on the model" }, TEMPLATE_DRAFT),
    risk: proposed({ none: "no risk is written down for changing a model" }, TEMPLATE_DRAFT),
    back: proposed({ none: "nothing written says how to go back to the model before" }, TEMPLATE_DRAFT),
    approved_by: proposed({ decision: ModelAcceptedDecision }, TEMPLATE_DRAFT),
    done: proposed({ decision: ModelAcceptedDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: AnalyticModel, type: "computed", place: "inside", by: AnalyticModelComputation }], VIEW_DRAFT),
  output_types: proposed(["computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: AnalyticModel, place: "inside" },
    { record: PreparedDataSet, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: AnalyticModelSentBack }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
