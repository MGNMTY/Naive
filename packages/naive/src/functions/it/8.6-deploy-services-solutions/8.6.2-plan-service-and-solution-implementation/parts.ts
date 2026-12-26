// What 8.6.2's own activities add to what a person agreed they write (./what-it-writes.ts): which records the work calls
// for, what the model is asked, and what a person is asked. ../../as-specified.ts makes the activities from the two.
import { filled } from "../../accept-writing.ts";
import type { Rec } from "../../../../engine/program/program.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { Skill } from "../../../../records/types/skill.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import type { How } from "../../as-specified.ts";
import { E8_6_2_5 } from "../../handles.ts";
import { specOf } from "../../spec-of.ts";
import type { Writing } from "../../writing.ts";
import { writing } from "./what-it-writes.ts";

/** Whether a change is agreed and still to come. An urgent one is done at once, so there is no day before it to learn on. */
const isComing = (c: Rec): boolean => (c.value["status"] === undefined || c.value["status"] === "approved") && !filled(c.value, "outcome") && c.value["type"] !== "emergency";

export const learningForChanges: readonly [Writing, How] = [specOf(writing, E8_6_2_5), {
  title: "Develop IT training",
  parts: {
    [TrainingPlan.id]: {
      named: ["learning-"],
      prompt: "A change is coming to a system people work with. Work out what somebody has to be able to do on the first day that they cannot do now, and a real task of theirs to learn it on. Leave out agents, because their instructions are changed instead. Do not plan learning for anything the change leaves as it was.",
      items: (read) => read(ChangeRequest).filter(isComing).map((c) => ({ about: `learning-${c.id}`, from: [[ChangeRequest, [c]], [TeamPlan, read(TeamPlan)], [Skill, read(Skill).filter((s) => s.value["status"] !== "retired")]] })),
      question: "This change alters how some people work. Who has to learn it, how well, how will they learn it, on which day before it reaches them, and how many working hours may it take? Who makes sure it happens, and what must they get done without help for it to count?",
      yes: () => ({ status: "approved" }),
    },
  },
}];
