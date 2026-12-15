// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS } from "../../metamodel/sources.ts";
import { e5_1 } from "./p5-1.ts";
import { e5_1_1, e5_1_1_1, e5_1_1_2, e5_1_1_3, e5_1_1_4 } from "./p5-1-1.ts";
import { e5_1_2, e5_1_2_1, e5_1_2_2, e5_1_2_3, e5_1_2_4, e5_1_2_5, e5_1_2_6, e5_1_2_7 } from "./p5-1-2.ts";
import { e5_2 } from "./p5-2.ts";
import { e5_2_1, e5_2_1_1, e5_2_1_2, e5_2_1_3, e5_2_1_4, e5_2_1_5, e5_2_1_6, e5_2_1_7, e5_2_1_8 } from "./p5-2-1.ts";
import { e5_2_2, e5_2_2_1, e5_2_2_2, e5_2_2_3, e5_2_2_4, e5_2_2_5, e5_2_2_6 } from "./p5-2-2.ts";
import { e5_2_3, e5_2_3_1, e5_2_3_2, e5_2_3_3, e5_2_3_4, e5_2_3_5, e5_2_3_6, e5_2_3_7 } from "./p5-2-3.ts";
import { e5_3 } from "./p5-3.ts";
import { e5_3_1 } from "./p5-3-1.ts";
import { e5_3_2 } from "./p5-3-2.ts";
import { e5_3_3 } from "./p5-3-3.ts";
import { e5_3_4 } from "./p5-3-4.ts";
import { e5_4 } from "./p5-4.ts";
import { e5_4_1, e5_4_1_1, e5_4_1_2, e5_4_1_3, e5_4_1_4, e5_4_1_5, e5_4_1_6, e5_4_1_6_1, e5_4_1_6_2, e5_4_1_7 } from "./p5-4-1.ts";
import { e5_4_2, e5_4_2_1, e5_4_2_2, e5_4_2_3, e5_4_2_4, e5_4_2_5, e5_4_2_6, e5_4_2_7 } from "./p5-4-2.ts";
import { e5_4_3, e5_4_3_1, e5_4_3_2, e5_4_3_3, e5_4_3_4, e5_4_3_5, e5_4_3_6, e5_4_3_7 } from "./p5-4-3.ts";

export const e5: Element = {
  id: "5.0", level: 1, parent: "0",
  apqc: { pcf_id: 20025, name: "Deliver Services", definition: "Offering services to customers. This is the act of providing service delivery as a core business practice and covers identifying strategies for performing service delivery, managing resources, and delivering services to the customer." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("deliver", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

/** Every element of this function, the function first, in hierarchy order. */
export const elements: readonly Element[] = [
  e5,
  e5_1,
  e5_1_1,
  e5_1_1_1,
  e5_1_1_2,
  e5_1_1_3,
  e5_1_1_4,
  e5_1_2,
  e5_1_2_1,
  e5_1_2_2,
  e5_1_2_3,
  e5_1_2_4,
  e5_1_2_5,
  e5_1_2_6,
  e5_1_2_7,
  e5_2,
  e5_2_1,
  e5_2_1_1,
  e5_2_1_2,
  e5_2_1_3,
  e5_2_1_4,
  e5_2_1_5,
  e5_2_1_6,
  e5_2_1_7,
  e5_2_1_8,
  e5_2_2,
  e5_2_2_1,
  e5_2_2_2,
  e5_2_2_3,
  e5_2_2_4,
  e5_2_2_5,
  e5_2_2_6,
  e5_2_3,
  e5_2_3_1,
  e5_2_3_2,
  e5_2_3_3,
  e5_2_3_4,
  e5_2_3_5,
  e5_2_3_6,
  e5_2_3_7,
  e5_3,
  e5_3_1,
  e5_3_2,
  e5_3_3,
  e5_3_4,
  e5_4,
  e5_4_1,
  e5_4_1_1,
  e5_4_1_2,
  e5_4_1_3,
  e5_4_1_4,
  e5_4_1_5,
  e5_4_1_6,
  e5_4_1_6_1,
  e5_4_1_6_2,
  e5_4_1_7,
  e5_4_2,
  e5_4_2_1,
  e5_4_2_2,
  e5_4_2_3,
  e5_4_2_4,
  e5_4_2_5,
  e5_4_2_6,
  e5_4_2_7,
  e5_4_3,
  e5_4_3_1,
  e5_4_3_2,
  e5_4_3_3,
  e5_4_3_4,
  e5_4_3_5,
  e5_4_3_6,
  e5_4_3_7,
];
