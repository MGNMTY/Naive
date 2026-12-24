// it 8.6.3 "Manage change deployment control". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_6_3 } from "../../pcf/p8-6-3.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E8_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e8_6_3, {
  title: "Manage change deployment control",
  activities: {
    "8.6.3.1": activity({
      title: "Asses IT change/release impact",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.6.3.2": activity({
      title: "Confirm change/release compliance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.6.3.3": activity({
      title: "Assess IT change/release risk",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.6.3.4": activity({
      title: "Consolidate IT change",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.6.3.5": activity({
      title: "Create and communicate deployment schedule",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.6.3.6": activity({
      title: "Approve change/release deployment",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.6.3.7": activity({
      title: "Document IT change/release outcome",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Handoff],
});
