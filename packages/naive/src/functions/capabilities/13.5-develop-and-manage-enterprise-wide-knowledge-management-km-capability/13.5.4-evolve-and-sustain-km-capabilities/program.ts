// capabilities 13.5.4 "Evolve and sustain KM capabilities". packages/naive/importers/generate-programs.ts wrote its skeleton from
// the element tree (B15, EE-340); its guards, checks, tasks and prompts are written here by pull request, one file for each activity.

import { e13_5_4 } from "./element.ts";
import { changed, process } from "../../../../engine/program/program.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { PerformanceAssessment } from "../../../../records/types/performance-assessment.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { only, USED } from "../kept-knowledge.ts";
import { a13_5_4_1, prompts as change } from "./13.5.4.1.ts";
import { a13_5_4_2, prompts as sustain } from "./13.5.4.2.ts";
import { a13_5_4_3, OWN_FILES_USED, prompts as room } from "./13.5.4.3.ts";

/** The prompts this program sends. Each is written beside the task that sends it (B15 rule 8). */
export const prompts = { ...change, ...sustain, ...room } as const;

export const program = process(e13_5_4, {
  title: "Evolve and sustain KM capabilities",
  activities: { "13.5.4.1": a13_5_4_1, "13.5.4.2": a13_5_4_2, "13.5.4.3": a13_5_4_3 },
  triggers: [
    { kind: "request" },
    changed(PerformanceAssessment, ["judgement", "summary"]),
    only(changed(MetricReading, ["value", "count"]), "metric", USED.id, OWN_FILES_USED),
    changed(TeamPlan, ["roles"]),
  ],
});
