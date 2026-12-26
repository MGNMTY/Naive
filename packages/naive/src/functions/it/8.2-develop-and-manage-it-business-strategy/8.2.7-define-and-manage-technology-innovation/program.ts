// it 8.2.7 "Define and manage technology innovation". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_2_7 } from "./element.ts";
import { activity, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { asSpecified } from "../../as-specified.ts";
import { E8_1_1 } from "../../handles.ts";
import { investments, rulesForTrials, takeItUp } from "./parts.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

export const program = process(e8_2_7, {
  title: "Define and manage technology innovation",
  activities: {
    "8.2.7.1": asSpecified(...rulesForTrials),
    "8.2.7.2": activity({
      title: "Analyze emerging technology concepts",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.2.7.3": activity({
      title: "Identify technology concepts and capabilities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.2.7.4": activity({
      title: "Execute IT research projects",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.2.7.5": activity({
      title: "Evaluate IT research project outcomes",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.2.7.6": asSpecified(...takeItUp),
    "8.2.7.7": asSpecified(...investments),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Project, Request],
});
