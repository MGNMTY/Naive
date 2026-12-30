// capabilities 13.5.2 "Assess KM capabilities". packages/naive/importers/generate-programs.ts wrote its skeleton from the
// element tree (B15, EE-340); its guards, checks, tasks and prompts are written here by pull request, one file for each activity.

import { e13_5_2 } from "./element.ts";
import { changed, process } from "../../../../engine/program/program.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { only, USED } from "../kept-knowledge.ts";
import { a13_5_2_1, prompts as assess } from "./13.5.2.1.ts";
import { a13_5_2_2, prompts as evaluate } from "./13.5.2.2.ts";
import { a13_5_2_3, prompts as gaps } from "./13.5.2.3.ts";

/** The prompts this program sends. Each is written beside the task that sends it (B15 rule 8). */
export const prompts = { ...assess, ...evaluate, ...gaps } as const;

export const program = process(e13_5_2, {
  title: "Assess KM capabilities",
  activities: { "13.5.2.1": a13_5_2_1, "13.5.2.2": a13_5_2_2, "13.5.2.3": a13_5_2_3 },
  triggers: [
    { kind: "request" },
    only(changed(Metric, ["measurement_function", "levels", "target"]), "unit", "level"),
    only(changed(MetricReading, ["value", "count"]), "metric", USED.id),
    only(changed(MetricReading, ["value", "note"]), "entity", "people", "process", "technology"),
    changed(Goal, ["statement"]),
  ],
});
