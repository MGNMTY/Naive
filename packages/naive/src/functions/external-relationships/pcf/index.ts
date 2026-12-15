// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS } from "../../metamodel/sources.ts";
import { e12_1 } from "./p12-1.ts";
import { e12_1_1 } from "./p12-1-1.ts";
import { e12_1_2 } from "./p12-1-2.ts";
import { e12_1_3 } from "./p12-1-3.ts";
import { e12_2 } from "./p12-2.ts";
import { e12_2_1, e12_2_1_1, e12_2_1_2, e12_2_1_3, e12_2_1_4, e12_2_1_5, e12_2_1_6 } from "./p12-2-1.ts";
import { e12_2_2, e12_2_2_1, e12_2_2_2, e12_2_2_3, e12_2_2_4 } from "./p12-2-2.ts";
import { e12_2_3, e12_2_3_1, e12_2_3_2, e12_2_3_3 } from "./p12-2-3.ts";
import { e12_2_4 } from "./p12-2-4.ts";
import { e12_3 } from "./p12-3.ts";
import { e12_3_1 } from "./p12-3-1.ts";
import { e12_3_2 } from "./p12-3-2.ts";
import { e12_4 } from "./p12-4.ts";
import { e12_4_1 } from "./p12-4-1.ts";
import { e12_4_2 } from "./p12-4-2.ts";
import { e12_4_3 } from "./p12-4-3.ts";
import { e12_4_4, e12_4_4_1, e12_4_4_2 } from "./p12-4-4.ts";
import { e12_4_5, e12_4_5_1, e12_4_5_2, e12_4_5_3, e12_4_5_4, e12_4_5_5, e12_4_5_6 } from "./p12-4-5.ts";
import { e12_4_6, e12_4_6_1, e12_4_6_2, e12_4_6_3, e12_4_6_4 } from "./p12-4-6.ts";
import { e12_4_7 } from "./p12-4-7.ts";
import { e12_4_8 } from "./p12-4-8.ts";
import { e12_4_9 } from "./p12-4-9.ts";
import { e12_5 } from "./p12-5.ts";
import { e12_5_1 } from "./p12-5-1.ts";
import { e12_5_2 } from "./p12-5-2.ts";
import { e12_5_3 } from "./p12-5-3.ts";
import { e12_5_4 } from "./p12-5-4.ts";
import { e12_5_5 } from "./p12-5-5.ts";

export const e12: Element = {
  id: "12.0", level: 1, parent: "0",
  apqc: { pcf_id: 10012, name: "Manage External Relationships", definition: "Fostering external relationships with stakeholders of the entity, including investors, government and industry, the board of directors, and the general public. This is not related to customer management." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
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
  e12,
  e12_1,
  e12_1_1,
  e12_1_2,
  e12_1_3,
  e12_2,
  e12_2_1,
  e12_2_1_1,
  e12_2_1_2,
  e12_2_1_3,
  e12_2_1_4,
  e12_2_1_5,
  e12_2_1_6,
  e12_2_2,
  e12_2_2_1,
  e12_2_2_2,
  e12_2_2_3,
  e12_2_2_4,
  e12_2_3,
  e12_2_3_1,
  e12_2_3_2,
  e12_2_3_3,
  e12_2_4,
  e12_3,
  e12_3_1,
  e12_3_2,
  e12_4,
  e12_4_1,
  e12_4_2,
  e12_4_3,
  e12_4_4,
  e12_4_4_1,
  e12_4_4_2,
  e12_4_5,
  e12_4_5_1,
  e12_4_5_2,
  e12_4_5_3,
  e12_4_5_4,
  e12_4_5_5,
  e12_4_5_6,
  e12_4_6,
  e12_4_6_1,
  e12_4_6_2,
  e12_4_6_3,
  e12_4_6_4,
  e12_4_7,
  e12_4_8,
  e12_4_9,
  e12_5,
  e12_5_1,
  e12_5_2,
  e12_5_3,
  e12_5_4,
  e12_5_5,
];
