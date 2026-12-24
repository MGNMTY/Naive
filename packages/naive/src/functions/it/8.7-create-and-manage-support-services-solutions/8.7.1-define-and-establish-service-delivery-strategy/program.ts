// it 8.7.1 "Define and establish service delivery strategy". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_7_1 } from "../../pcf/p8-7-1.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E8_1_1 } from "../../pcf/handles.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e8_7_1, {
  title: "Define and establish service delivery strategy",
  activities: {
    "8.7.1.1": activity({
      title: "Assess business objectives and IT service delivery",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.7.1.2": activity({
      title: "Define IT service delivery portfolio",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.7.1.3": activity({
      title: "Create and maintain IT service delivery model",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.7.1.4": activity({
      title: "Determine IT service delivery locations and activities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.7.1.5": activity({
      title: "Define IT service delivery sourcing strategy",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Connection, Handoff],
});
