// What activity 11.4.5 writes: one request for each finished repair, to tell every function its risk touches what the repair taught.

import { Effect } from "effect";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { TrainingRecord } from "../../../../records/types/training-record.record.ts";
import { E11_4_5 } from "../../handles.ts";
import { writing, type Waits, type WhatItWrites } from "../../what-an-activity-writes.ts";
import { held, requests } from "../../what-the-rules-share.ts";

/** What a repair has to teach: nothing, something it waits on, or a lesson that is to be told. */
export type Lesson =
  | { readonly at: "none" }
  | { readonly at: "waits"; readonly waits: Waits }
  | { readonly at: "to-tell"; readonly cause: string; readonly risk: Risk };

/** What one repair has to teach. Plain and not an Effect, because the program's exit reads it too and an exit check is a plain function. A risk that touches one function has nobody else to tell, and a repair that names no risk does not say whom to tell. */
export const lessonOf = (repair: CorrectiveAction, risks: readonly Risk[]): Lesson => {
  if (repair.status !== "completed") return { at: "none" };
  const cause = repair.root_cause?.trim(), risk = risks.find((r) => r.id === repair.risk);
  if (!cause) return { at: "waits", waits: { type: CorrectiveAction.id, why: `The repair "${repair.title}" is finished and names no root cause, so it has no lesson to pass on yet.` } };
  if (repair.risk === undefined || risk?.functions?.length === 1) return { at: "none" };
  if (!risk) return { at: "waits", waits: { type: Risk.id, why: `The repair "${repair.title}" names the risk ${repair.risk}, which the register does not hold, so nobody can say whom to tell.` } };
  return { at: "to-tell", cause, risk };
};

export const shareTheLesson: WhatItWrites = {
  element: E11_4_5,
  does: "Asks for every function a risk touches to be told what a finished repair taught, and for a dated record of who took it in.",
  writes: [writing(Request, "id", "wants", "about", "from", "basis", "raised", "status")],
  reads: [CorrectiveAction, Risk, Request],
  inputs: {
    missing: "A repair that names a risk the register does not hold waits on that risk, because who must be told is read from it.",
    poor: "A finished repair with no root cause has no lesson to pass on yet, so it waits on the cause.",
    changed: "A risk that touches another function later is not told by this request. The next repair of that risk tells it.",
    taken_back: "A repair that was cancelled teaches nothing here. A risk closed since is still told, because the lesson stands.",
  },
  work: Effect.fnUntraced(function* (facts) {
    const risks = yield* held(facts, Risk);
    const repairs = (yield* held(facts, CorrectiveAction)).map((repair) => ({ repair, lesson: lessonOf(repair, risks) }));
    const asked = yield* requests(facts, E11_4_5, repairs.flatMap(({ repair, lesson }) => lesson.at !== "to-tell" ? [] : [{
      wants: TrainingRecord, on: { type: CorrectiveAction, id: repair.id }, basis: [`${CorrectiveAction.id}/${repair.id}`, `${Risk.id}/${lesson.risk.id}`],
      about: `Tell ${lesson.risk.functions?.length ? lesson.risk.functions.join(", ") : "every function"} what the repair "${repair.title}" taught, and keep a dated record of who took it in. The cause was: ${lesson.cause}`,
    }]));
    return { ...asked, waits: repairs.flatMap(({ lesson }) => lesson.at === "waits" ? [lesson.waits] : []) };
  }),
};
