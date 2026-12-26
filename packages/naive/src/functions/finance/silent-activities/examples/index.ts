// The worked example of each silent activity, by its number.
import type { Example } from "../example.ts";
import { example as e9_1_2_5 } from "./9.1.2.5.ts";
import { example as e9_1_3_2 } from "./9.1.3.2.ts";
import { example as e9_1_3_3 } from "./9.1.3.3.ts";
import { example as e9_1_3_4 } from "./9.1.3.4.ts";
import { example as e9_1_3_5 } from "./9.1.3.5.ts";
import { example as e9_1_3_6 } from "./9.1.3.6.ts";
import { example as e9_1_4_2 } from "./9.1.4.2.ts";
import { example as e9_1_5_1 } from "./9.1.5.1.ts";
import { example as e9_1_5_2 } from "./9.1.5.2.ts";
import { example as e9_1_5_3 } from "./9.1.5.3.ts";
import { example as e9_1_5_4 } from "./9.1.5.4.ts";
import { example as e9_1_5_5 } from "./9.1.5.5.ts";
import { example as e9_1_5_6 } from "./9.1.5.6.ts";
import { example as e9_2_1_2 } from "./9.2.1.2.ts";
import { example as e9_2_1_3 } from "./9.2.1.3.ts";
import { example as e9_2_1_4 } from "./9.2.1.4.ts";
import { example as e9_2_1_5 } from "./9.2.1.5.ts";
import { example as e9_2_1_6 } from "./9.2.1.6.ts";
import { example as e9_2_1_7 } from "./9.2.1.7.ts";
import { example as e9_2_2_1 } from "./9.2.2.1.ts";
import { example as e9_2_3_4 } from "./9.2.3.4.ts";
import { example as e9_2_4_2 } from "./9.2.4.2.ts";
import { example as e9_2_4_3 } from "./9.2.4.3.ts";
import { example as e9_2_4_4 } from "./9.2.4.4.ts";
import { example as e9_2_4_6 } from "./9.2.4.6.ts";
import { example as e9_2_4_7 } from "./9.2.4.7.ts";
import { example as e9_2_5_2 } from "./9.2.5.2.ts";
import { example as e9_2_5_3 } from "./9.2.5.3.ts";
import { example as e9_2_5_4 } from "./9.2.5.4.ts";
import { example as e9_3_1_1 } from "./9.3.1.1.ts";
import { example as e9_3_1_4 } from "./9.3.1.4.ts";
import { example as e9_3_1_5 } from "./9.3.1.5.ts";
import { example as e9_3_2_8 } from "./9.3.2.8.ts";
import { example as e9_3_3_2 } from "./9.3.3.2.ts";
import { example as e9_3_3_8 } from "./9.3.3.8.ts";
import { example as e9_3_3_9 } from "./9.3.3.9.ts";
import { example as e9_3_4_3 } from "./9.3.4.3.ts";
import { example as e9_3_4_4 } from "./9.3.4.4.ts";
import { example as e9_3_4_5 } from "./9.3.4.5.ts";
import { example as e9_3_4_6 } from "./9.3.4.6.ts";
import { example as e9_3_4_7 } from "./9.3.4.7.ts";
import { example as e9_4_1_3 } from "./9.4.1.3.ts";
import { example as e9_4_1_4 } from "./9.4.1.4.ts";
import { example as e9_4_2_3 } from "./9.4.2.3.ts";
import { example as e9_4_2_5 } from "./9.4.2.5.ts";
import { example as e9_5_1_2 } from "./9.5.1.2.ts";
import { example as e9_5_1_3 } from "./9.5.1.3.ts";
import { example as e9_5_1_4 } from "./9.5.1.4.ts";
import { example as e9_5_1_5 } from "./9.5.1.5.ts";
import { example as e9_5_3_1 } from "./9.5.3.1.ts";
import { example as e9_5_3_2 } from "./9.5.3.2.ts";
import { example as e9_5_3_4 } from "./9.5.3.4.ts";
import { example as e9_5_3_5 } from "./9.5.3.5.ts";
import { example as e9_6_1_2 } from "./9.6.1.2.ts";
import { example as e9_6_1_7 } from "./9.6.1.7.ts";
import { example as e9_6_1_9 } from "./9.6.1.9.ts";
import { example as e9_6_3_2 } from "./9.6.3.2.ts";
import { example as e9_7_1_8 } from "./9.7.1.8.ts";
import { example as e9_7_2_5 } from "./9.7.2.5.ts";
import { example as e9_7_2_8 } from "./9.7.2.8.ts";
import { example as e9_7_3_7 } from "./9.7.3.7.ts";
import { example as e9_7_4_2 } from "./9.7.4.2.ts";
import { example as e9_7_4_3 } from "./9.7.4.3.ts";
import { example as e9_7_4_4 } from "./9.7.4.4.ts";
import { example as e9_7_5_2 } from "./9.7.5.2.ts";
import { example as e9_7_5_3 } from "./9.7.5.3.ts";
import { example as e9_7_5_4 } from "./9.7.5.4.ts";
import { example as e9_8_1_1 } from "./9.8.1.1.ts";
import { example as e9_8_1_4 } from "./9.8.1.4.ts";
import { example as e9_8_1_5 } from "./9.8.1.5.ts";
import { example as e9_8_3_1 } from "./9.8.3.1.ts";
import { example as e9_8_3_2 } from "./9.8.3.2.ts";
import { example as e9_8_3_3 } from "./9.8.3.3.ts";
import { example as e9_8_3_4 } from "./9.8.3.4.ts";
import { example as e9_9_1_1 } from "./9.9.1.1.ts";
import { example as e9_9_1_2 } from "./9.9.1.2.ts";
import { example as e9_9_2_1 } from "./9.9.2.1.ts";
import { example as e9_9_2_2 } from "./9.9.2.2.ts";
import { example as e9_9_2_3 } from "./9.9.2.3.ts";
import { example as e9_9_2_6 } from "./9.9.2.6.ts";
import { example as e9_9_2_7 } from "./9.9.2.7.ts";
import { example as e9_10_3 } from "./9.10.3.ts";
import { example as e9_11_3 } from "./9.11.3.ts";

export const EXAMPLES: Readonly<Record<string, Example>> = {
  "9.1.2.5": e9_1_2_5,
  "9.1.3.2": e9_1_3_2,
  "9.1.3.3": e9_1_3_3,
  "9.1.3.4": e9_1_3_4,
  "9.1.3.5": e9_1_3_5,
  "9.1.3.6": e9_1_3_6,
  "9.1.4.2": e9_1_4_2,
  "9.1.5.1": e9_1_5_1,
  "9.1.5.2": e9_1_5_2,
  "9.1.5.3": e9_1_5_3,
  "9.1.5.4": e9_1_5_4,
  "9.1.5.5": e9_1_5_5,
  "9.1.5.6": e9_1_5_6,
  "9.2.1.2": e9_2_1_2,
  "9.2.1.3": e9_2_1_3,
  "9.2.1.4": e9_2_1_4,
  "9.2.1.5": e9_2_1_5,
  "9.2.1.6": e9_2_1_6,
  "9.2.1.7": e9_2_1_7,
  "9.2.2.1": e9_2_2_1,
  "9.2.3.4": e9_2_3_4,
  "9.2.4.2": e9_2_4_2,
  "9.2.4.3": e9_2_4_3,
  "9.2.4.4": e9_2_4_4,
  "9.2.4.6": e9_2_4_6,
  "9.2.4.7": e9_2_4_7,
  "9.2.5.2": e9_2_5_2,
  "9.2.5.3": e9_2_5_3,
  "9.2.5.4": e9_2_5_4,
  "9.3.1.1": e9_3_1_1,
  "9.3.1.4": e9_3_1_4,
  "9.3.1.5": e9_3_1_5,
  "9.3.2.8": e9_3_2_8,
  "9.3.3.2": e9_3_3_2,
  "9.3.3.8": e9_3_3_8,
  "9.3.3.9": e9_3_3_9,
  "9.3.4.3": e9_3_4_3,
  "9.3.4.4": e9_3_4_4,
  "9.3.4.5": e9_3_4_5,
  "9.3.4.6": e9_3_4_6,
  "9.3.4.7": e9_3_4_7,
  "9.4.1.3": e9_4_1_3,
  "9.4.1.4": e9_4_1_4,
  "9.4.2.3": e9_4_2_3,
  "9.4.2.5": e9_4_2_5,
  "9.5.1.2": e9_5_1_2,
  "9.5.1.3": e9_5_1_3,
  "9.5.1.4": e9_5_1_4,
  "9.5.1.5": e9_5_1_5,
  "9.5.3.1": e9_5_3_1,
  "9.5.3.2": e9_5_3_2,
  "9.5.3.4": e9_5_3_4,
  "9.5.3.5": e9_5_3_5,
  "9.6.1.2": e9_6_1_2,
  "9.6.1.7": e9_6_1_7,
  "9.6.1.9": e9_6_1_9,
  "9.6.3.2": e9_6_3_2,
  "9.7.1.8": e9_7_1_8,
  "9.7.2.5": e9_7_2_5,
  "9.7.2.8": e9_7_2_8,
  "9.7.3.7": e9_7_3_7,
  "9.7.4.2": e9_7_4_2,
  "9.7.4.3": e9_7_4_3,
  "9.7.4.4": e9_7_4_4,
  "9.7.5.2": e9_7_5_2,
  "9.7.5.3": e9_7_5_3,
  "9.7.5.4": e9_7_5_4,
  "9.8.1.1": e9_8_1_1,
  "9.8.1.4": e9_8_1_4,
  "9.8.1.5": e9_8_1_5,
  "9.8.3.1": e9_8_3_1,
  "9.8.3.2": e9_8_3_2,
  "9.8.3.3": e9_8_3_3,
  "9.8.3.4": e9_8_3_4,
  "9.9.1.1": e9_9_1_1,
  "9.9.1.2": e9_9_1_2,
  "9.9.2.1": e9_9_2_1,
  "9.9.2.2": e9_9_2_2,
  "9.9.2.3": e9_9_2_3,
  "9.9.2.6": e9_9_2_6,
  "9.9.2.7": e9_9_2_7,
  "9.10.3": e9_10_3,
  "9.11.3": e9_11_3,
};
