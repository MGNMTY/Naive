// marketing-and-sales 3.2.4 "Define and manage channel strategy". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e3_2_4 } from "./element.ts";
import { sizable, toolTasks, toolsAsked } from "./3.2.4.5-identify-required-channel-capabilities/channel-tools.ts";
import { orchestrateSeamlessCustomerExperienceAcrossSupportedChannelsRule } from "./3.2.4.7-orchestrate-seamless-customer-experience-across-supported-channels/more-than-one-channel.ts";
import { activity, asWhen, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E3_1_1 } from "../../handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e3_2_4, {
  title: "Define and manage channel strategy",
  activities: {
    "3.2.4.1": activity({
      title: "Determine channels to be supported",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.2.4.2": activity({
      title: "Establish channel objectives",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.2.4.3": activity({
      title: "Determine channel role and fit with target segments",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.2.4.4": activity({
      title: "Select channels for target segments",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.2.4.5": activity({
      title: "Identify required channel capabilities",
      entry: sizable,
      exit: toolsAsked,
      tasks: toolTasks,
    }),
    "3.2.4.6": activity({
      title: "Evaluate channel attributes and potential partners",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.2.4.7": activity({
      title: "Orchestrate seamless customer experience across supported channels",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(orchestrateSeamlessCustomerExperienceAcrossSupportedChannelsRule)],
      tasks: {
        "3.2.4.7.1": task.hole("Define omni-channel strategy", "not written yet"),
        "3.2.4.7.2": task.hole("Define omni-channel requirements", "not written yet"),
        "3.2.4.7.3": task.hole("Develop omni-channel policies and procedures", "not written yet"),
      },
    }),
    "3.2.4.8": activity({
      title: "Develop and manage execution roadmap",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.2.4.9": activity({
      title: "Define and manage channel/store format strategy",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E3_1_1] },
  writes: [DecisionRecord, Handoff],
});
