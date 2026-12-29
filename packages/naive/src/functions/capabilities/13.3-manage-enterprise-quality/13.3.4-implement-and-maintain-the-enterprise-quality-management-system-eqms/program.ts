// capabilities 13.3.4 "Implement and maintain the enterprise quality management system (EQMS)". packages/naive/importers/generate-programs.ts wrote its
// skeleton from the element tree (B15, EE-340); its guards, checks, tasks and prompts are written here by pull request.
//
// Each activity does what ./writes.ts says of it and stands in a file of its own, named by its id. What more than one of them works out is in ./parts.ts.

import { e13_3_4 } from "./element.ts";
import { defineTheQualityStrategy, prompts as p1 } from "./13.3.4.1.ts";
import { planTheQualityGoals, prompts as p2 } from "./13.3.4.2.ts";
import { identifyWhatQualityRestsOn, prompts as p3 } from "./13.3.4.3.ts";
import { writeTheProcedures } from "./13.3.4.4.ts";
import { prompts as p5, reviewQuality } from "./13.3.4.5.ts";
import { makeRoomForImprovement, prompts as p6 } from "./13.3.4.6.ts";
import { changed, process } from "../../../../engine/program/program.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

/** The prompts this program sends (B15 rule 8), each written beside the task that sends it. 13.3.4.4 sends none. */
export const prompts = { ...p1, ...p2, ...p3, ...p5, ...p6 } as const;

export const program = process(e13_3_4, {
  title: "Implement and maintain the enterprise quality management system (EQMS)",
  activities: {
    "13.3.4.1": defineTheQualityStrategy,
    "13.3.4.2": planTheQualityGoals,
    "13.3.4.3": identifyWhatQualityRestsOn,
    "13.3.4.4": writeTheProcedures,
    "13.3.4.5": reviewQuality,
    "13.3.4.6": makeRoomForImprovement,
  },
  triggers: [{ kind: "request" }, changed(Goal, ["statement", "measures", "status"]), changed(Process, ["inputs", "outputs", "status"])],
  writes: [Process, DecisionRecord, Handoff],
});
