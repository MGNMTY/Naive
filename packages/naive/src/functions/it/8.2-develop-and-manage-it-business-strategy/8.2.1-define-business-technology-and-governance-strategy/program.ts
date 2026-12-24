// it 8.2.1 "Define business technology and governance strategy". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_2_1 } from "./element.ts";
import { defineAndCommunicateDigitalTransformationStrategyRule } from "./8.2.1.3-define-and-communicate-digital-transformation-strategy/past-validation-or-four-systems.ts";
import { activity, asWhen, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E8_1_1 } from "../../handles.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e8_2_1, {
  title: "Define business technology and governance strategy",
  activities: {
    "8.2.1.1": activity({
      title: "Build and maintain IT strategic intelligence",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.2.1.2": activity({
      title: "Monitor and map current and emerging technologies",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.2.1.3": activity({
      title: "Define and communicate digital transformation strategy",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(defineAndCommunicateDigitalTransformationStrategyRule)],
      tasks: {},
    }),
    "8.2.1.4": activity({
      title: "Develop IT strategic alignment",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.2.1.5": activity({
      title: "Articulate IT alignment principles",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.2.1.6": activity({
      title: "Maintain IT strategic alignment",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Connection],
});
