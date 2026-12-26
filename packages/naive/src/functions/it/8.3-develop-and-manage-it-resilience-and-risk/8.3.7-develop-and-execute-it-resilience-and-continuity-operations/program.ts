// it 8.3.7 "Develop and execute IT resilience and continuity operations". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_3_7 } from "./element.ts";
import { activity, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { asSpecified } from "../../as-specified.ts";
import { E8_1_1 } from "../../handles.ts";
import { changeControl, providerRehearsals, recoveryPlans, resilienceProjects, restoreTests } from "./parts.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

export const program = process(e8_3_7, {
  title: "Develop and execute IT resilience and continuity operations",
  activities: {
    "8.3.7.1": asSpecified(...resilienceProjects),
    "8.3.7.2": asSpecified(...recoveryPlans),
    "8.3.7.3": asSpecified(...changeControl),
    "8.3.7.4": asSpecified(...providerRehearsals),
    // Its lessons taken can only be named from the training plan it writes first, and its acceptance test looks for one before
    // there is a plan. No input says either who took a lesson and how they did, which only a person can say.
    "8.3.7.5": activity({
      title: "Provide IT resilience training",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.3.7.6": asSpecified(...restoreTests),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Project, Request, Connection],
});
