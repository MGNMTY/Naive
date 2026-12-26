// it 8.1.2 "Identify IT customer transformation needs". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_1_2 } from "./element.ts";
import { developItVisioningRule } from "./8.1.2.3-develop-it-visioning/past-validation-or-four-paid-systems.ts";
import { activity, asWhen, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { asSpecified } from "../../as-specified.ts";
import { E8_1_1 } from "../../handles.ts";
import { aimsForSystems, needsOfTheBusiness } from "./parts.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";

export const program = process(e8_1_2, {
  title: "Identify IT customer transformation needs",
  activities: {
    "8.1.2.1": asSpecified(...needsOfTheBusiness),
    "8.1.2.2": activity({
      title: "Understand IT landscape",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.1.2.3": { ...asSpecified(...aimsForSystems), when: [asWhen(developItVisioningRule)] },
    "8.1.2.4": activity({
      title: "Outline IT service expectations",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  behind: true,
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Connection, Goal, Requirement],
});
