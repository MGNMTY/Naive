// it 8.7.5 "Define service support planning". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_7_5 } from "../../pcf/p8-7-5.ts";
import { CODE_STEPS } from "../../../../engine/element-code/it.ts";
import { codeStep } from "../../../../engine/program/code.ts";
import { activity, asWhen, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E8_1_1 } from "../../pcf/handles.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e8_7_5, {
  title: "Define service support planning",
  activities: {
    "8.7.5.1": activity({
      title: "Understand IT support demand patterns",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.7.5.2": activity({
      title: "Determine required support resource levels, responsibilities, and capabilities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.7.5.3": activity({
      title: "Maintain service support knowledge repository",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.7.5.4": activity({
      title: "Maintain service support learning",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(codeStep(CODE_STEPS, "it/8-7-5-define-service-support-planning", "support-learning", "test"))],
      tasks: {},
    }),
    "8.7.5.5": activity({
      title: "Communicate service support needs",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.7.5.6": activity({
      title: "Define IT escalation mechanisms",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.7.5.7": activity({
      title: "Manage IT service support resources",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.7.5.8": activity({
      title: "Coordinate with external support providers",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(codeStep(CODE_STEPS, "it/8-7-5-define-service-support-planning", "external-providers", "test"))],
      tasks: {},
    }),
    "8.7.5.9": activity({
      title: "Triage IT service delivery incidents",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.7.5.10": activity({
      title: "Monitor IT service support performance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Connection, Handoff],
});
