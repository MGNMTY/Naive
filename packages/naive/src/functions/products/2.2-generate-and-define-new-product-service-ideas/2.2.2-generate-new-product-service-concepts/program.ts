// products 2.2.2 "Generate new product/service concepts". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e2_2_2 } from "../../pcf/p2-2-2.ts";
import { CODE_STEPS } from "../../../../engine/element-code/products.ts";
import { codeStep } from "../../../../engine/program/code.ts";
import { activity, asWhen, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E2_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Product } from "../../../../records/types/product.record.ts";

export const program = process(e2_2_2, {
  title: "Generate new product/service concepts",
  activities: {
    "2.2.2.1": activity({
      title: "Gather new product/service ideas and requirements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.2.2.2": activity({
      title: "Analyze new product/service ideas and requirements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.2.2.3": activity({
      title: "Evaluate new product/service inputs and requirements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.2.2.4": activity({
      title: "Formulate new product/service concepts",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.2.2.5": activity({
      title: "Identify potential improvements to existing products and services",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(codeStep(CODE_STEPS, "products/2-2-2-generate-new-product-service-concepts", "improvements-to-existing", "test"))],
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E2_1_1] },
  writes: [DecisionRecord, Handoff, Product],
});
