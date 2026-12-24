// products 2.2.3 "Define product/service development requirements". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e2_2_3 } from "../../pcf/p2-2-3.ts";
import { CODE_STEPS } from "../../../../engine/element-code/products.ts";
import { codeStep } from "../../../../engine/program/code.ts";
import { activity, asWhen, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E2_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Product } from "../../../../records/types/product.record.ts";

export const program = process(e2_2_3, {
  title: "Define product/service development requirements",
  activities: {
    "2.2.3.1": activity({
      title: "Define product/service requirements",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "2.2.3.1.1": task.hole("Define basic functional requirements", "not written yet"),
        "2.2.3.1.2": task.hole("Derive interoperability requirements for products and services", "not written yet"),
        "2.2.3.1.3": task.hole("Derive safety requirements for products and services", "not written yet"),
        "2.2.3.1.4": task.hole("Derive security requirements for products and services", "not written yet"),
        "2.2.3.1.5": task.hole("Derive regulatory compliance requirements", "not written yet"),
        "2.2.3.1.6": task.hole("Derive requirements from industry standards", "not written yet"),
        "2.2.3.1.7": task.hole("Develop user experience requirements", "not written yet"),
        "2.2.3.1.8": task.hole("Derive ‘services-as-a-product’ offering", "not written yet"),
      },
    }),
    "2.2.3.2": activity({
      title: "Define post launch support model",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.2.3.3": activity({
      title: "Identify product/service bundling opportunities",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(codeStep(CODE_STEPS, "products/2-2-3-define-product-service-development-requirements", "bundling-opportunities", "test"))],
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E2_1_1] },
  writes: [DecisionRecord, Handoff, Product],
});
