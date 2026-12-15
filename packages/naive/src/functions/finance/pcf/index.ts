// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS } from "../../metamodel/sources.ts";
import { e9_1 } from "./p9-1.ts";
import { e9_1_1 } from "./p9-1-1.ts";
import { e9_1_2, e9_1_2_1, e9_1_2_2, e9_1_2_3, e9_1_2_4, e9_1_2_5 } from "./p9-1-2.ts";
import { e9_1_3, e9_1_3_1, e9_1_3_2, e9_1_3_3, e9_1_3_4, e9_1_3_5, e9_1_3_6 } from "./p9-1-3.ts";
import { e9_1_4, e9_1_4_1, e9_1_4_2, e9_1_4_3, e9_1_4_4 } from "./p9-1-4.ts";
import { e9_1_5, e9_1_5_1, e9_1_5_2, e9_1_5_3, e9_1_5_4, e9_1_5_5, e9_1_5_6, e9_1_5_7 } from "./p9-1-5.ts";
import { e9_2 } from "./p9-2.ts";
import { e9_2_1, e9_2_1_1, e9_2_1_2, e9_2_1_3, e9_2_1_4, e9_2_1_5, e9_2_1_6, e9_2_1_7 } from "./p9-2-1.ts";
import { e9_2_2, e9_2_2_1, e9_2_2_2, e9_2_2_3, e9_2_2_4, e9_2_2_5 } from "./p9-2-2.ts";
import { e9_2_3, e9_2_3_1, e9_2_3_2, e9_2_3_3, e9_2_3_4, e9_2_3_5 } from "./p9-2-3.ts";
import { e9_2_4, e9_2_4_1, e9_2_4_2, e9_2_4_3, e9_2_4_4, e9_2_4_5, e9_2_4_6, e9_2_4_7 } from "./p9-2-4.ts";
import { e9_2_5, e9_2_5_1, e9_2_5_2, e9_2_5_3, e9_2_5_4, e9_2_5_5, e9_2_5_6 } from "./p9-2-5.ts";
import { e9_3 } from "./p9-3.ts";
import { e9_3_1, e9_3_1_1, e9_3_1_2, e9_3_1_3, e9_3_1_4, e9_3_1_5 } from "./p9-3-1.ts";
import { e9_3_2, e9_3_2_1, e9_3_2_2, e9_3_2_3, e9_3_2_4, e9_3_2_5, e9_3_2_6, e9_3_2_7, e9_3_2_8, e9_3_2_9 } from "./p9-3-2.ts";
import { e9_3_3, e9_3_3_1, e9_3_3_2, e9_3_3_3, e9_3_3_4, e9_3_3_5, e9_3_3_6, e9_3_3_7, e9_3_3_8, e9_3_3_9 } from "./p9-3-3.ts";
import { e9_3_4, e9_3_4_1, e9_3_4_2, e9_3_4_3, e9_3_4_4, e9_3_4_5, e9_3_4_6, e9_3_4_7, e9_3_4_8 } from "./p9-3-4.ts";
import { e9_4 } from "./p9-4.ts";
import { e9_4_1, e9_4_1_1, e9_4_1_2, e9_4_1_3, e9_4_1_4 } from "./p9-4-1.ts";
import { e9_4_2, e9_4_2_1, e9_4_2_2, e9_4_2_3, e9_4_2_4, e9_4_2_5 } from "./p9-4-2.ts";
import { e9_5 } from "./p9-5.ts";
import { e9_5_1, e9_5_1_1, e9_5_1_2, e9_5_1_3, e9_5_1_4, e9_5_1_5 } from "./p9-5-1.ts";
import { e9_5_2, e9_5_2_1, e9_5_2_2, e9_5_2_3, e9_5_2_4, e9_5_2_5, e9_5_2_6, e9_5_2_7, e9_5_2_8 } from "./p9-5-2.ts";
import { e9_5_3, e9_5_3_1, e9_5_3_2, e9_5_3_3, e9_5_3_4, e9_5_3_5 } from "./p9-5-3.ts";
import { e9_6 } from "./p9-6.ts";
import { e9_6_1, e9_6_1_1, e9_6_1_2, e9_6_1_3, e9_6_1_4, e9_6_1_5, e9_6_1_6, e9_6_1_7, e9_6_1_8, e9_6_1_9, e9_6_1_10, e9_6_1_11 } from "./p9-6-1.ts";
import { e9_6_2, e9_6_2_1, e9_6_2_2, e9_6_2_3, e9_6_2_4, e9_6_2_5 } from "./p9-6-2.ts";
import { e9_6_3, e9_6_3_1, e9_6_3_2, e9_6_3_3, e9_6_3_4, e9_6_3_5, e9_6_3_6 } from "./p9-6-3.ts";
import { e9_7 } from "./p9-7.ts";
import { e9_7_1, e9_7_1_1, e9_7_1_2, e9_7_1_3, e9_7_1_4, e9_7_1_5, e9_7_1_6, e9_7_1_7, e9_7_1_8 } from "./p9-7-1.ts";
import { e9_7_2, e9_7_2_1, e9_7_2_2, e9_7_2_3, e9_7_2_4, e9_7_2_5, e9_7_2_6, e9_7_2_7, e9_7_2_8 } from "./p9-7-2.ts";
import { e9_7_3, e9_7_3_1, e9_7_3_2, e9_7_3_3, e9_7_3_4, e9_7_3_5, e9_7_3_6, e9_7_3_7 } from "./p9-7-3.ts";
import { e9_7_4, e9_7_4_1, e9_7_4_2, e9_7_4_3, e9_7_4_4, e9_7_4_5, e9_7_4_6, e9_7_4_7, e9_7_4_8 } from "./p9-7-4.ts";
import { e9_7_5, e9_7_5_1, e9_7_5_2, e9_7_5_2_1, e9_7_5_2_2, e9_7_5_2_3, e9_7_5_2_4, e9_7_5_3, e9_7_5_3_1, e9_7_5_3_2, e9_7_5_3_3, e9_7_5_3_4, e9_7_5_3_5, e9_7_5_4, e9_7_5_4_1, e9_7_5_4_2, e9_7_5_4_3, e9_7_5_4_4, e9_7_5_5, e9_7_5_5_1, e9_7_5_5_2, e9_7_5_5_3, e9_7_5_5_4, e9_7_5_5_5, e9_7_5_6 } from "./p9-7-5.ts";
import { e9_7_6 } from "./p9-7-6.ts";
import { e9_8 } from "./p9-8.ts";
import { e9_8_1, e9_8_1_1, e9_8_1_2, e9_8_1_3, e9_8_1_4, e9_8_1_5 } from "./p9-8-1.ts";
import { e9_8_2, e9_8_2_1, e9_8_2_2 } from "./p9-8-2.ts";
import { e9_8_3, e9_8_3_1, e9_8_3_2, e9_8_3_3, e9_8_3_4 } from "./p9-8-3.ts";
import { e9_9 } from "./p9-9.ts";
import { e9_9_1, e9_9_1_1, e9_9_1_2, e9_9_1_3 } from "./p9-9-1.ts";
import { e9_9_2, e9_9_2_1, e9_9_2_2, e9_9_2_3, e9_9_2_4, e9_9_2_5, e9_9_2_6, e9_9_2_7 } from "./p9-9-2.ts";
import { e9_10 } from "./p9-10.ts";
import { e9_10_1 } from "./p9-10-1.ts";
import { e9_10_2 } from "./p9-10-2.ts";
import { e9_10_3 } from "./p9-10-3.ts";
import { e9_10_4 } from "./p9-10-4.ts";
import { e9_11 } from "./p9-11.ts";
import { e9_11_1 } from "./p9-11-1.ts";
import { e9_11_2 } from "./p9-11-2.ts";
import { e9_11_3 } from "./p9-11-3.ts";
import { e9_11_4 } from "./p9-11-4.ts";
import { e9_11_5 } from "./p9-11-5.ts";
import { e9_11_6 } from "./p9-11-6.ts";
import { e9_11_7 } from "./p9-11-7.ts";
import { e9_11_8 } from "./p9-11-8.ts";
import { e9_11_9 } from "./p9-11-9.ts";
import { e9_11_10 } from "./p9-11-10.ts";

export const e9: Element = {
  id: "9.0", level: 1, parent: "0",
  apqc: { pcf_id: 17058, name: "Manage Financial Resources", definition: "Overseeing key back-office processes for organizations. This category includes process groups related to planning and management accounting, revenue accounting, general accounting and reporting, fixed-asset project accounting, payroll, accounts payable and expense reimbursements, treasury operations, internal controls, tax management, international funds/consolidation, and global trade services. Suggested KPIs" },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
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
  e9,
  e9_1,
  e9_1_1,
  e9_1_2,
  e9_1_2_1,
  e9_1_2_2,
  e9_1_2_3,
  e9_1_2_4,
  e9_1_2_5,
  e9_1_3,
  e9_1_3_1,
  e9_1_3_2,
  e9_1_3_3,
  e9_1_3_4,
  e9_1_3_5,
  e9_1_3_6,
  e9_1_4,
  e9_1_4_1,
  e9_1_4_2,
  e9_1_4_3,
  e9_1_4_4,
  e9_1_5,
  e9_1_5_1,
  e9_1_5_2,
  e9_1_5_3,
  e9_1_5_4,
  e9_1_5_5,
  e9_1_5_6,
  e9_1_5_7,
  e9_2,
  e9_2_1,
  e9_2_1_1,
  e9_2_1_2,
  e9_2_1_3,
  e9_2_1_4,
  e9_2_1_5,
  e9_2_1_6,
  e9_2_1_7,
  e9_2_2,
  e9_2_2_1,
  e9_2_2_2,
  e9_2_2_3,
  e9_2_2_4,
  e9_2_2_5,
  e9_2_3,
  e9_2_3_1,
  e9_2_3_2,
  e9_2_3_3,
  e9_2_3_4,
  e9_2_3_5,
  e9_2_4,
  e9_2_4_1,
  e9_2_4_2,
  e9_2_4_3,
  e9_2_4_4,
  e9_2_4_5,
  e9_2_4_6,
  e9_2_4_7,
  e9_2_5,
  e9_2_5_1,
  e9_2_5_2,
  e9_2_5_3,
  e9_2_5_4,
  e9_2_5_5,
  e9_2_5_6,
  e9_3,
  e9_3_1,
  e9_3_1_1,
  e9_3_1_2,
  e9_3_1_3,
  e9_3_1_4,
  e9_3_1_5,
  e9_3_2,
  e9_3_2_1,
  e9_3_2_2,
  e9_3_2_3,
  e9_3_2_4,
  e9_3_2_5,
  e9_3_2_6,
  e9_3_2_7,
  e9_3_2_8,
  e9_3_2_9,
  e9_3_3,
  e9_3_3_1,
  e9_3_3_2,
  e9_3_3_3,
  e9_3_3_4,
  e9_3_3_5,
  e9_3_3_6,
  e9_3_3_7,
  e9_3_3_8,
  e9_3_3_9,
  e9_3_4,
  e9_3_4_1,
  e9_3_4_2,
  e9_3_4_3,
  e9_3_4_4,
  e9_3_4_5,
  e9_3_4_6,
  e9_3_4_7,
  e9_3_4_8,
  e9_4,
  e9_4_1,
  e9_4_1_1,
  e9_4_1_2,
  e9_4_1_3,
  e9_4_1_4,
  e9_4_2,
  e9_4_2_1,
  e9_4_2_2,
  e9_4_2_3,
  e9_4_2_4,
  e9_4_2_5,
  e9_5,
  e9_5_1,
  e9_5_1_1,
  e9_5_1_2,
  e9_5_1_3,
  e9_5_1_4,
  e9_5_1_5,
  e9_5_2,
  e9_5_2_1,
  e9_5_2_2,
  e9_5_2_3,
  e9_5_2_4,
  e9_5_2_5,
  e9_5_2_6,
  e9_5_2_7,
  e9_5_2_8,
  e9_5_3,
  e9_5_3_1,
  e9_5_3_2,
  e9_5_3_3,
  e9_5_3_4,
  e9_5_3_5,
  e9_6,
  e9_6_1,
  e9_6_1_1,
  e9_6_1_2,
  e9_6_1_3,
  e9_6_1_4,
  e9_6_1_5,
  e9_6_1_6,
  e9_6_1_7,
  e9_6_1_8,
  e9_6_1_9,
  e9_6_1_10,
  e9_6_1_11,
  e9_6_2,
  e9_6_2_1,
  e9_6_2_2,
  e9_6_2_3,
  e9_6_2_4,
  e9_6_2_5,
  e9_6_3,
  e9_6_3_1,
  e9_6_3_2,
  e9_6_3_3,
  e9_6_3_4,
  e9_6_3_5,
  e9_6_3_6,
  e9_7,
  e9_7_1,
  e9_7_1_1,
  e9_7_1_2,
  e9_7_1_3,
  e9_7_1_4,
  e9_7_1_5,
  e9_7_1_6,
  e9_7_1_7,
  e9_7_1_8,
  e9_7_2,
  e9_7_2_1,
  e9_7_2_2,
  e9_7_2_3,
  e9_7_2_4,
  e9_7_2_5,
  e9_7_2_6,
  e9_7_2_7,
  e9_7_2_8,
  e9_7_3,
  e9_7_3_1,
  e9_7_3_2,
  e9_7_3_3,
  e9_7_3_4,
  e9_7_3_5,
  e9_7_3_6,
  e9_7_3_7,
  e9_7_4,
  e9_7_4_1,
  e9_7_4_2,
  e9_7_4_3,
  e9_7_4_4,
  e9_7_4_5,
  e9_7_4_6,
  e9_7_4_7,
  e9_7_4_8,
  e9_7_5,
  e9_7_5_1,
  e9_7_5_2,
  e9_7_5_2_1,
  e9_7_5_2_2,
  e9_7_5_2_3,
  e9_7_5_2_4,
  e9_7_5_3,
  e9_7_5_3_1,
  e9_7_5_3_2,
  e9_7_5_3_3,
  e9_7_5_3_4,
  e9_7_5_3_5,
  e9_7_5_4,
  e9_7_5_4_1,
  e9_7_5_4_2,
  e9_7_5_4_3,
  e9_7_5_4_4,
  e9_7_5_5,
  e9_7_5_5_1,
  e9_7_5_5_2,
  e9_7_5_5_3,
  e9_7_5_5_4,
  e9_7_5_5_5,
  e9_7_5_6,
  e9_7_6,
  e9_8,
  e9_8_1,
  e9_8_1_1,
  e9_8_1_2,
  e9_8_1_3,
  e9_8_1_4,
  e9_8_1_5,
  e9_8_2,
  e9_8_2_1,
  e9_8_2_2,
  e9_8_3,
  e9_8_3_1,
  e9_8_3_2,
  e9_8_3_3,
  e9_8_3_4,
  e9_9,
  e9_9_1,
  e9_9_1_1,
  e9_9_1_2,
  e9_9_1_3,
  e9_9_2,
  e9_9_2_1,
  e9_9_2_2,
  e9_9_2_3,
  e9_9_2_4,
  e9_9_2_5,
  e9_9_2_6,
  e9_9_2_7,
  e9_10,
  e9_10_1,
  e9_10_2,
  e9_10_3,
  e9_10_4,
  e9_11,
  e9_11_1,
  e9_11_2,
  e9_11_3,
  e9_11_4,
  e9_11_5,
  e9_11_6,
  e9_11_7,
  e9_11_8,
  e9_11_9,
  e9_11_10,
];
