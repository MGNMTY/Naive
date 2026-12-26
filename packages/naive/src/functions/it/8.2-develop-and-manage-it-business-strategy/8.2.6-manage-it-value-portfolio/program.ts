// it 8.2.6 "Manage IT value portfolio". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_2_6 } from "./element.ts";
import { activity, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { asSpecified } from "../../as-specified.ts";
import { E8_1_1 } from "../../handles.ts";
import { statement } from "./parts.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Artifact } from "../../../../records/types/artifact.record.ts";

export const program = process(e8_2_6, {
  title: "Manage IT value portfolio",
  activities: {
    "8.2.6.1": activity({
      title: "Assess performance against IT service and project value criteria",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.2.6.2": activity({
      title: "Quantify value of IT service and project portfolio investments",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.2.6.3": asSpecified(...statement),
    "8.2.6.4": activity({
      title: "Determine and implement IT portfolio adjustments",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Connection, Artifact],
});
