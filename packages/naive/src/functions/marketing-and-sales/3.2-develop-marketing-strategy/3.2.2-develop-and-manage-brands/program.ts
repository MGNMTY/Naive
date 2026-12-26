// marketing-and-sales 3.2.2 "Develop and manage brands". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { changeAsked, changeTasks, heardOf } from "./3.2.2.4-assess-brand-performance-management/brand-change.ts";
import { e3_2_2 } from "./element.ts";
import { activity, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E3_1_1 } from "../../handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { MarketingBrand } from "../../../../records/types/marketing-brand.record.ts";

export const program = process(e3_2_2, {
  title: "Develop and manage brands",
  activities: {
    "3.2.2.1": activity({
      title: "Conduct brand level social sentiment analysis",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.2.2.2": activity({
      title: "Develop marketing strategy for new and existing brands",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.2.2.3": activity({
      title: "Define brand equity position",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.2.2.4": activity({
      title: "Assess brand performance management",
      entry: heardOf,
      exit: changeAsked,
      tasks: changeTasks,
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E3_1_1] },
  writes: [DecisionRecord, MarketingBrand, Handoff],
});
