// strategy 1.1.3 "Assess the internal environment". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e1_1_3 } from "../pcf/p1-1-3.ts";
import { activity, process, task, unchecked, unwritten } from "../../../engine/program/program.ts";
import { E1_1_1 } from "../pcf/handles.ts";
import { Constraints } from "../../../records/types/constraints.record.ts";
import { DecisionRecord } from "../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../records/types/handoff.record.ts";
import { PreRegistration } from "../../../records/types/pre-registration.record.ts";

export const program = process(e1_1_3, {
  title: "Assess the internal environment",
  activities: {
    "1.1.3.1": activity({
      title: "Analyze organizational characteristics",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "1.1.3.2": activity({
      title: "Analyze internal operations",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "1.1.3.3": activity({
      title: "Create baselines for current processes",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "1.1.3.4": activity({
      title: "Analyze systems and technology",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "1.1.3.5": activity({
      title: "Analyze financial health",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "1.1.3.6": activity({
      title: "Identify core competencies",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E1_1_1], records: [PreRegistration] },
  writes: [DecisionRecord, Constraints, Handoff],
});
