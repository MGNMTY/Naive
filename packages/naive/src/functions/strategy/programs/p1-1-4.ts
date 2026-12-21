// strategy 1.1.4 "Establish strategic vision". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e1_1_4 } from "../pcf/p1-1-4.ts";
import { activity, process, task, unchecked, unwritten } from "../../../engine/program/program.ts";
import { E1_1_1 } from "../pcf/handles.ts";
import { DecisionRecord } from "../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../records/types/handoff.record.ts";
import { PreRegistration } from "../../../records/types/pre-registration.record.ts";

export const program = process(e1_1_4, {
  title: "Establish strategic vision",
  activities: {
    "1.1.4.1": activity({
      title: "Define the strategic vision",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "1.1.4.2": activity({
      title: "Align stakeholders around strategic vision",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "1.1.4.3": activity({
      title: "Communicate strategic vision to stakeholders",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E1_1_1], records: [PreRegistration] },
  writes: [DecisionRecord, Handoff],
});
