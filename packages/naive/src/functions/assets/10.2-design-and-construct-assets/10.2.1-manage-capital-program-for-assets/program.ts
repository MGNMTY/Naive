// assets 10.2.1 "Manage capital program for assets". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e10_2_1 } from "./element.ts";
import { addPlannedPurchases } from "./10.2.1.1-define-capital-investment-plan/add-planned-purchases.ts";
import { chooseHowItIsPaidFor } from "./10.2.1.3-secure-construction-financing/choose-how-it-is-paid-for.ts";
import { activity, changed, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E10_1_1 } from "../../handles.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { MaintenancePlan } from "../../../../records/types/maintenance-plan.record.ts";

export const program = process(e10_2_1, {
  title: "Manage capital program for assets",
  activities: {
    "10.2.1.1": addPlannedPurchases,
    "10.2.1.2": activity({
      title: "Monitor capital program",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.2.1.3": chooseHowItIsPaidFor,
  },
  triggers: [{ kind: "request" }, changed(MaintenancePlan, ["period", "capital_lines"]), changed(Goal, ["statement", "status"]), changed(Budget, ["opening_cash", "lines", "end"]), changed(FixedAsset, ["useful_life_months", "status"]), changed(DecisionRecord, ["answer"])],
  requires: { meetings: [E10_1_1] },
});
