// products 2.3.1 "Design and prototype products and services". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e2_3_1 } from "../../pcf/p2-3-1.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E2_1_1 } from "../../pcf/handles.ts";
import { Bug } from "../../../../records/types/bug.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e2_3_1, {
  title: "Design and prototype products and services",
  activities: {
    "2.3.1.1": activity({
      title: "Assign resources to product/service project",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "2.3.1.1.1": task.hole("Identify requirements for product/service design/development partners", "not written yet"),
      },
    }),
    "2.3.1.2": activity({
      title: "Prepare high-level business case and technical assessment",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.3.1.3": activity({
      title: "Develop product/service design specifications",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.3.1.4": activity({
      title: "Develop user experience design specifications",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.3.1.5": activity({
      title: "Provide warranty-related recommendations",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.3.1.6": activity({
      title: "Document design specifications",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.3.1.7": activity({
      title: "Conduct mandatory and elective external reviews",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.3.1.8": activity({
      title: "Design products/services",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "2.3.1.8.1": task.hole("Design for manufacturing", "not written yet"),
        "2.3.1.8.2": task.hole("Design for product servicing", "not written yet"),
        "2.3.1.8.3": task.hole("Design for re-manufacturing", "not written yet"),
        "2.3.1.8.4": task.hole("Review product troubleshooting methodology", "not written yet"),
        "2.3.1.8.5": task.hole("Design and manage product data, design, and bill of materials", "not written yet"),
        "2.3.1.8.6": task.hole("Design for product upgrades", "not written yet"),
      },
    }),
    "2.3.1.9": activity({
      title: "Build prototypes/proof of concepts",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.3.1.10": activity({
      title: "Develop and test prototype production and/or service delivery process",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.3.1.11": activity({
      title: "Eliminate quality and reliability problems",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.3.1.12": activity({
      title: "Conduct in-house product/service testing and evaluate feasibility",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.3.1.13": activity({
      title: "Identify design/development performance indicators",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.3.1.14": activity({
      title: "Collaborate on design with suppliers and external partners",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E2_1_1] },
  writes: [DecisionRecord, Handoff, Bug],
});
