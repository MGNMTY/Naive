// products 2.2.1 "Perform discovery research". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e2_2_1 } from "../../pcf/p2-2-1.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E2_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Product } from "../../../../records/types/product.record.ts";

export const program = process(e2_2_1, {
  title: "Perform discovery research",
  activities: {
    "2.2.1.1": activity({
      title: "Identify new technologies",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.2.1.2": activity({
      title: "Develop new technologies",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.2.1.3": activity({
      title: "Assess feasibility of integrating new leading technologies into product/service concepts",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E2_1_1] },
  writes: [DecisionRecord, Handoff, Product],
});
