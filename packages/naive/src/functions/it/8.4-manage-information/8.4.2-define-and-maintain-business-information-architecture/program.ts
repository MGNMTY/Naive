// it 8.4.2 "Define and maintain business information architecture". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_4_2 } from "../../pcf/p8-4-2.ts";
import { CODE_STEPS } from "../../../../engine/element-code/it.ts";
import { codeStep } from "../../../../engine/program/code.ts";
import { activity, asWhen, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E8_1_1 } from "../../pcf/handles.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e8_4_2, {
  title: "Define and maintain business information architecture",
  activities: {
    "8.4.2.1": activity({
      title: "Determine enterprise business information requirements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.4.2.2": activity({
      title: "Define enterprise data models",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.4.2.3": activity({
      title: "Identify and understand external data sources",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.4.2.4": activity({
      title: "Establish data ownership and stewardship responsibilities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.4.2.5": activity({
      title: "Maintain and evolve enterprise data and information architecture",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(codeStep(CODE_STEPS, "it/8-4-2-define-and-maintain-business-information", "maintain-architecture", "test"))],
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Connection, Handoff],
});
