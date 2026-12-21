// capabilities 13.3.3 "Manage non-conformance". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e13_3_3 } from "../pcf/p13-3-3.ts";
import { activity, process, task, unchecked, unwritten } from "../../../engine/program/program.ts";

export const program = process(e13_3_3, {
  title: "Manage non-conformance",
  activities: {
    "13.3.3.1": activity({
      title: "Assess potential impact",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.3.3.2": activity({
      title: "Determine immediate action(s)",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.3.3.3": activity({
      title: "Identify root cause(s)",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.3.3.4": activity({
      title: "Take corrective or preventative action",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.3.3.5": activity({
      title: "Close non-conformance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "record-state", type: "operations/handoff", state: "failed" }, { kind: "request" }],
  requires: { meetings: ["capabilities/13.1.1"] },
  writes: ["capabilities/postmortems/[id]", "capabilities/processes/[id]", "decisions/*", "operations/handoff/[id]"],
});
