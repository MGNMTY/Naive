// capabilities 13.2.3 "Manage projects". packages/naive/importers/generate-programs.ts wrote its skeleton from the element
// tree (B15, EE-340); its guards, checks, tasks and prompts are written here by pull request.
//
// 13.2.3.2 and 13.2.3.5 do what ./writes.ts says of them, in ./13.2.3.2.ts and ./13.2.3.5.ts. The other four are not written yet.

import { e13_2_3 } from "./element.ts";
import { activity, changed, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { prompts as wayOfWorkingPrompts, wayOfWorking } from "./13.2.3.2.ts";
import { prompts as reviewPrompts, review } from "./13.2.3.5.ts";

/** The prompts this program sends, each beside the tasks that send it (B15 rule 8). */
export const prompts = { ...wayOfWorkingPrompts, ...reviewPrompts } as const;

export const program = process(e13_2_3, {
  title: "Manage projects",
  activities: {
    "13.2.3.1": activity({
      title: "Establish project scope",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "13.2.3.1.1": task.hole("Identify project requirements and objectives", "not written yet"),
        "13.2.3.1.2": task.hole("Identify project resource requirements", "not written yet"),
        "13.2.3.1.3": task.hole("Assess culture and readiness for project management approach", "not written yet"),
        "13.2.3.1.4": task.hole("Create business case", "not written yet"),
        "13.2.3.1.5": task.hole("Develop project measures and indicators", "not written yet"),
        "13.2.3.1.6": task.hole("Prioritize and select projects for the portfolio", "not written yet"),
      },
    }),
    "13.2.3.2": wayOfWorking,
    "13.2.3.3": activity({
      title: "Develop project plans",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "13.2.3.3.1": task.hole("Define roles and resources", "not written yet"),
        "13.2.3.3.2": task.hole("Acquire/secure project resources", "not written yet"),
        "13.2.3.3.3": task.hole("Identify specific IT requirements", "not written yet"),
        "13.2.3.3.4": task.hole("Create training and communication plans", "not written yet"),
        "13.2.3.3.5": task.hole("Design recognition and reward approaches", "not written yet"),
        "13.2.3.3.6": task.hole("Design and plan launch of project", "not written yet"),
        "13.2.3.3.7": task.hole("Deploy the project", "not written yet"),
      },
    }),
    "13.2.3.4": activity({
      title: "Execute projects",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "13.2.3.4.1": task.hole("Evaluate impact of project management (strategy and projects) on measures and outcomes", "not written yet"),
        "13.2.3.4.2": task.hole("Report the status of project", "not written yet"),
        "13.2.3.4.3": task.hole("Manage project scope", "not written yet"),
        "13.2.3.4.4": task.hole("Promote and sustain activity and involvement", "not written yet"),
        "13.2.3.4.5": task.hole("Conduct Project Reviews with Program Managers and other stakeholders", "not written yet"),
        "13.2.3.4.6": task.hole("Realign and refresh project management strategy and approaches", "not written yet"),
        "13.2.3.4.7": task.hole("Adjust project plan as needed", "not written yet"),
      },
    }),
    "13.2.3.5": review,
    "13.2.3.6": activity({
      title: "Close projects",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }, changed(Project, ["ends", "budget"]), changed(Metric, ["target", "bands"])],
});
