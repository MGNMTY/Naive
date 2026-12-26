// it 8.7.4 "Develop and manage infrastructure resource planning". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_7_4 } from "./element.ts";
import { activity, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { asSpecified } from "../../as-specified.ts";
import { E8_1_1 } from "../../handles.ts";
import { licenses, limits } from "./parts.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";

export const program = process(e8_7_4, {
  title: "Develop and manage infrastructure resource planning",
  behind: true,
  activities: {
    "8.7.4.1": activity({
      title: "Develop IT service delivery strategy",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.7.4.2": activity({
      title: "Assess IT infrastructure business objectives",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.7.4.3": asSpecified(...limits),
    "8.7.4.4": activity({
      title: "Plan IT infrastructure change",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.7.4.5": asSpecified(...licenses),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Connection, Handoff, Forecast, Metric, Request, Requirement],
});
