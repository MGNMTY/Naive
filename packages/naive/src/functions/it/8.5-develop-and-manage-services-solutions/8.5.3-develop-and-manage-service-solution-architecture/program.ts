// it 8.5.3 "Develop and manage service/solution architecture". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_5_3 } from "./element.ts";
import { activity, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { asSpecified } from "../../as-specified.ts";
import { E8_1_1 } from "../../handles.ts";
import { limitsOfSystems, limitsOfTheBusiness, partsToUseAgain, peopleWhoBuild } from "./parts.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";

export const program = process(e8_5_3, {
  title: "Develop and manage service/solution architecture",
  behind: true,
  activities: {
    "8.5.3.1": asSpecified(...limitsOfSystems),
    "8.5.3.2": asSpecified(...limitsOfTheBusiness),
    "8.5.3.3": activity({
      title: "Determine IT component integration requirements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.5.3.4": asSpecified(...partsToUseAgain),
    "8.5.3.5": asSpecified(...peopleWhoBuild),
    "8.5.3.6": activity({
      title: "Develop and maintain service/solution architectures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.5.3.7": activity({
      title: "Assess IT service/solution architecture conformance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.5.3.8": activity({
      title: "Manage architectural exceptions",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Handoff, ConfigurationItem, Requirement, ProjectStakeholderRegister],
});
