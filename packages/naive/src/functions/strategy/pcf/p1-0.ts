// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE } from "../../metamodel/sources.ts";
import { STRATEGY_LEVEL_1_CONTRACT } from "../level-1-contract.ts";

export const e1: Element = {
  id: "1.0", level: 1, parent: "0",
  apqc: { pcf_id: 10002, name: "Develop Vision and Strategy", definition: "Establishing a direction and vision for an organization. This involves defining the business concept and long-term vision, as well as developing the business strategy and managing strategic initiatives. Processes in this category focus on creating a vision, a mission, and strategic objectives, and culminate in creating measures to ensure that the organization is moving in the desired direction." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  ...STRATEGY_LEVEL_1_CONTRACT,
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
