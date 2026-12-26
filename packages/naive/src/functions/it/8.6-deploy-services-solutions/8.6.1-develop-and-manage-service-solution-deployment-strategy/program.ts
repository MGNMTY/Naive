// it 8.6.1 "Develop and manage service/solution deployment strategy". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_6_1 } from "./element.ts";
import { activity, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { asSpecified } from "../../as-specified.ts";
import { E8_1_1 } from "../../handles.ts";
import { roadIntoUse, standardsForChanges } from "./parts.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

export const program = process(e8_6_1, {
  title: "Develop and manage service/solution deployment strategy",
  behind: true,
  activities: {
    "8.6.1.1": activity({
      title: "Assess IT deployment business impact",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.6.1.2": activity({
      title: "Establish IT deployment policies",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.6.1.3": asSpecified(...roadIntoUse),
    "8.6.1.4": asSpecified(...standardsForChanges),
    "8.6.1.5": activity({
      title: "Assign deployment approval responsibilities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.6.1.6": activity({
      title: "Analyze deployments outcomes",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Handoff, Request],
});
