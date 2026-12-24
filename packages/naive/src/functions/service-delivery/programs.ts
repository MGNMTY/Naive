// Every program of service-delivery, one per level 3 process. Written by packages/naive/importers/generate-programs.ts on every run; do not edit.

import type { Program } from "../../engine/program/program.ts";
import { program as p5_1_1 } from "./5.1-establish-service-delivery-governance-and-strategies/5.1.1-establish-service-delivery-governance/program.ts";
import { program as p5_1_2 } from "./5.1-establish-service-delivery-governance-and-strategies/5.1.2-develop-service-delivery-strategies/program.ts";
import { program as p5_2_1 } from "./5.2-manage-service-delivery-resources/5.2.1-manage-service-delivery-resource-demand/program.ts";
import { program as p5_2_2 } from "./5.2-manage-service-delivery-resources/5.2.2-create-and-manage-resource-plan/program.ts";
import { program as p5_2_3 } from "./5.2-manage-service-delivery-resources/5.2.3-enable-service-delivery-resources/program.ts";
import { program as p5_3_1 } from "./5.3-manage-and-operate-service-delivery-system/5.3.1-perform-service-delivery-system-planning/program.ts";
import { program as p5_3_2 } from "./5.3-manage-and-operate-service-delivery-system/5.3.2-perform-service-delivery-system-startup/program.ts";
import { program as p5_3_3 } from "./5.3-manage-and-operate-service-delivery-system/5.3.3-operate-service-delivery-system/program.ts";
import { program as p5_3_4 } from "./5.3-manage-and-operate-service-delivery-system/5.3.4-assure-service-delivery-system-service/program.ts";
import { program as p5_4_1 } from "./5.4-deliver-service-to-customer/5.4.1-initiate-service-delivery/program.ts";
import { program as p5_4_2 } from "./5.4-deliver-service-to-customer/5.4.2-execute-service-delivery/program.ts";
import { program as p5_4_3 } from "./5.4-deliver-service-to-customer/5.4.3-complete-service-delivery/program.ts";

/** Every program of this function, in hierarchy order. */
export const programs: readonly Program[] = [
  p5_1_1,
  p5_1_2,
  p5_2_1,
  p5_2_2,
  p5_2_3,
  p5_3_1,
  p5_3_2,
  p5_3_3,
  p5_3_4,
  p5_4_1,
  p5_4_2,
  p5_4_3,
];
