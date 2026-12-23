// strategy 1.3.2 "Evaluate strategic initiatives". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e1_3_2 } from "../../pcf/p1-3-2.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E1_1_1 } from "../../pcf/handles.ts";
import { Bet } from "../../../../records/types/bet.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { PreRegistration } from "../../../../records/types/pre-registration.record.ts";

export const program = process(e1_3_2, {
  title: "Evaluate strategic initiatives",
  activities: {
    "1.3.2.1": activity({
      title: "Determine business value for each strategic priority",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "1.3.2.2": activity({
      title: "Determine the customer value for each strategic priority",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "record-state", type: Bet, state: "registered" }, { kind: "request" }],
  requires: { meetings: [E1_1_1], records: [PreRegistration] },
  writes: [DecisionRecord, Bet, Goal],
});
