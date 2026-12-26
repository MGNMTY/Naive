// it 8.3.4 "Plan and manage IT continuity". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_3_4 } from "./element.ts";
import { activity, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { asSpecified } from "../../as-specified.ts";
import { E8_1_1 } from "../../handles.ts";
import { losses } from "./parts.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Service } from "../../../../records/types/service.record.ts";

export const program = process(e8_3_4, {
  title: "Plan and manage IT continuity",
  behind: true,
  activities: {
    "8.3.4.1": asSpecified(...losses),
    "8.3.4.2": activity({
      title: "Identify IT continuity gaps",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.3.4.3": activity({
      title: "Manage IT business continuity",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Connection, Service],
});
