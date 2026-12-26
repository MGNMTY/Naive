// it 8.4.1 "Define business information and analytics strategy". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_4_1 } from "./element.ts";
import { activity, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { asSpecified } from "../../as-specified.ts";
import { E8_1_1 } from "../../handles.ts";
import { dataRequestAnswers, dataRights } from "./parts.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { ServiceRequest } from "../../../../records/types/service-request.record.ts";

export const program = process(e8_4_1, {
  title: "Define business information and analytics strategy",
  activities: {
    "8.4.1.1": activity({
      title: "Establish data, information, and analytic objectives",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.4.1.2": asSpecified(...dataRights),
    "8.4.1.3": asSpecified(...dataRequestAnswers),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Connection, Handoff, DecisionRights, ServiceRequest],
});
