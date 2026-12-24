// capabilities 13.6.5 "Develop and manage content". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e13_6_5 } from "../../pcf/p13-6-5.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E13_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e13_6_5, {
  title: "Develop and manage content",
  activities: {
    "13.6.5.1": activity({
      title: "Identify new and existing content",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.6.5.2": activity({
      title: "Identify content control requirements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.6.5.3": activity({
      title: "Prepare created content",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.6.5.4": activity({
      title: "Prepare acquired content",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.6.5.5": activity({
      title: "Refine content",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.6.5.6": activity({
      title: "Enhance and adapt content",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.6.5.7": activity({
      title: "Perform content branding",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.6.5.8": activity({
      title: "Execute technical edits on content",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E13_1_1] },
  writes: [DecisionRecord, Handoff],
});
