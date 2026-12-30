// capabilities 13.6.1 "Define content management strategy". packages/naive/importers/generate-programs.ts wrote its skeleton
// from the element tree (B15, EE-340); its guards, checks, tasks and prompts are written here by pull request.
//
// Each activity is in a file of its own beside this one, does what ./writes.ts says of it, and shares ./content-parts.ts
// with the others. 13.6.1.7 is not written yet.

import { e13_6_1 } from "./element.ts";
import { activity, changed, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { objectives, prompts as objectivesSays } from "./13.6.1.1.ts";
import { governance, prompts as governanceSays } from "./13.6.1.2.ts";
import { funding, prompts as fundingSays } from "./13.6.1.3.ts";
import { methods, prompts as methodsSay } from "./13.6.1.4.ts";
import { tools, prompts as toolsSay } from "./13.6.1.5.ts";
import { training, prompts as trainingSays } from "./13.6.1.6.ts";
import { ATTRIBUTE, intelligence, prompts as intelligenceSays } from "./13.6.1.8.ts";
import { COUNTED_FROM, PROCEDURE, STRATEGY } from "./content-parts.ts";

/** The prompts this program sends. Each stands beside the tasks that send it, in its activity's file (B15 rule 8). */
export const prompts = { ...objectivesSays, ...governanceSays, ...fundingSays, ...methodsSay, ...toolsSay, ...trainingSays, ...intelligenceSays } as const;

export const program = process(e13_6_1, {
  title: "Define content management strategy",
  activities: {
    "13.6.1.1": objectives,
    "13.6.1.2": governance,
    "13.6.1.3": funding,
    "13.6.1.4": methods,
    "13.6.1.5": tools,
    "13.6.1.6": training,
    "13.6.1.7": activity({
      title: "Develop strategic measures and indicators for content management",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.6.1.8": intelligence,
  },
  triggers: [
    { kind: "request" },
    changed(Goal, ["statement", "status"]),
    changed(Project, ["deliverables"]),
    { kind: "record-state", type: DecisionRecord, fields: ["answer"], where: { id: [STRATEGY] } },
    { kind: "record-state", type: Process, fields: ["steps"], where: { id: [PROCEDURE] } },
    { kind: "record-state", type: Metric, fields: ["measurement_function"], where: { attribute: [ATTRIBUTE] } },
    { kind: "record-state", type: MetricReading, fields: ["value"], where: { source: [COUNTED_FROM] } },
    changed(TeamPlan, ["roles"]),
  ],
});
