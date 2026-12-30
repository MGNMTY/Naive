import { E13_8, E13_8_6, E13_8_7, E13_8_8, E13_8_9 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { DesignTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { AnalysisResultComputation, AnalyticModel, AnalyticModelComputation, CapabilitiesAgent, ModelAcceptedDecision } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { DataSet } from "../../../../records/types/data-set.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { VentureDataModel } from "../../../../records/types/venture-data-model.record.ts";
import { Project } from "../../../../records/types/project.record.ts";

const AnalysisResultReady = owed("analysis-result-ready", "trigger", "an event with no module yet", "the analysis result is ready");

// APQC PCF 8.0, element 21462, name: "Create data models"
// APQC PCF 8.0, element 21462, definition: "Creation of conceptual and physical data models as an outline for data structure and storage."
// Ours, printed from the slots below, name: "Create the design of the model that gives a study its answer"
// Ours, printed from the slots below, definition: "Create the design of the model that gives a study its answer, so that whoever makes the model that gives a study its answer knows what to make, and it does what it is for once made. What it must do is stated by the project record. Its parts, and how they fit, are stated by analytic model, which process 13.8.7 computes. How it behaves in use is stated by analytic model, which process 13.8.7 computes. What it must stay within is stated by the venture data model record. Why this was chosen is stated by analysis result, which process 13.8.6 computes. That it works is shown by the model accepted decision. It is approved only by the model accepted decision. It starts when the analysis result is ready. It reads the data set and venture data model records. The capabilities agent performs it. It writes the request record. It computes analytic model."
export const e13_8_7: Element = {
  id: "13.8.7", level: 3, parent: E13_8,
  pcf_id: 21462,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(DesignTemplate, { of: AnalyticModel, words: "the model that gives a study its answer" }, {
    does: proposed({ record: Project }, TEMPLATE_DRAFT),
    made_of: proposed({ computed: AnalyticModelComputation, from: E13_8_7 }, TEMPLATE_DRAFT),
    behaves: proposed({ computed: AnalyticModelComputation, from: E13_8_7 }, TEMPLATE_DRAFT),
    limits: proposed({ record: VentureDataModel }, TEMPLATE_DRAFT),
    why: proposed({ computed: AnalysisResultComputation, from: E13_8_6 }, TEMPLATE_DRAFT),
    shown_by: proposed({ decision: ModelAcceptedDecision }, TEMPLATE_DRAFT),
    approved_by: proposed({ decision: ModelAcceptedDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: AnalyticModel, type: "computed", place: "inside", by: AnalyticModelComputation },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["computed", "stored"],
  inputs: proposed([
    { record: DataSet, place: "inside" },
    { record: VentureDataModel, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: AnalysisResultReady }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_8_8,"kind":"input"},{"to":E13_8_9,"kind":"input"}], PAIRWISE_ARROWS, 1),
};
