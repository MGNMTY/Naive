// it 8.2.3 "Define and maintain enterprise architecture". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_2_3 } from "./element.ts";
import { activity, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { asSpecified } from "../../as-specified.ts";
import { E8_1_1 } from "../../handles.ts";
import { adviceOnProjects, reviews } from "./parts.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

export const program = process(e8_2_3, {
  title: "Define and maintain enterprise architecture",
  activities: {
    "8.2.3.1": activity({
      title: "Create and publish enterprise architecture principles",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.2.3.2": asSpecified(...reviews),
    "8.2.3.3": activity({
      title: "Research technologies to innovate IT services and solutions",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.2.3.4": asSpecified(...adviceOnProjects),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, DecisionRights, Request, Connection],
});
