// products 2.1.3 "Manage patents, copyrights, and regulatory requirements". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e2_1_3 } from "../../pcf/p2-1-3.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E2_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e2_1_3, {
  title: "Manage patents, copyrights, and regulatory requirements",
  activities: {
    "2.1.3.1": activity({
      title: "Conduct mandatory and elective reviews",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.1.3.2": activity({
      title: "Review infringement of patents and copyrights",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.1.3.3": activity({
      title: "Determine patent and copyright needs",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.1.3.4": activity({
      title: "Define product technical documentation management requirements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.1.3.5": activity({
      title: "Manage regulatory requirements",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "2.1.3.5.1": task.hole("Train employees on appropriate regulatory requirements", "not written yet"),
        "2.1.3.5.2": task.hole("Maintain records for regulatory agencies", "not written yet"),
        "2.1.3.5.3": task.hole("Manage regulatory submission life cycle", "not written yet"),
      },
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E2_1_1] },
  writes: [DecisionRecord, Handoff],
});
