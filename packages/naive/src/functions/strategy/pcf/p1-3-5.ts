// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E1_3, E1_3_5, E1_3_6 } from "./handles.ts";
import { E13_7_3 } from "../../capabilities/pcf/handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist } from "../../metamodel/derivations.ts";
import { RequestTemplate } from "../../metamodel/head-nouns.ts";
import { StrategicInitiative } from "../../../records/types/strategic-initiative.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const StartInitiativeRequest = owed("start-initiative", "request", "a request kind with no module yet", "start initiative");
const StrategyAgent = owed("strategy-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const InitiativeSelectedAndMeasured = owed("initiative-selected-and-measured", "trigger", "an event with no module yet", "an initiative is selected and measured");

// APQC PCF 8.0, element 19507, name: "Execute strategic initiatives"
// APQC PCF 8.0, element 19507, definition: "Successfully implement strategic initiatives. Execution of strategy is also defined as the process of implementing logical set of connected activities by an organization to make a strategy work."
// Ours, printed from the slots below, name: "Send each request for a function to start a strategic project"
// Ours, printed from the slots below, definition: "Send each request for a function to start a strategic project, so that whoever asks for a function to start a strategic project gets a fair answer in time. Who asks is stated by a request to start initiative that process 1.3.5 raises. What is asked is stated by the strategic initiative record. What entitles them to it is stated by the strategic initiative record. Who may answer it is stated by the strategic initiative record. By when it is answered is stated by the strategic initiative record. The answer, and why, is stated by a request to start initiative that process 1.3.5 raises. It starts when an initiative is selected and measured. It reads the strategic initiative record. The strategy agent performs it. It raises a request to start initiative."
export const e1_3_5: Element = {
  id: "1.3.5", level: 3, parent: E1_3,
  pcf_id: 19507,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.66), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: StrategicInitiative, words: "a function to start a strategic project" }, {
    asker: proposed({ request: StartInitiativeRequest, raised_by: E1_3_5 }, TEMPLATE_DRAFT),
    asked: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    entitled: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    due: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    answer: proposed({ request: StartInitiativeRequest, raised_by: E1_3_5 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: StartInitiativeRequest, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([{ record: StrategicInitiative, place: "inside" }], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: InitiativeSelectedAndMeasured }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to make a strategy work", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: proposed([{"to":E1_3_6,"kind":"input"},{"to":E13_7_3,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};
