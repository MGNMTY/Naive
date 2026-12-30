// capabilities 13.5.3 "Design and implement KM capabilities". packages/naive/importers/generate-programs.ts wrote its skeleton
// from the element tree (B15, EE-340); its guards, checks, tasks and prompts are written here by pull request, one file for
// each activity. 13.5.3.5 is not written yet.

import { e13_5_3 } from "./element.ts";
import { activity, changed, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { GOVERNED, NEW_WAY, only, WAY } from "../kept-knowledge.ts";
import { a13_5_3_1, prompts as develop } from "./13.5.3.1.ts";
import { a13_5_3_2, prompts as resource } from "./13.5.3.2.ts";
import { a13_5_3_3, prompts as implement } from "./13.5.3.3.ts";
import { a13_5_3_4, prompts as tools } from "./13.5.3.4.ts";

/** The prompts this program sends. Each is written beside the task that sends it (B15 rule 8). */
export const prompts = { ...develop, ...resource, ...implement, ...tools } as const;

export const program = process(e13_5_3, {
  title: "Design and implement KM capabilities",
  activities: {
    "13.5.3.1": a13_5_3_1,
    "13.5.3.2": a13_5_3_2,
    "13.5.3.3": a13_5_3_3,
    "13.5.3.4": a13_5_3_4,
    "13.5.3.5": activity({
      title: "Develop measures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [
    { kind: "request" },
    only(changed(DecisionRecord, ["answer"]), "id", GOVERNED.id, NEW_WAY.id),
    only(changed(Process, ["steps"]), "id", WAY.id),
  ],
});
