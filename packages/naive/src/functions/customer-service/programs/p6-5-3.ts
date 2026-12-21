// customer-service 6.5.3 "Measure customer satisfaction with products and services". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e6_5_3 } from "../pcf/p6-5-3.ts";
import { CODE_STEPS } from "../../../engine/element-code/customer-service.ts";
import { codeStep } from "../../../engine/element-code/index.ts";
import { activity, asWhen, process, task, unchecked, unwritten } from "../../../engine/program/program.ts";
import { E6_1_1 } from "../pcf/handles.ts";
import { DecisionRecord } from "../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../records/types/handoff.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";

export const program = process(e6_5_3, {
  title: "Measure customer satisfaction with products and services",
  activities: {
    "6.5.3.1": activity({
      title: "Gather and solicit post-sale customer feedback on products and services",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "6.5.3.2": activity({
      title: "Solicit post-sale customer feedback on ad effectiveness",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "6.5.3.3": activity({
      title: "Solicit customer feedback on cross-channel experience",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(codeStep(CODE_STEPS, "customer-service/6-5-3-measure-customer-satisfaction-with-products-and", "ask-cross-channel", "test"))],
      tasks: {},
    }),
    "6.5.3.4": activity({
      title: "Analyze product and service satisfaction data and identify improvement opportunities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "6.5.3.5": activity({
      title: "Provide feedback and insights to appropriate teams (product design/development, marketing, manufacturing)",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E6_1_1] },
  writes: [DecisionRecord, Handoff, SupportCase],
});
