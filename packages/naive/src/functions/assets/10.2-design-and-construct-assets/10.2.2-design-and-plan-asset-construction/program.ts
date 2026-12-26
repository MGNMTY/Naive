// assets 10.2.2 "Design and plan asset construction". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e10_2_2 } from "./element.ts";
import { chooseHowItIsContracted } from "./10.2.2.1-develop-construction-strategy/choose-how-it-is-contracted.ts";
import { activity, changed, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E10_1_1 } from "../../handles.ts";
import { Lease } from "../../../../records/types/lease.record.ts";
import { MaintenancePlan } from "../../../../records/types/maintenance-plan.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";

export const program = process(e10_2_2, {
  title: "Design and plan asset construction",
  activities: {
    "10.2.2.1": chooseHowItIsContracted,
    "10.2.2.2": activity({
      title: "Perform construction performance management",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.2.2.3": activity({
      title: "Obtain construction permissions",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.2.2.4": activity({
      title: "Design assets",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.2.2.5": activity({
      title: "Plan construction resources",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }, changed(MaintenancePlan, ["capital_lines"]), changed(Supplier, ["status"]), changed(Risk, ["treatment_plan", "status"]), changed(Lease, ["premises", "status"])],
  requires: { meetings: [E10_1_1] },
});
