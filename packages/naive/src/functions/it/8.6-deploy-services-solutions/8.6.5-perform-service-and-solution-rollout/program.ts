// it 8.6.5 "Perform service and solution rollout". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_6_5 } from "./element.ts";
import { activity, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { asSpecified } from "../../as-specified.ts";
import { E8_1_1 } from "../../handles.ts";
import { whoWasTrained } from "./parts.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { TrainingRecord } from "../../../../records/types/training-record.record.ts";

export const program = process(e8_6_5, {
  title: "Perform service and solution rollout",
  behind: true,
  activities: {
    "8.6.5.1": asSpecified(...whoWasTrained),
    "8.6.5.2": activity({
      title: "Prepare and distribute service/solution communications",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.6.5.3": activity({
      title: "Support organizational changes",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.6.5.4": activity({
      title: "Execute rollout plans",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.6.5.5": activity({
      title: "Provide rollout support",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.6.5.6": activity({
      title: "Manage rollout support capabilities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.6.5.7": activity({
      title: "Monitor and record rollout issues",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Handoff, TrainingRecord],
});
