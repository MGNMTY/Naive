// it 8.6.4 "Implement technology solutions". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_6_4 } from "../../pcf/p8-6-4.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E8_1_1 } from "../../pcf/handles.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e8_6_4, {
  title: "Implement technology solutions",
  activities: {
    "8.6.4.1": activity({
      title: "Confirm hardware/software operational status",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.6.4.2": activity({
      title: "Confirm operational availability",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.6.4.3": activity({
      title: "Execute internal IT implementation plan",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.6.4.4": activity({
      title: "Confirm implementation completion",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.6.4.5": activity({
      title: "Implement software change/release",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.6.4.6": activity({
      title: "Perform post-installation testing",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.6.4.7": activity({
      title: "Distribute software components network-wide",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.6.4.8": activity({
      title: "Verify change/release implementation success",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.6.4.9": activity({
      title: "Execute roll-back plan",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Connection, Handoff],
});
