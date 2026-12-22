// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E13, E13_8, E13_8_8 } from "./handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { PreRegistrationBeforeResultsControl } from "../../metamodel/owed-controls.ts";
import { AddOrReviseBetRequest } from "../../metamodel/owed-requests.ts";
import { CapabilitiesAgent } from "../../metamodel/owed-roles.ts";
import { AnalyticsScopeSet } from "../../metamodel/owed-triggers.ts";
import { Bet } from "../../../records/types/bet.record.ts";
import { PreRegistration } from "../../../records/types/pre-registration.record.ts";

// APQC PCF 8.0, element 20960, name: "Develop and manage hypotheses"
// APQC PCF 8.0, element 20960, definition: "Creating theories that explain empirical data. Use the hypotheses to guide feature selection in the process of data collection."
export const e13_8_3: Element = {
  id: "13.8.3", level: 3, parent: E13_8,
  pcf_id: 20960,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: AddOrReviseBetRequest, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Bet, place: "inside" },
    { record: PreRegistration, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: PreRegistrationBeforeResultsControl, source: E13 }], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: AnalyticsScopeSet }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("to guide feature selection in the process of data collection", DEFINITION_CUE, 0.95, ["grounded"]),
  arrows: proposed([{"to":E13_8_8,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};
