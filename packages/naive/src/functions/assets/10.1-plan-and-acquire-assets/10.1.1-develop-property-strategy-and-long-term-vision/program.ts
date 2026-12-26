// assets 10.1.1 "Develop property strategy and long term vision". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e10_1_1 } from "./element.ts";
import { askWhatAPlaceMustDo } from "./10.1.1.1-confirm-alignment-of-property-requirements-with-business-strategy/ask-what-a-place-must-do.ts";
import { askForAMarketStudy } from "./10.1.1.2-appraise-the-external-environment/ask-for-a-market-study.ts";
import { activity, changed, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Lease } from "../../../../records/types/lease.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { StrategicInitiative } from "../../../../records/types/strategic-initiative.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";

export const program = process(e10_1_1, {
  title: "Develop property strategy and long term vision",
  activities: {
    "10.1.1.1": askWhatAPlaceMustDo,
    "10.1.1.2": askForAMarketStudy,
    "10.1.1.3": activity({
      title: "Determine build, buy, or lease decision",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "schedule", every: "once" }, { kind: "request" }, changed(Goal, ["statement", "due", "status"]), changed(StrategicInitiative, ["starts", "ends", "status"]), changed(TeamPlan, ["roles"]), changed(Requirement, ["statement", "status"]), changed(Lease, ["end", "rent", "status"])],
  writes: [Lease, FixedAsset, DecisionRecord],
});
