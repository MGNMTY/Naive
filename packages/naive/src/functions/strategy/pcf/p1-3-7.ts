// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E1_3 } from "./handles.ts";
import { E5_3_3, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { StrategyAgent } from "../../metamodel/owed-roles.ts";
import { InitiativeReviewDecidedChange } from "../../metamodel/owed-triggers.ts";
import { Bet } from "../../../records/types/bet.record.ts";
import { StrategicInitiative } from "../../../records/types/strategic-initiative.record.ts";

// APQC PCF 8.0, element 21423, name: "Refine strategic initiatives and project plans as needed"
// APQC PCF 8.0, element 21423, definition: "Performing required updates to strategic initiatives based upon changes in the marketplace or performance."
export const e1_3_7: Element = {
  id: "1.3.7", level: 3, parent: E1_3,
  pcf_id: 21423,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("refine", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: StrategicInitiative, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: StrategicInitiative, place: "inside" },
    { record: Bet, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: InitiativeReviewDecidedChange }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E5_4_2,"kind":"control"},{"to":E5_3_3,"kind":"control"}], PAIRWISE_ARROWS, 0.96),
};
