// capabilities 13.6.2 "Develop and manage taxonomies". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e13_6_2 } from "../../pcf/p13-6-2.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E13_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Process } from "../../../../records/types/process.record.ts";

export const program = process(e13_6_2, {
  title: "Develop and manage taxonomies",
  activities: {
    "13.6.2.1": activity({
      title: "Determine content management requirements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.6.2.2": activity({
      title: "Define content taxonomies",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.6.2.3": activity({
      title: "Define file naming standards and tagging requirements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E13_1_1] },
  writes: [Process, DecisionRecord],
});
