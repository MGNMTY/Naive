// it 8.3.3 "Control IT risk, compliance, and security". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_3_3 } from "./element.ts";
import { activity, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { asSpecified } from "../../as-specified.ts";
import { E8_1_1 } from "../../handles.ts";
import { attacks, dangers, news, repairs, reports, training, verdicts } from "./parts.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { SavedView } from "../../../../records/types/saved-view.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";

export const program = process(e8_3_3, {
  title: "Control IT risk, compliance, and security",
  behind: true,
  activities: {
    "8.3.3.1": activity({
      title: "Evaluate enterprise regulatory and compliance obligations",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.3.3.2": asSpecified(...attacks),
    "8.3.3.3": activity({
      title: "Create and maintain IT compliance requirements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.3.3.4": activity({
      title: "Create and maintain IT security policies, standards, and procedures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.3.3.5": asSpecified(...training),
    "8.3.3.6": asSpecified(...reports),
    "8.3.3.7": asSpecified(...news),
    "8.3.3.8": asSpecified(...dangers),
    "8.3.3.9": asSpecified(...verdicts),
    "8.3.3.10": asSpecified(...repairs),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Connection, Request, SavedView, TrainingPlan],
});
