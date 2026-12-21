// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { type Element } from "../../metamodel/element.ts";
import { e10 } from "./p10-0.ts";
import { e10_1 } from "./p10-1.ts";
import { e10_1_1, e10_1_1_1, e10_1_1_2, e10_1_1_3 } from "./p10-1-1.ts";
import { e10_1_2, e10_1_2_1, e10_1_2_2, e10_1_2_3, e10_1_2_4, e10_1_2_5 } from "./p10-1-2.ts";
import { e10_1_3, e10_1_3_1, e10_1_3_2 } from "./p10-1-3.ts";
import { e10_1_4, e10_1_4_1, e10_1_4_2, e10_1_4_3 } from "./p10-1-4.ts";
import { e10_2 } from "./p10-2.ts";
import { e10_2_1, e10_2_1_1, e10_2_1_2, e10_2_1_3 } from "./p10-2-1.ts";
import { e10_2_2, e10_2_2_1, e10_2_2_2, e10_2_2_3, e10_2_2_4, e10_2_2_5 } from "./p10-2-2.ts";
import { e10_2_3, e10_2_3_1, e10_2_3_2, e10_2_3_3, e10_2_3_4, e10_2_3_5 } from "./p10-2-3.ts";
import { e10_2_4, e10_2_4_1, e10_2_4_2, e10_2_4_3, e10_2_4_4, e10_2_4_5 } from "./p10-2-4.ts";
import { e10_3 } from "./p10-3.ts";
import { e10_3_1, e10_3_1_1, e10_3_1_2, e10_3_1_3, e10_3_1_4, e10_3_1_5, e10_3_1_6, e10_3_1_7 } from "./p10-3-1.ts";
import { e10_3_2, e10_3_2_1, e10_3_2_2, e10_3_2_3, e10_3_2_4, e10_3_2_5, e10_3_2_6, e10_3_2_7 } from "./p10-3-2.ts";
import { e10_3_3, e10_3_3_1, e10_3_3_2, e10_3_3_3, e10_3_3_4, e10_3_3_5 } from "./p10-3-3.ts";
import { e10_4 } from "./p10-4.ts";
import { e10_4_1, e10_4_1_1, e10_4_1_2 } from "./p10-4-1.ts";
import { e10_4_2 } from "./p10-4-2.ts";
import { e10_4_3 } from "./p10-4-3.ts";
import { e10_4_4 } from "./p10-4-4.ts";
import { e10_4_5 } from "./p10-4-5.ts";
import { e10_4_6 } from "./p10-4-6.ts";
import { e10_4_7 } from "./p10-4-7.ts";
import { e10_4_8 } from "./p10-4-8.ts";
import { e10_4_9 } from "./p10-4-9.ts";
import { e10_4_10, e10_4_10_1, e10_4_10_2, e10_4_10_3, e10_4_10_4 } from "./p10-4-10.ts";
import { e10_4_11, e10_4_11_1, e10_4_11_2, e10_4_11_3, e10_4_11_4, e10_4_11_5, e10_4_11_6, e10_4_11_7, e10_4_11_8 } from "./p10-4-11.ts";

/** Every element of this function, the function first, in hierarchy order. */
export const elements: readonly Element[] = [
  e10,
  e10_1,
  e10_1_1,
  e10_1_1_1,
  e10_1_1_2,
  e10_1_1_3,
  e10_1_2,
  e10_1_2_1,
  e10_1_2_2,
  e10_1_2_3,
  e10_1_2_4,
  e10_1_2_5,
  e10_1_3,
  e10_1_3_1,
  e10_1_3_2,
  e10_1_4,
  e10_1_4_1,
  e10_1_4_2,
  e10_1_4_3,
  e10_2,
  e10_2_1,
  e10_2_1_1,
  e10_2_1_2,
  e10_2_1_3,
  e10_2_2,
  e10_2_2_1,
  e10_2_2_2,
  e10_2_2_3,
  e10_2_2_4,
  e10_2_2_5,
  e10_2_3,
  e10_2_3_1,
  e10_2_3_2,
  e10_2_3_3,
  e10_2_3_4,
  e10_2_3_5,
  e10_2_4,
  e10_2_4_1,
  e10_2_4_2,
  e10_2_4_3,
  e10_2_4_4,
  e10_2_4_5,
  e10_3,
  e10_3_1,
  e10_3_1_1,
  e10_3_1_2,
  e10_3_1_3,
  e10_3_1_4,
  e10_3_1_5,
  e10_3_1_6,
  e10_3_1_7,
  e10_3_2,
  e10_3_2_1,
  e10_3_2_2,
  e10_3_2_3,
  e10_3_2_4,
  e10_3_2_5,
  e10_3_2_6,
  e10_3_2_7,
  e10_3_3,
  e10_3_3_1,
  e10_3_3_2,
  e10_3_3_3,
  e10_3_3_4,
  e10_3_3_5,
  e10_4,
  e10_4_1,
  e10_4_1_1,
  e10_4_1_2,
  e10_4_2,
  e10_4_3,
  e10_4_4,
  e10_4_5,
  e10_4_6,
  e10_4_7,
  e10_4_8,
  e10_4_9,
  e10_4_10,
  e10_4_10_1,
  e10_4_10_2,
  e10_4_10_3,
  e10_4_10_4,
  e10_4_11,
  e10_4_11_1,
  e10_4_11_2,
  e10_4_11_3,
  e10_4_11_4,
  e10_4_11_5,
  e10_4_11_6,
  e10_4_11_7,
  e10_4_11_8,
];
