// supply-chain 4.1.8 "Develop quality standards and procedures". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e4_1_8 } from "../pcf/p4-1-8.ts";
import { activity, process, task, unchecked, unwritten } from "../../../engine/program/program.ts";

export const program = process(e4_1_8, {
  title: "Develop quality standards and procedures",
  activities: {
    "4.1.8.1": activity({
      title: "Establish quality targets",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.1.8.2": activity({
      title: "Develop standard testing procedures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.1.8.3": activity({
      title: "Communicate quality specifications",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: ["supply-chain/4.1.1"] },
  writes: ["decisions/*", "supply-chain/suppliers/[id]"],
});
