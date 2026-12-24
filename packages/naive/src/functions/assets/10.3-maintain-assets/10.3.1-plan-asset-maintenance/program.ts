// assets 10.3.1 "Plan asset maintenance". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e10_3_1 } from "../../pcf/p10-3-1.ts";
import { CODE_STEPS } from "../../../../engine/element-code/assets.ts";
import { codeStep } from "../../../../engine/program/code.ts";
import { activity, asWhen, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E10_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";

export const program = process(e10_3_1, {
  title: "Plan asset maintenance",
  activities: {
    "10.3.1.1": activity({
      title: "Develop maintenance strategies",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.3.1.2": activity({
      title: "Analyze assets and predict maintenance requirements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.3.1.3": activity({
      title: "Specify maintenance policies",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(codeStep(CODE_STEPS, "assets/10-3-1-plan-asset-maintenance", "specify-maintenance-policies", "test"))],
      tasks: {},
    }),
    "10.3.1.4": activity({
      title: "Integrate preventive maintenance into operations schedule",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.3.1.5": activity({
      title: "Identify work management tasks & priorities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.3.1.6": activity({
      title: "Conduct resource planning",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.3.1.7": activity({
      title: "Create work plans",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E10_1_1] },
  writes: [FixedAsset, DecisionRecord],
});
