// strategy 1.2.7 "Formulate business unit strategies". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e1_2_7 } from "./element.ts";
import { analyzeBusinessUnitStrategiesRule } from "./1.2.7.1-analyze-business-unit-strategies/more-than-one-line.ts";
import { activity, asWhen, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E1_1_1 } from "../../handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e1_2_7, {
  title: "Formulate business unit strategies",
  activities: {
    "1.2.7.1": activity({
      title: "Analyze business unit strategies",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(analyzeBusinessUnitStrategiesRule)],
      tasks: {},
    }),
    "1.2.7.2": activity({
      title: "Identify core competency for each business unit",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "1.2.7.3": activity({
      title: "Refine business unit strategies in support of organizational strategy",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E1_1_1] },
  writes: [DecisionRecord],
});
