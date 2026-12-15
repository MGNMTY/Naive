// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS } from "../../metamodel/sources.ts";
import { e6_1 } from "./p6-1.ts";
import { e6_1_1 } from "./p6-1-1.ts";
import { e6_1_2 } from "./p6-1-2.ts";
import { e6_1_3 } from "./p6-1-3.ts";
import { e6_1_4 } from "./p6-1-4.ts";
import { e6_1_5 } from "./p6-1-5.ts";
import { e6_1_6 } from "./p6-1-6.ts";
import { e6_2 } from "./p6-2.ts";
import { e6_2_1, e6_2_1_1, e6_2_1_2, e6_2_1_3, e6_2_1_4 } from "./p6-2-1.ts";
import { e6_2_2, e6_2_2_1, e6_2_2_2, e6_2_2_3, e6_2_2_4, e6_2_2_5, e6_2_2_6 } from "./p6-2-2.ts";
import { e6_2_3, e6_2_3_1, e6_2_3_2, e6_2_3_3, e6_2_3_4, e6_2_3_5 } from "./p6-2-3.ts";
import { e6_2_4, e6_2_4_1, e6_2_4_2 } from "./p6-2-4.ts";
import { e6_2_5 } from "./p6-2-5.ts";
import { e6_3 } from "./p6-3.ts";
import { e6_3_1 } from "./p6-3-1.ts";
import { e6_3_2, e6_3_2_1, e6_3_2_2, e6_3_2_3, e6_3_2_3_1, e6_3_2_3_2, e6_3_2_3_3, e6_3_2_3_4, e6_3_2_3_5, e6_3_2_4, e6_3_2_5, e6_3_2_6, e6_3_2_7, e6_3_2_8, e6_3_2_9, e6_3_2_10 } from "./p6-3-2.ts";
import { e6_3_3, e6_3_3_1, e6_3_3_2 } from "./p6-3-3.ts";
import { e6_3_4, e6_3_4_1, e6_3_4_1_1, e6_3_4_1_2, e6_3_4_1_3, e6_3_4_2, e6_3_4_2_1, e6_3_4_2_2, e6_3_4_3, e6_3_4_3_1, e6_3_4_3_2, e6_3_4_3_3, e6_3_4_4, e6_3_4_4_1, e6_3_4_4_2, e6_3_4_4_3, e6_3_4_4_4 } from "./p6-3-4.ts";
import { e6_4 } from "./p6-4.ts";
import { e6_4_1 } from "./p6-4-1.ts";
import { e6_4_2 } from "./p6-4-2.ts";
import { e6_4_3 } from "./p6-4-3.ts";
import { e6_4_4 } from "./p6-4-4.ts";
import { e6_4_5 } from "./p6-4-5.ts";
import { e6_4_6 } from "./p6-4-6.ts";
import { e6_5 } from "./p6-5.ts";
import { e6_5_1, e6_5_1_1, e6_5_1_2, e6_5_1_3 } from "./p6-5-1.ts";
import { e6_5_2, e6_5_2_1, e6_5_2_2, e6_5_2_3 } from "./p6-5-2.ts";
import { e6_5_3, e6_5_3_1, e6_5_3_2, e6_5_3_3, e6_5_3_4, e6_5_3_5 } from "./p6-5-3.ts";
import { e6_5_4, e6_5_4_1, e6_5_4_2, e6_5_4_3, e6_5_4_4, e6_5_4_5 } from "./p6-5-4.ts";
import { e6_5_5 } from "./p6-5-5.ts";

export const e6: Element = {
  id: "6.0", level: 1, parent: "0",
  apqc: { pcf_id: 20085, name: "Manage Customer Service", definition: "Managing interactions with current customers after the delivery of products and services. This includes developing and planning customer service practices with a focus on handling inquiries after sales, feedback, warranties, recalls, and other related processes." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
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
  e6,
  e6_1,
  e6_1_1,
  e6_1_2,
  e6_1_3,
  e6_1_4,
  e6_1_5,
  e6_1_6,
  e6_2,
  e6_2_1,
  e6_2_1_1,
  e6_2_1_2,
  e6_2_1_3,
  e6_2_1_4,
  e6_2_2,
  e6_2_2_1,
  e6_2_2_2,
  e6_2_2_3,
  e6_2_2_4,
  e6_2_2_5,
  e6_2_2_6,
  e6_2_3,
  e6_2_3_1,
  e6_2_3_2,
  e6_2_3_3,
  e6_2_3_4,
  e6_2_3_5,
  e6_2_4,
  e6_2_4_1,
  e6_2_4_2,
  e6_2_5,
  e6_3,
  e6_3_1,
  e6_3_2,
  e6_3_2_1,
  e6_3_2_2,
  e6_3_2_3,
  e6_3_2_3_1,
  e6_3_2_3_2,
  e6_3_2_3_3,
  e6_3_2_3_4,
  e6_3_2_3_5,
  e6_3_2_4,
  e6_3_2_5,
  e6_3_2_6,
  e6_3_2_7,
  e6_3_2_8,
  e6_3_2_9,
  e6_3_2_10,
  e6_3_3,
  e6_3_3_1,
  e6_3_3_2,
  e6_3_4,
  e6_3_4_1,
  e6_3_4_1_1,
  e6_3_4_1_2,
  e6_3_4_1_3,
  e6_3_4_2,
  e6_3_4_2_1,
  e6_3_4_2_2,
  e6_3_4_3,
  e6_3_4_3_1,
  e6_3_4_3_2,
  e6_3_4_3_3,
  e6_3_4_4,
  e6_3_4_4_1,
  e6_3_4_4_2,
  e6_3_4_4_3,
  e6_3_4_4_4,
  e6_4,
  e6_4_1,
  e6_4_2,
  e6_4_3,
  e6_4_4,
  e6_4_5,
  e6_4_6,
  e6_5,
  e6_5_1,
  e6_5_1_1,
  e6_5_1_2,
  e6_5_1_3,
  e6_5_2,
  e6_5_2_1,
  e6_5_2_2,
  e6_5_2_3,
  e6_5_3,
  e6_5_3_1,
  e6_5_3_2,
  e6_5_3_3,
  e6_5_3_4,
  e6_5_3_5,
  e6_5_4,
  e6_5_4_1,
  e6_5_4_2,
  e6_5_4_3,
  e6_5_4_4,
  e6_5_4_5,
  e6_5_5,
];
