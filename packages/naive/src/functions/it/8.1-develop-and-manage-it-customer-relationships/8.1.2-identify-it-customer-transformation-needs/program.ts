// it 8.1.2 "Identify IT customer transformation needs". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_1_2 } from "../../pcf/p8-1-2.ts";
import { CODE_STEPS } from "../../../../engine/element-code/it.ts";
import { codeStep } from "../../../../engine/program/code.ts";
import { activity, asWhen, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E8_1_1 } from "../../pcf/handles.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e8_1_2, {
  title: "Identify IT customer transformation needs",
  activities: {
    "8.1.2.1": activity({
      title: "Understand business requirements for IT capabilities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.1.2.2": activity({
      title: "Understand IT landscape",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.1.2.3": activity({
      title: "Develop IT visioning",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(codeStep(CODE_STEPS, "it/8-1-2-identify-it-customer-transformation-needs", "develop-it-visioning", "test"))],
      tasks: {},
    }),
    "8.1.2.4": activity({
      title: "Outline IT service expectations",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Connection],
});
