// it 8.3.2 "Develop IT resilience strategy". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_3_2 } from "./element.ts";
import { activity, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { asSpecified } from "../../as-specified.ts";
import { E8_1_1 } from "../../handles.ts";
import { stayingUp, treatment } from "./parts.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

export const program = process(e8_3_2, {
  title: "Develop IT resilience strategy",
  behind: true,
  activities: {
    "8.3.2.1": asSpecified(...stayingUp),
    "8.3.2.2": activity({
      title: "Determine critical IT risks",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.3.2.3": activity({
      title: "Prioritize IT risks",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.3.2.4": asSpecified(...treatment),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Connection, Project, Request],
});
