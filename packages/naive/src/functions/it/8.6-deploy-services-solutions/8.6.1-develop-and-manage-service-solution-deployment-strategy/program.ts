// it 8.6.1 "Develop and manage service/solution deployment strategy". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_6_1 } from "../../pcf/p8-6-1.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E8_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e8_6_1, {
  title: "Develop and manage service/solution deployment strategy",
  activities: {
    "8.6.1.1": activity({
      title: "Assess IT deployment business impact",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.6.1.2": activity({
      title: "Establish IT deployment policies",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.6.1.3": activity({
      title: "Define and create deployment procedure workflow",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.6.1.4": activity({
      title: "Define IT change/release standards",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.6.1.5": activity({
      title: "Assign deployment approval responsibilities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.6.1.6": activity({
      title: "Analyze deployments outcomes",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Handoff],
});
