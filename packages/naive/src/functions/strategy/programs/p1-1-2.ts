// strategy 1.1.2 "Survey market and determine customer needs and wants". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e1_1_2 } from "../pcf/p1-1-2.ts";
import { activity, process, task, unchecked, unwritten } from "../../../engine/program/program.ts";

export const program = process(e1_1_2, {
  title: "Survey market and determine customer needs and wants",
  activities: {
    "1.1.2.1": activity({
      title: "Conduct qualitative/quantitative research and assessments",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "1.1.2.2": activity({
      title: "Capture customer needs and wants",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "1.1.2.3": activity({
      title: "Assess customer needs and wants",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: ["strategy/1.1.1"], records: ["strategy/pre-registration"] },
  writes: ["decisions/*", "strategy/pre-registration/[id]", "strategy/problem", "operations/handoff/[id]", "purpose/competitor/[id]", "validation/feedback/[id]", "validation/interviews/[id]", "validation/pricing", "validation/solution"],
});
