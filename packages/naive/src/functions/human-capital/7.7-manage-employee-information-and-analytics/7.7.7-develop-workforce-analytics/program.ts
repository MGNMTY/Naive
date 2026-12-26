// human-capital 7.7.7 "Develop workforce analytics". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e7_7_7 } from "./element.ts";
import { activity, changed, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { ResearchSynthesis } from "../../../../records/types/research-synthesis.record.ts";
import { E7_1_1, E7_7_7_1 } from "../../handles.ts";
import { asksFor } from "../../asks.ts";
import { goalInForce } from "../../good-enough.ts";
import { needs } from "../../writes-one-record.ts";

export const program = process(e7_7_7, {
  title: "Develop workforce analytics",
  activities: {
    "7.7.7.1": asksFor(E7_7_7_1, {
      title: "Determine stakeholder requirements", wants: ResearchSynthesis, which: "question-on-people",
      from: [needs(Goal, goalInForce)],
      told: "Ask for a study of one question about the people who work here. In `about`, name the goal the question bears on in the goal's own words, write the question as one sentence that ends in a question mark, and say what the business could decide once it is answered. Say who asks it only where the goal names who answers for it, and otherwise say that no record names who asks. Do not answer the question, do not guess what the study will find, and do not claim that a report was looked for, because no report is shown.",
    }),
    "7.7.7.2": activity({
      title: "Identify research questions",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.7.7.3": activity({
      title: "Select workforce analysis methodology",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.7.7.4": activity({
      title: "Identify workforce data sources",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.7.7.5": activity({
      title: "Gather workforce data",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }, changed(Goal, ["statement", "status"])],
  requires: { meetings: [E7_1_1] },
});
