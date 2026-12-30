// risk-and-compliance 11.4.5 "Share knowledge of specific risks across other parts of the organization". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { Effect } from "effect";
import { e11_4_5 } from "./element.ts";
import { create, placeOf, ownRaised } from "../../../../engine/program/acts.ts";
import { activity, has, process, reaches, task } from "../../../../engine/program/program.ts";
import { requestIdFor } from "../../../../engine/program/request-id.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { TrainingRecord } from "../../../../records/types/training-record.record.ts";
import { nothingOwed, valuesOf } from "../../what-is-still-owed.ts";
import { lessonOf, shareTheLesson } from "./what-it-writes.ts";

/** True once every lesson that is to be told has its request, and when no repair has one to tell. */
const lessonsAskedFor = nothingOwed("each finished repair with a lesson for other functions has its request to tell them", [CorrectiveAction, Risk, Request], (f) => {
  const risks = valuesOf(f, Risk), requested = new Set(valuesOf(f, Request).map((r) => r.id));
  const all = valuesOf(f, CorrectiveAction).map((repair) => ({ repair, lesson: lessonOf(repair, risks) }));
  return {
    owed: all.flatMap(({ repair, lesson }) => lesson.at === "to-tell" && !requested.has(requestIdFor(TrainingRecord, { type: CorrectiveAction, id: repair.id })) ? [`Nobody has been asked to pass on what the repair "${repair.title}" taught.`] : []),
    waits: all.flatMap(({ lesson }) => lesson.at === "waits" ? [lesson.waits] : []),
  };
});

export const program = process(e11_4_5, {
  title: "Share knowledge of specific risks across other parts of the organization",
  activities: {
    "11.4.5.N1": activity({
      title: "Share knowledge of specific risks across other parts of the organization",
      entry: has(placeOf(CorrectiveAction)),
      exit: lessonsAskedFor,
      tasks: {
        "11.4.5.N1.N1": task.code.compute({
          title: "Ask for what each finished repair taught to be told", act: create(Request, "id", { ids: ["wants-training-record-"] }), reads: [], mayRead: [CorrectiveAction, Risk, ownRaised(Request)],
          compute: (f) => Effect.map(shareTheLesson.work(f), ({ records }) => records),
        }),
      },
    }),
  },
  triggers: [reaches(CorrectiveAction, "completed", {}), { kind: "request" }],
});
