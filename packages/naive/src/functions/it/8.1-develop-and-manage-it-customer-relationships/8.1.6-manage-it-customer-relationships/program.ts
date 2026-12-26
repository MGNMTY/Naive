// it 8.1.6 "Manage IT customer relationships". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_1_6 } from "./element.ts";
import { activity, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { asSpecified } from "../../as-specified.ts";
import { E8_1_1 } from "../../handles.ts";
import { briefings, needsOfGroups, ranked, standingTalk } from "./parts.ts";
import { Artifact } from "../../../../records/types/artifact.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";

export const program = process(e8_1_6, {
  title: "Manage IT customer relationships",
  activities: {
    "8.1.6.1": asSpecified(...standingTalk),
    "8.1.6.2": asSpecified(...needsOfGroups),
    "8.1.6.3": activity({
      title: "Understand IT customer environment",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.1.6.4": asSpecified(...briefings),
    "8.1.6.5": asSpecified(...ranked),
  },
  behind: true,
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Artifact, Connection, Request, Requirement],
});
