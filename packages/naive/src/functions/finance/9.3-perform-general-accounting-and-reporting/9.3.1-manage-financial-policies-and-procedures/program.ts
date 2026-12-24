// finance 9.3.1 "Manage financial policies and procedures". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_3_1 } from "../../pcf/p9-3-1.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e9_3_1, {
  title: "Manage financial policies and procedures",
  activities: {
    "9.3.1.1": activity({
      title: "Negotiate service-level agreements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.3.1.2": activity({
      title: "Establish accounting policies",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.3.1.3": activity({
      title: "Publish accounting policies",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.3.1.4": activity({
      title: "Set and enforce approval limits",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.3.1.5": activity({
      title: "Establish common financial systems",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E9_1_1] },
  writes: [DecisionRecord],
});
