// it 8.5.3 "Develop and manage service/solution architecture". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_5_3 } from "../../pcf/p8-5-3.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E8_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e8_5_3, {
  title: "Develop and manage service/solution architecture",
  activities: {
    "8.5.3.1": activity({
      title: "Assess IT application and infrastructure architecture constraints",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.5.3.2": activity({
      title: "Assess business constraints on IT service/solution",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.5.3.3": activity({
      title: "Determine IT component integration requirements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.5.3.4": activity({
      title: "Identify opportunities for IT component reuse",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.5.3.5": activity({
      title: "Promote adoption of existing service/solution architecture",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.5.3.6": activity({
      title: "Develop and maintain service/solution architectures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.5.3.7": activity({
      title: "Assess IT service/solution architecture conformance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.5.3.8": activity({
      title: "Manage architectural exceptions",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Handoff],
});
