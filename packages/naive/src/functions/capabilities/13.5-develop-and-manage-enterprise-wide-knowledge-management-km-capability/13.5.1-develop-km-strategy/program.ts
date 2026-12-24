// capabilities 13.5.1 "Develop KM strategy". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e13_5_1 } from "../../pcf/p13-5-1.ts";
import { CODE_STEPS } from "../../../../engine/element-code/capabilities.ts";
import { codeStep } from "../../../../engine/program/code.ts";
import { activity, asWhen, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E13_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Process } from "../../../../records/types/process.record.ts";

export const program = process(e13_5_1, {
  title: "Develop KM strategy",
  activities: {
    "13.5.1.1": activity({
      title: "Develop governance model with roles and accountability",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.5.1.2": activity({
      title: "Define roles and accountability of core group versus operating units",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(codeStep(CODE_STEPS, "capabilities/13-5-1-develop-km-strategy", "define-core-and-unit-roles", "test"))],
      tasks: {},
    }),
    "13.5.1.3": activity({
      title: "Develop funding models",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.5.1.4": activity({
      title: "Identify links to key initiatives",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.5.1.5": activity({
      title: "Develop core KM methodologies",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.5.1.6": activity({
      title: "Assess IT needs and engage IT function",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.5.1.7": activity({
      title: "Develop training and communication plans",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.5.1.8": activity({
      title: "Develop change management approaches",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.5.1.9": activity({
      title: "Develop strategic measures and indicators",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E13_1_1] },
  writes: [Process, DecisionRecord, Handoff],
});
