// capabilities 13.4.1 "Plan for change". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e13_4_1 } from "./element.ts";
import { identifyChangeChampionsRule } from "./13.4.1.3-identify-change-champion-s/more-than-one-person.ts";
import { formDesignTeamRule } from "./13.4.1.4-form-design-team/three-or-more-people.ts";
import { assessCulturalContextRule } from "./13.4.1.9-assess-cultural-context/stale-process.ts";
import { activity, asWhen, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E13_1_1 } from "../../handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Process } from "../../../../records/types/process.record.ts";

export const program = process(e13_4_1, {
  title: "Plan for change",
  activities: {
    "13.4.1.1": activity({
      title: "Determine stakeholders",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.4.1.2": activity({
      title: "Assess readiness for change",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.4.1.3": activity({
      title: "Identify change champion(s)",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(identifyChangeChampionsRule)],
      tasks: {},
    }),
    "13.4.1.4": activity({
      title: "Form design team",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(formDesignTeamRule)],
      tasks: {},
    }),
    "13.4.1.5": activity({
      title: "Define scope",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.4.1.6": activity({
      title: "Understand current state",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.4.1.7": activity({
      title: "Define future state",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.4.1.8": activity({
      title: "Conduct organizational risk analysis",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.4.1.9": activity({
      title: "Assess cultural context",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(assessCulturalContextRule)],
      tasks: {},
    }),
    "13.4.1.10": activity({
      title: "Identify impacted groups",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.4.1.11": activity({
      title: "Determine degree/extent of impact",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.4.1.12": activity({
      title: "Establish accountability for change management",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.4.1.13": activity({
      title: "Identify barriers to change",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.4.1.14": activity({
      title: "Determine change enablers",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.4.1.15": activity({
      title: "Identify resources and develop measures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E13_1_1] },
  writes: [Process, DecisionRecord, Handoff],
});
