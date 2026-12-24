// strategy 1.2.5 "Create organizational design". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e1_2_5 } from "./element.ts";
import { developRoleActivityDiagramsToAssessHandOffActivityRule } from "./1.2.5.3-develop-role-activity-diagrams-to-assess-hand-off-activity/handoffs-open.ts";
import { performOrganizationRedesignWorkshopsRule } from "./1.2.5.4-perform-organization-redesign-workshops/someone-besides-the-founders.ts";
import { designTheRelationshipsBetweenOrganizationalUnitsRule } from "./1.2.5.5-design-the-relationships-between-organizational-units/more-than-two-functions.ts";
import { activity, asWhen, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E1_1_1 } from "../../handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e1_2_5, {
  title: "Create organizational design",
  activities: {
    "1.2.5.1": activity({
      title: "Evaluate breadth and depth of organizational structure",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "1.2.5.2": activity({
      title: "Perform job-specific roles mapping and value-added analyses",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "1.2.5.3": activity({
      title: "Develop role activity diagrams to assess hand-off activity",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(developRoleActivityDiagramsToAssessHandOffActivityRule)],
      tasks: {},
    }),
    "1.2.5.4": activity({
      title: "Perform organization redesign workshops",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(performOrganizationRedesignWorkshopsRule)],
      tasks: {},
    }),
    "1.2.5.5": activity({
      title: "Design the relationships between organizational units",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(designTheRelationshipsBetweenOrganizationalUnitsRule)],
      tasks: {},
    }),
    "1.2.5.6": activity({
      title: "Develop role analysis and activity diagrams for key processes",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "1.2.5.7": activity({
      title: "Assess organizational implication of feasible alternatives",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "1.2.5.8": activity({
      title: "Migrate to new organization",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E1_1_1] },
  writes: [DecisionRecord, Handoff],
});
