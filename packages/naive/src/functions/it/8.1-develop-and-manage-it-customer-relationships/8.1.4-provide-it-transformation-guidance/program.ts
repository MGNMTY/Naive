// it 8.1.4 "Provide IT transformation guidance". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_1_4 } from "./element.ts";
import { activity, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { asSpecified } from "../../as-specified.ts";
import { E8_1_1 } from "../../handles.ts";
import { businessCases, designs, ideas, moves, roadmaps } from "./parts.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { StrategicInitiative } from "../../../../records/types/strategic-initiative.record.ts";

export const program = process(e8_1_4, {
  title: "Provide IT transformation guidance",
  activities: {
    "8.1.4.1": asSpecified(...moves),
    "8.1.4.2": activity({
      title: "Collect IT customer requirements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.1.4.3": activity({
      title: "Analyze IT customer requirements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.1.4.4": asSpecified(...ideas),
    "8.1.4.5": asSpecified(...designs),
    "8.1.4.6": activity({
      title: "Prioritize IT outcomes",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.1.4.7": asSpecified(...businessCases),
    "8.1.4.8": activity({
      title: "Support business case",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.1.4.9": asSpecified(...roadmaps),
  },
  behind: true,
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Project, StrategicInitiative],
});
