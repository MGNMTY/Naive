// finance 9.8.1 "Establish internal controls, policies, and procedures". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_8_1 } from "../../pcf/p9-8-1.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e9_8_1, {
  title: "Establish internal controls, policies, and procedures",
  activities: {
    "9.8.1.1": activity({
      title: "Establish board of directors and audit committee",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.8.1.2": activity({
      title: "Define and communicate code of ethics",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.8.1.3": activity({
      title: "Assign roles and responsibility for internal controls",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.8.1.4": activity({
      title: "Define business process objectives and risks",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.8.1.5": activity({
      title: "Define entity/unit risk tolerances",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E9_1_1] },
  writes: [DecisionRecord],
});
