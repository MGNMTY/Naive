// external-relationships 12.1.1 "Plan, build, and manage lender relations". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e12_1_1 } from "../../pcf/p12-1-1.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E1_1_1 } from "../../../strategy/pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Investor } from "../../../../records/types/investor.record.ts";
import { Raise } from "../../../../records/types/raise.record.ts";
import { StakeholderUpdate } from "../../../../records/types/stakeholder-update.record.ts";
import { ValidationProblem } from "../../../../records/types/validation-problem.record.ts";

export const program = process(e12_1_1, {
  title: "Plan, build, and manage lender relations",
  activities: {
    "12.1.1.N1": activity({
      title: "Learn the venture's investors and raise",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "12.1.1.N1.N1": task.hole("Learn the venture's investors and raise", "intake carried from external-relationships/intake; tasks not written yet"),
      },
    }),
  },
  triggers: [{ kind: "schedule", every: "once" }, { kind: "request" }],
  requires: { meetings: [E1_1_1], records: [Goal, ValidationProblem] },
  writes: [DecisionRecord, Raise, StakeholderUpdate, Investor, Handoff],
});
