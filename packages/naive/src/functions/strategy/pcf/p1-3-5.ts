// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E1_3, E1_3_6 } from "./handles.ts";
import { E13_7_3 } from "../../capabilities/pcf/handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { StartInitiativeRequest } from "../../metamodel/owed-requests.ts";
import { StrategyAgent } from "../../metamodel/owed-roles.ts";
import { InitiativeSelectedAndMeasured } from "../../metamodel/owed-triggers.ts";
import { StrategicInitiative } from "../../../records/types/strategic-initiative.record.ts";

// APQC PCF 8.0, element 19507, name: "Execute strategic initiatives"
// APQC PCF 8.0, element 19507, definition: "Successfully implement strategic initiatives. Execution of strategy is also defined as the process of implementing logical set of connected activities by an organization to make a strategy work."
export const e1_3_5: Element = {
  id: "1.3.5", level: 3, parent: E1_3,
  pcf_id: 19507,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.66), content: proposed("execute", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: StartInitiativeRequest, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([{ record: StrategicInitiative, place: "inside" }], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: InitiativeSelectedAndMeasured }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("to make a strategy work", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: proposed([{"to":E1_3_6,"kind":"input"},{"to":E13_7_3,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};
