// service-delivery 5.2.3 "Enable service delivery resources". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e5_2_3 } from "../../pcf/p5-2-3.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E5_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { ServiceOffer } from "../../../../records/types/service-offer.record.ts";

export const program = process(e5_2_3, {
  title: "Enable service delivery resources",
  activities: {
    "5.2.3.1": activity({
      title: "Develop service delivery training plan",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.2.3.2": activity({
      title: "Develop training materials",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.2.3.3": activity({
      title: "Manage training schedule",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.2.3.4": activity({
      title: "Deliver operations training",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.2.3.5": activity({
      title: "Deliver technical training",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.2.3.6": activity({
      title: "Perform skill and capability testing",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.2.3.7": activity({
      title: "Evaluate training effectiveness",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E5_1_1] },
  writes: [DecisionRecord, Handoff, ServiceOffer],
});
