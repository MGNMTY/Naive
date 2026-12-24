// it 8.7.8 "Operate IT user support". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_7_8 } from "../../pcf/p8-7-8.ts";
import { CODE_STEPS } from "../../../../engine/element-code/it.ts";
import { codeStep } from "../../../../engine/program/code.ts";
import { activity, asWhen, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E8_1_1 } from "../../pcf/handles.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e8_7_8, {
  title: "Operate IT user support",
  activities: {
    "8.7.8.1": activity({
      title: "Triage IT issues/requests",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.7.8.2": activity({
      title: "Provide IT resolution capabilities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.7.8.3": activity({
      title: "Manage IT user requests",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.7.8.4": activity({
      title: "Escalate IT requests",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.7.8.5": activity({
      title: "Resolve IT issues/requests",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.7.8.6": activity({
      title: "Execute IT continuity and recovery action",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(codeStep(CODE_STEPS, "it/8-7-8-operate-it-user-support", "continuity-action", "test"))],
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Connection, Handoff],
});
