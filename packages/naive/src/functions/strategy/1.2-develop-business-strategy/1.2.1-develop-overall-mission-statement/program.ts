// strategy 1.2.1 "Develop overall mission statement". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e1_2_1 } from "./element.ts";
import { PreRegistration } from "../../../../records/types/pre-registration.record.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { REGISTERED_FIRST } from "../../registered-first.ts";

export const program = process(e1_2_1, {
  title: "Develop overall mission statement",
  activities: {
    "1.2.1.1": activity({
      title: "Define current business",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "1.2.1.2": activity({
      title: "Formulate mission",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "1.2.1.3": activity({
      title: "Communicate mission",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { records: [PreRegistration], because: REGISTERED_FIRST },
  writes: [DecisionRecord, Handoff],
});
