// service-delivery 5.1.2 "Develop service delivery strategies". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e5_1_2 } from "../../pcf/p5-1-2.ts";
import { CODE_STEPS } from "../../../../engine/element-code/service-delivery.ts";
import { codeStep } from "../../../../engine/program/code.ts";
import { activity, asWhen, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E5_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { ServiceOffer } from "../../../../records/types/service-offer.record.ts";

export const program = process(e5_1_2, {
  title: "Develop service delivery strategies",
  activities: {
    "5.1.2.1": activity({
      title: "Define service delivery goals",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.1.2.2": activity({
      title: "Define labor policies",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.1.2.3": activity({
      title: "Evaluate resource availability",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.1.2.4": activity({
      title: "Define service delivery network and supply constraints",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.1.2.5": activity({
      title: "Define service delivery process",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.1.2.6": activity({
      title: "Review and validate service delivery procedures",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(codeStep(CODE_STEPS, "service-delivery/5-1-2-develop-service-delivery-strategies", "review-procedures", "test"))],
      tasks: {},
    }),
    "5.1.2.7": activity({
      title: "Define service delivery workplace layout and infrastructure",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E5_1_1] },
  writes: [DecisionRecord, Handoff, ServiceOffer],
});
