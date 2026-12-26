// it 8.3.6 "Conduct and analyze IT compliance assessments". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_3_6 } from "./element.ts";
import { activity, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { asSpecified } from "../../as-specified.ts";
import { E8_1_1 } from "../../handles.ts";
import { breachesPassedUp, controlRounds, repairProjects } from "./parts.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

export const program = process(e8_3_6, {
  title: "Conduct and analyze IT compliance assessments",
  behind: true,
  activities: {
    "8.3.6.1": asSpecified(...repairProjects),
    "8.3.6.2": asSpecified(...controlRounds),
    "8.3.6.3": activity({
      title: "Perform IT compliance reporting",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.3.6.4": asSpecified(...breachesPassedUp),
    "8.3.6.5": activity({
      title: "Support external audits and reports",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Project, Request, Connection],
});
