// capabilities 13.4.1 "Plan for change". packages/naive/importers/generate-programs.ts wrote its skeleton
// from the element tree (B15, EE-340); its guards, checks, tasks and prompts are written here by pull request.
//
// Twelve activities do what ./writes.ts says of them, each in the file named by its id, and ./the-change.ts works out which
// change they are about. 13.4.1.5 comes first of them, because it makes the record of the change the others add to.
// 13.4.1.1, 13.4.1.10 and 13.4.1.15 are not written yet.

import { e13_4_1 } from "./element.ts";
import { assessReadiness, prompts as readiness } from "./13.4.1.2.ts";
import { identifyChampions, prompts as champions } from "./13.4.1.3.ts";
import { formDesignTeam, prompts as team } from "./13.4.1.4.ts";
import { defineScope, prompts as scope } from "./13.4.1.5.ts";
import { prompts as today, understandCurrentState } from "./13.4.1.6.ts";
import { defineFutureState, prompts as future } from "./13.4.1.7.ts";
import { analyzeRisk, prompts as risk } from "./13.4.1.8.ts";
import { assessCulture, prompts as culture } from "./13.4.1.9.ts";
import { determineImpact, prompts as impact } from "./13.4.1.11.ts";
import { establishAccountability, prompts as accountability } from "./13.4.1.12.ts";
import { identifyBarriers, prompts as barriers } from "./13.4.1.13.ts";
import { determineEnablers } from "./13.4.1.14.ts";
import { activity, changed, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { Values } from "../../../../records/types/values.record.ts";

/** The prompts this program sends, each written beside the tasks that send it (B15 rule 8). 13.4.1.14 sends none. */
export const prompts = { ...readiness, ...champions, ...team, ...scope, ...today, ...future, ...risk, ...culture, ...impact, ...accountability, ...barriers } as const;

export const program = process(e13_4_1, {
  title: "Plan for change",
  activities: {
    "13.4.1.1": activity({
      title: "Determine stakeholders",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.4.1.2": assessReadiness,
    "13.4.1.3": identifyChampions,
    "13.4.1.4": formDesignTeam,
    "13.4.1.5": defineScope,
    "13.4.1.6": understandCurrentState,
    "13.4.1.7": defineFutureState,
    "13.4.1.8": analyzeRisk,
    "13.4.1.9": assessCulture,
    "13.4.1.10": activity({
      title: "Identify impacted groups",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.4.1.11": determineImpact,
    "13.4.1.12": establishAccountability,
    "13.4.1.13": identifyBarriers,
    "13.4.1.14": determineEnablers,
    "13.4.1.15": activity({
      title: "Identify resources and develop measures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  // Only fields this process does not write itself, so that no run of it starts the next one.
  triggers: [{ kind: "request" }, changed(Project, ["ends"]), changed(People, ["people"]), changed(ProjectStakeholderRegister, ["feedback"]), changed(Values, ["values"])],
});
