// finance 9.4.2 "Perform capital project accounting". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_4_2 } from "../../pcf/p9-4-2.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";

export const program = process(e9_4_2, {
  title: "Perform capital project accounting",
  activities: {
    "9.4.2.1": activity({
      title: "Create project account codes",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.4.2.2": activity({
      title: "Record project-related transactions",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.4.2.3": activity({
      title: "Monitor and track capital projects and budget spending",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.4.2.4": activity({
      title: "Close/capitalize projects",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.4.2.5": activity({
      title: "Measure financial returns on completed capital projects",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E9_1_1] },
  writes: [DecisionRecord, SpendRegister],
});
