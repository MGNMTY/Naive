// it 8.1.5 "Develop and manage IT service levels". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_1_5 } from "./element.ts";
import { activity, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { asSpecified } from "../../as-specified.ts";
import { E8_1_1 } from "../../handles.ts";
import { demand, figuresNeeded, linesInTurn, promises, settledPromises } from "./parts.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { ServiceLevel } from "../../../../records/types/service-level.record.ts";

export const program = process(e8_1_5, {
  title: "Develop and manage IT service levels",
  activities: {
    "8.1.5.1": asSpecified(...figuresNeeded),
    "8.1.5.2": linesInTurn(asSpecified(...demand)),
    "8.1.5.3": activity({
      title: "Maintain IT services catalog",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.1.5.4": asSpecified(...promises),
    "8.1.5.5": activity({
      title: "Maintain IT customer contracts",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.1.5.6": asSpecified(...settledPromises),
    "8.1.5.7": activity({
      title: "Develop and maintain improvement processes",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  behind: true,
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Connection, Forecast, Requirement, ServiceLevel],
});
