// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS } from "../../metamodel/sources.ts";
import { e7_1 } from "./p7-1.ts";
import { e7_1_1, e7_1_1_1, e7_1_1_2, e7_1_1_3, e7_1_1_4, e7_1_1_5, e7_1_1_6, e7_1_1_7, e7_1_1_8, e7_1_1_9, e7_1_1_10 } from "./p7-1-1.ts";
import { e7_1_2, e7_1_2_1, e7_1_2_1_1, e7_1_2_1_2, e7_1_2_1_3, e7_1_2_1_4, e7_1_2_1_5, e7_1_2_2, e7_1_2_2_1, e7_1_2_2_2, e7_1_2_2_3, e7_1_2_3, e7_1_2_4, e7_1_2_5, e7_1_2_6, e7_1_2_7, e7_1_2_8, e7_1_2_9, e7_1_2_10, e7_1_2_11, e7_1_2_12, e7_1_2_13, e7_1_2_14, e7_1_2_15, e7_1_2_16 } from "./p7-1-2.ts";
import { e7_1_3, e7_1_3_1, e7_1_3_2, e7_1_3_3, e7_1_3_4 } from "./p7-1-3.ts";
import { e7_1_4 } from "./p7-1-4.ts";
import { e7_2 } from "./p7-2.ts";
import { e7_2_1, e7_2_1_1, e7_2_1_2, e7_2_1_3, e7_2_1_4, e7_2_1_5, e7_2_1_6, e7_2_1_7 } from "./p7-2-1.ts";
import { e7_2_2, e7_2_2_1, e7_2_2_2, e7_2_2_3, e7_2_2_4, e7_2_2_5, e7_2_2_6 } from "./p7-2-2.ts";
import { e7_2_3, e7_2_3_1, e7_2_3_2, e7_2_3_3, e7_2_3_4 } from "./p7-2-3.ts";
import { e7_2_4, e7_2_4_1, e7_2_4_2, e7_2_4_3 } from "./p7-2-4.ts";
import { e7_2_5, e7_2_5_1, e7_2_5_2, e7_2_5_3, e7_2_5_3_1, e7_2_5_4 } from "./p7-2-5.ts";
import { e7_3 } from "./p7-3.ts";
import { e7_3_1, e7_3_1_1, e7_3_1_2, e7_3_1_3 } from "./p7-3-1.ts";
import { e7_3_2, e7_3_2_1, e7_3_2_2, e7_3_2_3, e7_3_2_4 } from "./p7-3-2.ts";
import { e7_3_3, e7_3_3_1, e7_3_3_2, e7_3_3_3, e7_3_3_4, e7_3_3_4_1, e7_3_3_4_2, e7_3_3_4_3, e7_3_3_4_4 } from "./p7-3-3.ts";
import { e7_3_4, e7_3_4_1, e7_3_4_2, e7_3_4_3, e7_3_4_4, e7_3_4_5, e7_3_4_6, e7_3_4_6_1, e7_3_4_6_2, e7_3_4_6_3, e7_3_4_6_4, e7_3_4_7 } from "./p7-3-4.ts";
import { e7_4 } from "./p7-4.ts";
import { e7_4_1 } from "./p7-4-1.ts";
import { e7_4_2 } from "./p7-4-2.ts";
import { e7_4_3 } from "./p7-4-3.ts";
import { e7_4_4 } from "./p7-4-4.ts";
import { e7_4_5 } from "./p7-4-5.ts";
import { e7_5 } from "./p7-5.ts";
import { e7_5_1, e7_5_1_1, e7_5_1_2, e7_5_1_3, e7_5_1_4, e7_5_1_5, e7_5_1_6, e7_5_1_7, e7_5_1_8, e7_5_1_9 } from "./p7-5-1.ts";
import { e7_5_2, e7_5_2_1, e7_5_2_2, e7_5_2_3, e7_5_2_4 } from "./p7-5-2.ts";
import { e7_5_3, e7_5_3_1, e7_5_3_1_1, e7_5_3_1_2, e7_5_3_2 } from "./p7-5-3.ts";
import { e7_5_4 } from "./p7-5-4.ts";
import { e7_5_5 } from "./p7-5-5.ts";
import { e7_6 } from "./p7-6.ts";
import { e7_6_1 } from "./p7-6-1.ts";
import { e7_6_2, e7_6_2_1, e7_6_2_2, e7_6_2_3, e7_6_2_4 } from "./p7-6-2.ts";
import { e7_6_3, e7_6_3_1 } from "./p7-6-3.ts";
import { e7_7 } from "./p7-7.ts";
import { e7_7_1 } from "./p7-7-1.ts";
import { e7_7_2 } from "./p7-7-2.ts";
import { e7_7_3 } from "./p7-7-3.ts";
import { e7_7_4 } from "./p7-7-4.ts";
import { e7_7_5 } from "./p7-7-5.ts";
import { e7_7_6 } from "./p7-7-6.ts";
import { e7_7_7, e7_7_7_1, e7_7_7_2, e7_7_7_3, e7_7_7_4, e7_7_7_5 } from "./p7-7-7.ts";
import { e7_7_8, e7_7_8_1, e7_7_8_2, e7_7_8_3 } from "./p7-7-8.ts";
import { e7_7_9 } from "./p7-7-9.ts";
import { e7_8 } from "./p7-8.ts";
import { e7_8_1 } from "./p7-8-1.ts";
import { e7_8_2 } from "./p7-8-2.ts";
import { e7_8_3 } from "./p7-8-3.ts";

export const e7: Element = {
  id: "7.0", level: 1, parent: "0",
  apqc: { pcf_id: 10007, name: "Develop and Manage Human Resources", definition: "Delivering processes traditionally defined as \"human resources\". Process groups include those related to developing and maintaining workforce strategy, recruiting employees, developing and counseling employees, managing employee relations, rewarding and retaining employees, redeploying and retiring employees, managing employee information, and managing employee communications." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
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
  e7,
  e7_1,
  e7_1_1,
  e7_1_1_1,
  e7_1_1_2,
  e7_1_1_3,
  e7_1_1_4,
  e7_1_1_5,
  e7_1_1_6,
  e7_1_1_7,
  e7_1_1_8,
  e7_1_1_9,
  e7_1_1_10,
  e7_1_2,
  e7_1_2_1,
  e7_1_2_1_1,
  e7_1_2_1_2,
  e7_1_2_1_3,
  e7_1_2_1_4,
  e7_1_2_1_5,
  e7_1_2_2,
  e7_1_2_2_1,
  e7_1_2_2_2,
  e7_1_2_2_3,
  e7_1_2_3,
  e7_1_2_4,
  e7_1_2_5,
  e7_1_2_6,
  e7_1_2_7,
  e7_1_2_8,
  e7_1_2_9,
  e7_1_2_10,
  e7_1_2_11,
  e7_1_2_12,
  e7_1_2_13,
  e7_1_2_14,
  e7_1_2_15,
  e7_1_2_16,
  e7_1_3,
  e7_1_3_1,
  e7_1_3_2,
  e7_1_3_3,
  e7_1_3_4,
  e7_1_4,
  e7_2,
  e7_2_1,
  e7_2_1_1,
  e7_2_1_2,
  e7_2_1_3,
  e7_2_1_4,
  e7_2_1_5,
  e7_2_1_6,
  e7_2_1_7,
  e7_2_2,
  e7_2_2_1,
  e7_2_2_2,
  e7_2_2_3,
  e7_2_2_4,
  e7_2_2_5,
  e7_2_2_6,
  e7_2_3,
  e7_2_3_1,
  e7_2_3_2,
  e7_2_3_3,
  e7_2_3_4,
  e7_2_4,
  e7_2_4_1,
  e7_2_4_2,
  e7_2_4_3,
  e7_2_5,
  e7_2_5_1,
  e7_2_5_2,
  e7_2_5_3,
  e7_2_5_3_1,
  e7_2_5_4,
  e7_3,
  e7_3_1,
  e7_3_1_1,
  e7_3_1_2,
  e7_3_1_3,
  e7_3_2,
  e7_3_2_1,
  e7_3_2_2,
  e7_3_2_3,
  e7_3_2_4,
  e7_3_3,
  e7_3_3_1,
  e7_3_3_2,
  e7_3_3_3,
  e7_3_3_4,
  e7_3_3_4_1,
  e7_3_3_4_2,
  e7_3_3_4_3,
  e7_3_3_4_4,
  e7_3_4,
  e7_3_4_1,
  e7_3_4_2,
  e7_3_4_3,
  e7_3_4_4,
  e7_3_4_5,
  e7_3_4_6,
  e7_3_4_6_1,
  e7_3_4_6_2,
  e7_3_4_6_3,
  e7_3_4_6_4,
  e7_3_4_7,
  e7_4,
  e7_4_1,
  e7_4_2,
  e7_4_3,
  e7_4_4,
  e7_4_5,
  e7_5,
  e7_5_1,
  e7_5_1_1,
  e7_5_1_2,
  e7_5_1_3,
  e7_5_1_4,
  e7_5_1_5,
  e7_5_1_6,
  e7_5_1_7,
  e7_5_1_8,
  e7_5_1_9,
  e7_5_2,
  e7_5_2_1,
  e7_5_2_2,
  e7_5_2_3,
  e7_5_2_4,
  e7_5_3,
  e7_5_3_1,
  e7_5_3_1_1,
  e7_5_3_1_2,
  e7_5_3_2,
  e7_5_4,
  e7_5_5,
  e7_6,
  e7_6_1,
  e7_6_2,
  e7_6_2_1,
  e7_6_2_2,
  e7_6_2_3,
  e7_6_2_4,
  e7_6_3,
  e7_6_3_1,
  e7_7,
  e7_7_1,
  e7_7_2,
  e7_7_3,
  e7_7_4,
  e7_7_5,
  e7_7_6,
  e7_7_7,
  e7_7_7_1,
  e7_7_7_2,
  e7_7_7_3,
  e7_7_7_4,
  e7_7_7_5,
  e7_7_8,
  e7_7_8_1,
  e7_7_8_2,
  e7_7_8_3,
  e7_7_9,
  e7_8,
  e7_8_1,
  e7_8_2,
  e7_8_3,
];
