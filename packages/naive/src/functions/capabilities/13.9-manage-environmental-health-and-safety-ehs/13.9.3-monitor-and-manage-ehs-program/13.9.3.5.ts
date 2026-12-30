// 13.9.3.5 "Train and educate functional employees": how each person learns the dangers of their own work, and the proof that they
// did. It does what ./writes.ts says of it.

import { placeOf } from "../../../../engine/program/acts.ts";
import { activity, type Facts, type Guard } from "../../../../engine/program/program.ts";
import { HazardousSubstance } from "../../../../records/types/hazardous-substance.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../../records/types/training-record.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestInTheirWords, requestsFor } from "../../activity-parts.ts";
import { applying, duties, held, show } from "../ehs-parts.ts";

/** The prompt this activity sends, beside the task that sends it (B15 rule 8). */
export const prompts = {
  whatEachRoleLearns: {
    id: "whatEachRoleLearns",
    text: "Ask for a plan of how each person learns the dangers of their own work. For each role at work, say which dangers it meets, how each is best taught and by whom. Put showing it at the work itself before a course. Everyone learns the way out, where first aid is kept and how to lift safely. For a substance, teach how it is stored, the protection its maker asks for and what to do after a spill. A substance that is retired is not taught, so say that it is no longer kept. When no substance is on record, say so. Name a duty as the reason to train only when it applies, and when it speaks of something the business no longer has on record, ask for that to be checked. When no duty is on record at all, say that none on training is and that a person should check. Name roles and not people.",
  },
} as const;

type Person = { readonly id?: unknown; readonly role?: unknown; readonly hours_per_week?: unknown };
/** Who is at work. Somebody who gives no hours yet is not, and somebody whose hours are not on record is taken to be. */
const atWork = (f: Facts): readonly Person[] => all(f, People).flatMap((p) => (Array.isArray(p.value["people"]) ? p.value["people"] as readonly Person[] : [])).filter((p) => p.hours_per_week !== 0);
const TEAM = placeOf(People), SAFE = "safe-work";
const someone: Guard = { says: `${TEAM} holds somebody who gives the business time`, reads: [TEAM], holds: (f) => atWork(f).length > 0 };
const basis = (f: Facts): readonly string[] => [...basisOf(People, all(f, People)), ...basisOf(HazardousSubstance, held(f)), ...basisOf(Obligation, applying(f))];
const READS = { reads: [People], mayRead: [HazardousSubstance, Obligation] } as const;

const [prepare, tell] = requestInTheirWords({
  title: "Prepare the ask to record who has learned it", from: "13.9.3.5", wants: TrainingRecord, subject: SAFE, ...READS,
  question: { id: "learned", text: "Who has learned the dangers of their work, or can already show it? Say on what day, who watched them do it, and when a certificate runs out if the law asks for one. Say no when nobody has yet." },
  due: (f) => [{ basis: basis(f) }],
});

export const teachesSafeWork = activity({
  title: "Train and educate functional employees",
  entry: someone,
  exit: leftBehind("a plan is asked for of how each person learns the dangers of their own work", [
    { record: Request, which: requestsFor(TrainingPlan, SAFE), fields: RAISED },
    { record: Request, which: requestsFor(TrainingRecord, SAFE), fields: RAISED, unless: "nobody has learned it yet" },
  ], [HazardousSubstance, Obligation]),
  tasks: {
    "13.9.3.5.N1": request({
      title: "Ask for a plan of what each role learns", from: "13.9.3.5", wants: TrainingPlan, subject: SAFE, ...READS, prompt: prompts.whatEachRoleLearns,
      due: (f) => [{
        inputs: { roles: [...new Set(atWork(f).map((p) => p.role))], substances: show(all(f, HazardousSubstance), "name", "hazard_classes", "protection", "status"), duties: show(duties(f), "title", "basis", "status") }, basis: basis(f),
      }],
    }),
    "13.9.3.5.N2": prepare,
    "13.9.3.5.N3": tell,
  },
});
