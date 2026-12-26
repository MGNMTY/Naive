// it 8.5.1 "Develop service/solution and integration strategy". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_5_1 } from "./element.ts";
import { activity, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { asSpecified } from "../../as-specified.ts";
import { E8_1_1 } from "../../handles.ts";
import { buildOrBuy, leaveToDepart, testsForReadyMadeParts } from "./parts.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

export const program = process(e8_5_1, {
  title: "Develop service/solution and integration strategy",
  activities: {
    "8.5.1.1": asSpecified(...buildOrBuy),
    "8.5.1.2": activity({
      title: "Define IT service/solution development processes/standards",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.5.1.3": activity({
      title: "Identify, deploy, and support development methodologies and tools",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.5.1.4": asSpecified(...testsForReadyMadeParts),
    "8.5.1.5": activity({
      title: "Understand and select reusable service components",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.5.1.6": activity({
      title: "Maintain service component portfolio",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.5.1.7": asSpecified(...leaveToDepart),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Connection, Handoff, DecisionRights, Request],
});
