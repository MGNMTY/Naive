// finance 9.4.2 "Perform capital project accounting". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.
// Spending is followed while a project runs, and once it is finished its results go beside what the approval expected (EE-543).

import { e9_4_2 } from "./element.ts";
import { activity, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../handles.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { saysFigures } from "../../figures-and-requests.ts";
import { besideTheSpending, projectSpending, projectsToFollow, SPENDING_READS } from "./9.4.2.3-monitor-and-track-capital-projects-and-budget-spending/project-spending.ts";
import { addsResults, projectReturns, projectsToMeasure, RESULT_READS } from "./9.4.2.5-measure-financial-returns-on-completed-capital-projects/project-results.ts";

export const program = process(e9_4_2, {
  title: "Perform capital project accounting",
  activities: {
    "9.4.2.1": activity({
      title: "Create project account codes",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.4.2.2": activity({
      title: "Record project-related transactions",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.4.2.3": activity({
      title: "Monitor and track capital projects and budget spending",
      entry: projectsToFollow,
      exit: saysFigures("what each project has cost and has left is said", SPENDING_READS, projectSpending, besideTheSpending),
      tasks: {},
    }),
    "9.4.2.4": activity({
      title: "Close/capitalize projects",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.4.2.5": activity({
      title: "Measure financial returns on completed capital projects",
      entry: projectsToMeasure,
      exit: saysFigures("what each finished project brought back is said", [...RESULT_READS, Forecast], projectReturns),
      tasks: addsResults,
    }),
  },
  // A schedule and no record trigger: this process reads and writes decisions, and so does Strategy, with no order between them (check-programs, B15 AE-1 and AE-3).
  // Weekly: a bill is seen in the week it comes.
  triggers: [{ kind: "schedule", every: "weekly" }],
  requires: { meetings: [E9_1_1] },
  writes: [SpendRegister],
});
