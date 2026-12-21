// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { type Element } from "../../metamodel/element.ts";
import { e6 } from "./p6-0.ts";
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
