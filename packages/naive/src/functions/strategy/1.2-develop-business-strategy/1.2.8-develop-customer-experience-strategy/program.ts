// strategy 1.2.8 "Develop customer experience strategy". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e1_2_8 } from "./element.ts";
import { PreRegistration } from "../../../../records/types/pre-registration.record.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Icp } from "../../../../records/types/icp.record.ts";
import { REGISTERED_FIRST } from "../../registered-first.ts";

export const program = process(e1_2_8, {
  title: "Develop customer experience strategy",
  activities: {
    "1.2.8.1": activity({
      title: "Assess customer experience",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "1.2.8.1.1": task.hole("Identify and review customer touchpoints", "not written yet"),
        "1.2.8.1.2": task.hole("Assess customer experience across touchpoints", "not written yet"),
        "1.2.8.1.3": task.hole("Perform root cause analysis of problematic customer experiences", "not written yet"),
      },
    }),
    "1.2.8.2": activity({
      title: "Design customer experience",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "1.2.8.2.1": task.hole("Define and manage personas", "not written yet"),
        "1.2.8.2.2": task.hole("Create customer journey maps", "not written yet"),
        "1.2.8.2.3": task.hole("Define single view of the customer for the organization", "not written yet"),
        "1.2.8.2.4": task.hole("Define a vision for the customer experience", "not written yet"),
        "1.2.8.2.5": task.hole("Validate with customers", "not written yet"),
        "1.2.8.2.6": task.hole("Align experience with brand values and business strategies", "not written yet"),
        "1.2.8.2.7": task.hole("Develop content strategy", "not written yet"),
      },
    }),
    "1.2.8.3": activity({
      title: "Design customer experience support structure",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "1.2.8.3.1": task.hole("Identify required capabilities", "not written yet"),
        "1.2.8.3.2": task.hole("Identify impact on functional processes", "not written yet"),
      },
    }),
    "1.2.8.4": activity({
      title: "Develop customer experience roadmap to develop and implement defined capabilities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { records: [PreRegistration], because: REGISTERED_FIRST },
  writes: [DecisionRecord, Icp, Handoff],
});
