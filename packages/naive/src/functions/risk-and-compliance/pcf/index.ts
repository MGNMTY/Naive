// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS } from "../../metamodel/sources.ts";
import { e11_1 } from "./p11-1.ts";
import { e11_1_1, e11_1_1_1, e11_1_1_2, e11_1_1_3, e11_1_1_4, e11_1_1_5 } from "./p11-1-1.ts";
import { e11_1_2, e11_1_2_1, e11_1_2_2, e11_1_2_3, e11_1_2_4, e11_1_2_5, e11_1_2_6, e11_1_2_7, e11_1_2_8, e11_1_2_9 } from "./p11-1-2.ts";
import { e11_1_3, e11_1_3_1, e11_1_3_2, e11_1_3_3, e11_1_3_3_1, e11_1_3_4, e11_1_3_5, e11_1_3_6, e11_1_3_7 } from "./p11-1-3.ts";
import { e11_2 } from "./p11-2.ts";
import { e11_2_1, e11_2_1_1, e11_2_1_2, e11_2_1_3, e11_2_1_4 } from "./p11-2-1.ts";
import { e11_2_2, e11_2_2_1, e11_2_2_2, e11_2_2_3, e11_2_2_4, e11_2_2_5, e11_2_2_6, e11_2_2_7, e11_2_2_8, e11_2_2_9 } from "./p11-2-2.ts";
import { e11_3 } from "./p11-3.ts";
import { e11_3_1 } from "./p11-3-1.ts";
import { e11_3_2 } from "./p11-3-2.ts";
import { e11_3_3 } from "./p11-3-3.ts";
import { e11_3_4 } from "./p11-3-4.ts";
import { e11_3_5 } from "./p11-3-5.ts";
import { e11_3_6 } from "./p11-3-6.ts";
import { e11_4 } from "./p11-4.ts";
import { e11_4_1 } from "./p11-4-1.ts";
import { e11_4_2 } from "./p11-4-2.ts";
import { e11_4_3 } from "./p11-4-3.ts";
import { e11_4_4 } from "./p11-4-4.ts";
import { e11_4_5 } from "./p11-4-5.ts";

export const e11: Element = {
  id: "11.0", level: 1, parent: "0",
  apqc: { pcf_id: 16437, name: "Manage Enterprise Risk, Compliance, Remediation, and Resiliency", definition: "Ensuring that an organization effectively manages its risk. Process groups are aligned with traditional risk management activities." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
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
  e11,
  e11_1,
  e11_1_1,
  e11_1_1_1,
  e11_1_1_2,
  e11_1_1_3,
  e11_1_1_4,
  e11_1_1_5,
  e11_1_2,
  e11_1_2_1,
  e11_1_2_2,
  e11_1_2_3,
  e11_1_2_4,
  e11_1_2_5,
  e11_1_2_6,
  e11_1_2_7,
  e11_1_2_8,
  e11_1_2_9,
  e11_1_3,
  e11_1_3_1,
  e11_1_3_2,
  e11_1_3_3,
  e11_1_3_3_1,
  e11_1_3_4,
  e11_1_3_5,
  e11_1_3_6,
  e11_1_3_7,
  e11_2,
  e11_2_1,
  e11_2_1_1,
  e11_2_1_2,
  e11_2_1_3,
  e11_2_1_4,
  e11_2_2,
  e11_2_2_1,
  e11_2_2_2,
  e11_2_2_3,
  e11_2_2_4,
  e11_2_2_5,
  e11_2_2_6,
  e11_2_2_7,
  e11_2_2_8,
  e11_2_2_9,
  e11_3,
  e11_3_1,
  e11_3_2,
  e11_3_3,
  e11_3_4,
  e11_3_5,
  e11_3_6,
  e11_4,
  e11_4_1,
  e11_4_2,
  e11_4_3,
  e11_4_4,
  e11_4_5,
];
