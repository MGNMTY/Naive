// it 8.1.3 "Plan and communicate IT services". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_1_3 } from "./element.ts";
import { activity, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { asSpecified } from "../../as-specified.ts";
import { E8_1_1 } from "../../handles.ts";
import { figures } from "./parts.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";

export const program = process(e8_1_3, {
  title: "Plan and communicate IT services",
  activities: {
    "8.1.3.1": activity({
      title: "Manage IT customer expectations",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.1.3.2": activity({
      title: "Define future IT services",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.1.3.3": asSpecified(...figures),
    "8.1.3.4": activity({
      title: "Create IT marketing messages",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.1.3.5": activity({
      title: "Create IT service marketing plan",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  behind: true,
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [Connection, DecisionRecord, Metric],
});
