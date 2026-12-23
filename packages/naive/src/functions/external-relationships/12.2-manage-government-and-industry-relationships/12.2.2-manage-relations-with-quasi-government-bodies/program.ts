// external-relationships 12.2.2 "Manage relations with quasi-government bodies". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e12_2_2 } from "../../pcf/p12-2-2.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E12_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e12_2_2, {
  title: "Manage relations with quasi-government bodies",
  activities: {
    "12.2.2.1": activity({
      title: "Establish relationships with agencies",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "12.2.2.2": activity({
      title: "Respond to audit inquiries",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "12.2.2.3": activity({
      title: "Maintain documentation of contacts",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "12.2.2.4": activity({
      title: "Plan and manage meetings",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E12_1_1] },
  writes: [DecisionRecord, Handoff],
});
