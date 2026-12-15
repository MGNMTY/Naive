// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE } from "../../metamodel/sources.ts";
import { e1_1 } from "./p1-1.ts";
import { e1_1_1, e1_1_1_1, e1_1_1_2, e1_1_1_3, e1_1_1_4, e1_1_1_5, e1_1_1_6, e1_1_1_7, e1_1_1_8, e1_1_1_9, e1_1_1_10 } from "./p1-1-1.ts";
import { e1_1_2, e1_1_2_1, e1_1_2_2, e1_1_2_3 } from "./p1-1-2.ts";
import { e1_1_3, e1_1_3_1, e1_1_3_2, e1_1_3_3, e1_1_3_4, e1_1_3_5, e1_1_3_6 } from "./p1-1-3.ts";
import { e1_1_4, e1_1_4_1, e1_1_4_2, e1_1_4_3 } from "./p1-1-4.ts";
import { e1_1_5, e1_1_5_1, e1_1_5_2, e1_1_5_3, e1_1_5_3_1, e1_1_5_3_2, e1_1_5_3_3, e1_1_5_3_4 } from "./p1-1-5.ts";
import { e1_2 } from "./p1-2.ts";
import { e1_2_1, e1_2_1_1, e1_2_1_2, e1_2_1_3 } from "./p1-2-1.ts";
import { e1_2_2, e1_2_2_1, e1_2_2_1_1, e1_2_2_2, e1_2_2_2_1, e1_2_2_2_2, e1_2_2_3, e1_2_2_4, e1_2_2_5, e1_2_2_6, e1_2_2_7, e1_2_2_8, e1_2_2_9, e1_2_2_10, e1_2_2_11 } from "./p1-2-2.ts";
import { e1_2_3, e1_2_3_1, e1_2_3_2, e1_2_3_3, e1_2_3_4, e1_2_3_5, e1_2_3_6, e1_2_3_7 } from "./p1-2-3.ts";
import { e1_2_4 } from "./p1-2-4.ts";
import { e1_2_5, e1_2_5_1, e1_2_5_2, e1_2_5_3, e1_2_5_4, e1_2_5_5, e1_2_5_6, e1_2_5_7, e1_2_5_8 } from "./p1-2-5.ts";
import { e1_2_6, e1_2_6_1, e1_2_6_2, e1_2_6_3 } from "./p1-2-6.ts";
import { e1_2_7, e1_2_7_1, e1_2_7_2, e1_2_7_3 } from "./p1-2-7.ts";
import { e1_2_8, e1_2_8_1, e1_2_8_1_1, e1_2_8_1_2, e1_2_8_1_3, e1_2_8_2, e1_2_8_2_1, e1_2_8_2_2, e1_2_8_2_3, e1_2_8_2_4, e1_2_8_2_5, e1_2_8_2_6, e1_2_8_2_7, e1_2_8_3, e1_2_8_3_1, e1_2_8_3_2, e1_2_8_4 } from "./p1-2-8.ts";
import { e1_2_9 } from "./p1-2-9.ts";
import { e1_3 } from "./p1-3.ts";
import { e1_3_1, e1_3_1_1, e1_3_1_2, e1_3_1_3 } from "./p1-3-1.ts";
import { e1_3_2, e1_3_2_1, e1_3_2_2 } from "./p1-3-2.ts";
import { e1_3_3, e1_3_3_1, e1_3_3_2 } from "./p1-3-3.ts";
import { e1_3_4, e1_3_4_1, e1_3_4_2, e1_3_4_3 } from "./p1-3-4.ts";
import { e1_3_5 } from "./p1-3-5.ts";
import { e1_3_6 } from "./p1-3-6.ts";
import { e1_3_7 } from "./p1-3-7.ts";
import { e1_4 } from "./p1-4.ts";
import { e1_4_1, e1_4_1_1, e1_4_1_2, e1_4_1_3, e1_4_1_4 } from "./p1-4-1.ts";
import { e1_4_2, e1_4_2_1, e1_4_2_2, e1_4_2_3, e1_4_2_4 } from "./p1-4-2.ts";
import { e1_4_3 } from "./p1-4-3.ts";

export const e1: Element = {
  id: "1.0", level: 1, parent: "0",
  apqc: { pcf_id: 10002, name: "Develop Vision and Strategy", definition: "Establishing a direction and vision for an organization. This involves defining the business concept and long-term vision, as well as developing the business strategy and managing strategic initiatives. Processes in this category focus on creating a vision, a mission, and strategic objectives, and culminate in creating measures to ensure that the organization is moving in the desired direction." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure that the organization is moving in the desired direction", DEFINITION_CUE, 0.99, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

/** Every element of this function, the function first, in hierarchy order. */
export const elements: readonly Element[] = [
  e1,
  e1_1,
  e1_1_1,
  e1_1_1_1,
  e1_1_1_2,
  e1_1_1_3,
  e1_1_1_4,
  e1_1_1_5,
  e1_1_1_6,
  e1_1_1_7,
  e1_1_1_8,
  e1_1_1_9,
  e1_1_1_10,
  e1_1_2,
  e1_1_2_1,
  e1_1_2_2,
  e1_1_2_3,
  e1_1_3,
  e1_1_3_1,
  e1_1_3_2,
  e1_1_3_3,
  e1_1_3_4,
  e1_1_3_5,
  e1_1_3_6,
  e1_1_4,
  e1_1_4_1,
  e1_1_4_2,
  e1_1_4_3,
  e1_1_5,
  e1_1_5_1,
  e1_1_5_2,
  e1_1_5_3,
  e1_1_5_3_1,
  e1_1_5_3_2,
  e1_1_5_3_3,
  e1_1_5_3_4,
  e1_2,
  e1_2_1,
  e1_2_1_1,
  e1_2_1_2,
  e1_2_1_3,
  e1_2_2,
  e1_2_2_1,
  e1_2_2_1_1,
  e1_2_2_2,
  e1_2_2_2_1,
  e1_2_2_2_2,
  e1_2_2_3,
  e1_2_2_4,
  e1_2_2_5,
  e1_2_2_6,
  e1_2_2_7,
  e1_2_2_8,
  e1_2_2_9,
  e1_2_2_10,
  e1_2_2_11,
  e1_2_3,
  e1_2_3_1,
  e1_2_3_2,
  e1_2_3_3,
  e1_2_3_4,
  e1_2_3_5,
  e1_2_3_6,
  e1_2_3_7,
  e1_2_4,
  e1_2_5,
  e1_2_5_1,
  e1_2_5_2,
  e1_2_5_3,
  e1_2_5_4,
  e1_2_5_5,
  e1_2_5_6,
  e1_2_5_7,
  e1_2_5_8,
  e1_2_6,
  e1_2_6_1,
  e1_2_6_2,
  e1_2_6_3,
  e1_2_7,
  e1_2_7_1,
  e1_2_7_2,
  e1_2_7_3,
  e1_2_8,
  e1_2_8_1,
  e1_2_8_1_1,
  e1_2_8_1_2,
  e1_2_8_1_3,
  e1_2_8_2,
  e1_2_8_2_1,
  e1_2_8_2_2,
  e1_2_8_2_3,
  e1_2_8_2_4,
  e1_2_8_2_5,
  e1_2_8_2_6,
  e1_2_8_2_7,
  e1_2_8_3,
  e1_2_8_3_1,
  e1_2_8_3_2,
  e1_2_8_4,
  e1_2_9,
  e1_3,
  e1_3_1,
  e1_3_1_1,
  e1_3_1_2,
  e1_3_1_3,
  e1_3_2,
  e1_3_2_1,
  e1_3_2_2,
  e1_3_3,
  e1_3_3_1,
  e1_3_3_2,
  e1_3_4,
  e1_3_4_1,
  e1_3_4_2,
  e1_3_4_3,
  e1_3_5,
  e1_3_6,
  e1_3_7,
  e1_4,
  e1_4_1,
  e1_4_1_1,
  e1_4_1_2,
  e1_4_1_3,
  e1_4_1_4,
  e1_4_2,
  e1_4_2_1,
  e1_4_2_2,
  e1_4_2_3,
  e1_4_2_4,
  e1_4_3,
];
