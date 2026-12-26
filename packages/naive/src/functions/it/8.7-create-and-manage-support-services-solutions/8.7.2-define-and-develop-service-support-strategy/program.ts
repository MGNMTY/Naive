// it 8.7.2 "Define and develop service support strategy". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_7_2 } from "./element.ts";
import { activity, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { asSpecified } from "../../as-specified.ts";
import { E8_1_1 } from "../../handles.ts";
import { holdersAndHours, kindsOfHelp, rulesOfHelp, toolForHelp, whoGivesHelp } from "./parts.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Service } from "../../../../records/types/service.record.ts";

export const program = process(e8_7_2, {
  title: "Define and develop service support strategy",
  behind: true,
  activities: {
    "8.7.2.1": activity({
      title: "Assess business objectives and IT service support delivery",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.7.2.2": asSpecified(...kindsOfHelp),
    "8.7.2.3": asSpecified(...holdersAndHours),
    "8.7.2.4": asSpecified(...whoGivesHelp),
    "8.7.2.5": asSpecified(...rulesOfHelp),
    "8.7.2.6": asSpecified(...toolForHelp),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Connection, Handoff, Request, Service],
});
