// capabilities 13.4.2.3 "Develop training plan": what people must learn before the change starts, asked of the function
// that looks after people. It does what ./writes.ts says of it.

import { placeOf } from "../../../../engine/program/acts.ts";
import { activity, allOf, both, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Skill } from "../../../../records/types/skill.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import { requestIdFor } from "../../../../engine/program/request-id.ts";
import { all, basisOf, leftBehind, RAISED, request, called, requestsFor } from "../../activity-parts.ts";
import { changes, changeUnderWay, groupsOf, list, oneForEach, show, someReady, text } from "./change.ts";

export const prompts = {
  training: {
    id: "training",
    text: "Ask for the training people need before this change starts. Say which skills the new way calls for, which group needs each, how many people that is and how well they must be able to do it. Say the day it must be done by, which is the day the change starts, and the hours and the money it may use, taken from what the change may use as a whole and never more. Say which task to watch before and after, so that anyone can tell whether it worked. Say who has begun already and at what level, when a skill you are given shows it. When no skill is given, say that nobody's level was checked, so all are counted as new to it. When the status of the change is proposed or missing, say that this holds only if the change goes ahead, and that nothing is to be booked or paid for before then. Say plainly when the day, the hours or the money are not known.",
  },
} as const;

/** The groups that have to work differently. One that only has to be told needs no training. */
const learners = (f: Facts, change: Rec): readonly Rec[] => groupsOf(f, change).filter((g) => text(g, "needs") !== "" && g.value["engagement"] !== "inform");
const toTrain = (f: Facts): readonly Rec[] => changes(f).filter((c) => learners(f, c).length > 0);
/** The skills somebody was checked for. One nobody was checked for says no more than none. */
const checked = (f: Facts): readonly Rec[] => all(f, Skill).filter((r) => r.value["status"] !== "retired" && list(r, "held_by").length > 0);
const NEW_WAY = "working-the-new-way";

export const training = activity({
  title: "Develop training plan",
  entry: both(
    changeUnderWay,
    someReady(`${placeOf(ProjectStakeholderRegister)} holds a group the change touches that needs something and has to work differently, not only be told`, [Project, ProjectStakeholderRegister], toTrain),
  ),
  exit: allOf(
    leftBehind("the training for the new way of working is asked for", [{ record: Request, which: requestsFor(TrainingPlan, NEW_WAY), fields: RAISED }], [Skill]),
    oneForEach(Request, toTrain, (id) => requestIdFor(TrainingPlan, called(TrainingPlan, NEW_WAY, id))),
  ),
  tasks: {
    "13.4.2.3.N1": request({
      title: "Ask for training in the new way of working", from: "13.4.2.3", wants: TrainingPlan, subject: NEW_WAY, reads: [ProjectStakeholderRegister, Project], mayRead: [Skill], prompt: prompts.training,
      due: (f) => toTrain(f).map((c) => ({
        of: c.id,
        inputs: { change: show([c], "name", "status", "starts", "hours_allowed", "budget"), groups: show(learners(f, c), "name", "needs", "headcount"), skills: show(checked(f), "name", "held_by") },
        basis: [...basisOf(ProjectStakeholderRegister, learners(f, c)), ...basisOf(Project, [c]), ...basisOf(Skill, checked(f))],
      })),
    }),
  },
});
