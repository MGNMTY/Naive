// customer-service 6.3.2 "Process warranty claims". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e6_3_2 } from "../pcf/p6-3-2.ts";
import { CODE_STEPS } from "../../../engine/element-code/customer-service.ts";
import { codeStep } from "../../../engine/element-code/index.ts";
import { activity, asWhen, process, task, unchecked, unwritten } from "../../../engine/program/program.ts";
import { E6_1_1 } from "../pcf/handles.ts";
import { DecisionRecord } from "../../../records/types/decision-record.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";

export const program = process(e6_3_2, {
  title: "Process warranty claims",
  activities: {
    "6.3.2.1": activity({
      title: "Receive warranty claim",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "6.3.2.2": activity({
      title: "Validate warranty claim",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "6.3.2.3": activity({
      title: "Investigate warranty issues",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "6.3.2.3.1": task.hole("Define issue", "not written yet"),
        "6.3.2.3.2": task.hole("Schedule field service", "not written yet"),
        "6.3.2.3.3": task.hole("Request and receive defective part", "not written yet"),
        "6.3.2.3.4": task.hole("Investigate issue/perform root cause analysis", "not written yet"),
        "6.3.2.3.5": task.hole("Receive investigation result/recommendation for corrective action", "not written yet"),
      },
    }),
    "6.3.2.4": activity({
      title: "Determine responsible party",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "6.3.2.5": activity({
      title: "Manage pre-authorizations",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "6.3.2.6": activity({
      title: "Approve or reject warranty claim",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "6.3.2.7": activity({
      title: "Notify originator of approve/reject decision",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "6.3.2.8": activity({
      title: "Authorize payment",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "6.3.2.9": activity({
      title: "Close claim",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "6.3.2.10": activity({
      title: "Reconcile warranty transaction disposition",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(codeStep(CODE_STEPS, "customer-service/6-3-2-process-warranty-claims", "reconcile-disposition", "test"))],
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E6_1_1] },
  writes: [DecisionRecord, SupportCase],
});
