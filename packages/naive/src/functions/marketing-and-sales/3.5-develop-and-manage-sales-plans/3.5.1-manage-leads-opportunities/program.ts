// marketing-and-sales 3.5.1 "Manage leads/opportunities". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e3_5_1 } from "./element.ts";
import { askPipelineRule } from "./3.5.1.2-identify-receive-leads-opportunities/selling-already.ts";
import { allocation, team } from "./3.5.1.7-determine-sales-resource-allocation/who-works-on-what.ts";
import { needs, nothingWrong } from "../../what-a-run-reads.ts";
import { activity, asWhen, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E3_1_1 } from "../../handles.ts";
import { Customer } from "../../../../records/types/customer.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Icp } from "../../../../records/types/icp.record.ts";
import { Opportunity } from "../../../../records/types/opportunity.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Segment } from "../../../../records/types/segment.record.ts";

/** What every task of 3.5.1.7 is told about sharing the work. */
const SHARING = [
  "Two people or more can always split it by group of buyers, by open sale, or by the part of the work each one does.",
  "Every option names each person it gives work to, by the name in `people`, and says what they work on. Name nobody who is not listed there.",
  "Put one group of buyers first only when its `priority` says it comes first alone. When no group has a priority, or several share the first place, treat them alike, and say so in a reason.",
  "A sale in `sales` that is won needs no more hours, and says only that its hours are free.",
  "Never write a total, a share or an average. A number you give stands in a record you were shown.",
].join(" ");
/** What a drafted option and a drafted reason hold. */
const OPTION = "An option has an `id` (short, in small letters with hyphens), a `label` that says the option in one line, a `why` of one line, and `proposed_by` {\"kind\": \"agent\", \"id\": \"marketing-and-sales-agent\"}.";
const REASON = "A reason has a `claim` of one line, `kind` \"context\", and `citations`: each a `ref` from `a_reason_may_name` that the claim rests on, with the `locator` of the field it stands in when one field holds it. Write what speaks for and against the options, and leave out what no record shows.";

export const prompts = {
  shareAgain: { id: "3.5.1.7.N1", text: `The question which sales each person works on is still open, and nobody has answered it. \`the_question_as_it_stands\` holds its options and reasons, drafted from the records as they were. Write \`candidates\` and \`reasons\` for the records as they are now: keep every option and every reason that still holds word for word, take out what no longer does, and add what is new. Give two or three options. ${SHARING} ${OPTION} ${REASON}` },
  proposeShare: { id: "3.5.1.7.N2", text: `A person has answered which sales each person works on: \`the_answer_a_person_gave\` is the id of the option they took. It stays. Say in \`proposed\`, as {"answer": "<id>"}, which option fits the records as they are now best. When the answer they gave still fits, propose that same id. Prefer an option already in \`the_question_as_it_stands\`; only when none of them fits, add one new option to \`candidates\` and propose its id. ${SHARING} ${OPTION}` },
  share: { id: "3.5.1.7.N3", text: `Draft the ways to share the sales work among the people of the business this quarter, for a person to choose from. Write \`candidates\`, two or three options, and \`reasons\`. ${SHARING} ${OPTION} ${REASON}` },
} as const;

export const program = process(e3_5_1, {
  title: "Manage leads/opportunities",
  activities: {
    "3.5.1.1": activity({
      title: "Identify potential customers",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.5.1.2": activity({
      title: "Identify/receive leads/opportunities",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(askPipelineRule)],
      tasks: {},
    }),
    "3.5.1.3": activity({
      title: "Validate and qualify leads/opportunities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.5.1.4": activity({
      title: "Match opportunities to business strategy",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.5.1.5": activity({
      title: "Develop opportunity win plans",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.5.1.6": activity({
      title: "Manage opportunity pipeline",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.5.1.7": activity({
      title: "Determine sales resource allocation",
      entry: needs("two people or more can share the sales work", [People], (f) => team(f).length > 0),
      exit: nothingWrong("the question which sales each person works on is asked, and what it says rests on the records there are", [People, DecisionRecord], (f) => allocation.wrong(f, ["3.5.1.7.N1", "3.5.1.7.N2", "3.5.1.7.N3"])),
      tasks: {
        "3.5.1.7.N1": task.worker.generate({ title: "Draft the open question again from the records as they are now", reads: [People, DecisionRecord], mayRead: [Segment, Goal, Opportunity], ...allocation.again, prompt: prompts.shareAgain }),
        "3.5.1.7.N2": task.worker.generate({ title: "Put what fits now beside an answer a person gave", reads: [People, DecisionRecord], mayRead: [Segment, Goal, Opportunity], ...allocation.propose, prompt: prompts.proposeShare }),
        "3.5.1.7.N3": task.worker.generate({ title: "Ask which sales each person works on this quarter", reads: [People], mayRead: [Segment, Goal, Opportunity, DecisionRecord], ...allocation.ask, prompt: prompts.share }),
      },
    }),
    "3.5.1.8": activity({
      title: "Manage customer sales calls",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "3.5.1.8.1": task.hole("Perform sales calls", "not written yet"),
        "3.5.1.8.2": task.hole("Perform pre-sales activities", "not written yet"),
        "3.5.1.8.3": task.hole("Manage customer meetings/workshops", "not written yet"),
        "3.5.1.8.4": task.hole("Close the sale", "not written yet"),
        "3.5.1.8.5": task.hole("Record outcome of sales process", "not written yet"),
      },
    }),
  },
  triggers: [{ kind: "schedule", every: "weekly" }, { kind: "request" }],
  requires: { meetings: [E3_1_1], records: [Icp] },
  writes: [Customer, Handoff, Opportunity],
});
