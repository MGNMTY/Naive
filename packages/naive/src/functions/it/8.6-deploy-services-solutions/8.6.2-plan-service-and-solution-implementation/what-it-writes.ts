// What the activities of 8.6.2 that write no record today are to write (../../writing.ts).
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { Skill } from "../../../../records/types/skill.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import { E8_6_2_5, E8_6_2_6 } from "../../handles.ts";
import { A_PERSON, type ProcessWriting, THE_RUN } from "../../writing.ts";

export const writing: ProcessWriting = {
  writes: [
    {
      activity: E8_6_2_5,
      writes: [{
        act: "create", record: TrainingPlan, one: "one for each planned change that asks people to work in a way they have not worked before",
        fields: {
          "name": { from: ["change-request.title"], says: "Learning to work with the change, named after it" },
          "status": { from: [THE_RUN], says: "A draft until whoever gives up the working hours agrees" },
          "owner": { from: [A_PERSON], says: "Whoever makes sure people have learned it before the change reaches them" },
          "needs[].id": { from: [THE_RUN], says: "A short name for each thing somebody cannot do yet" },
          "needs[].competency": { from: ["skill.id", "change-request.description"], says: "What has to be learned, as the business's list of skills calls it, or in plain words where it is not on the list" },
          "needs[].people": { from: ["team-plan.roles[].id", "skill.held_by[].person", A_PERSON], says: "The people whose work changes and who do not have it yet, leaving out agents, whose instructions are changed instead" },
          "needs[].level": { from: ["skill.levels[].level", A_PERSON], says: "How well they must be able to do it on the first day" },
          "actions[].id": { from: [THE_RUN], says: "A short name for each way of learning" },
          "actions[].need": { from: [THE_RUN], says: "Which of the needs it answers" },
          "actions[].method": { from: [A_PERSON], says: "By trying it, with somebody beside them, on a course or alone" },
          "actions[].practised_on": { from: ["team-plan.roles[].tasks[].capability", "change-request.description"], says: "A real task from their own work, done in the changed system" },
          "actions[].starts": { from: ["change-request.rollout_groups[].starts", "change-request.window.starts", A_PERSON], says: "A day before the change reaches that person's group" },
          "actions[].hours": { from: [A_PERSON], says: "The working time it takes each of them" },
          "evaluation": { from: [A_PERSON], says: "What they must get done without help for the learning to count" },
        },
      }],
      inputs: [
        {
          record: ChangeRequest, enough: { fields: ["title", "description"], says: "The change says what will be different" },
          missing: { does: "wait", says: "People are trained for a change that is coming, so with none planned there is nothing to prepare" },
          weak: { does: "wait", says: "What people must learn cannot be told before the change says what will be different" },
          changed: { does: "open again", says: "The tasks to try and the days are set again, above all when the change comes sooner" },
          takenBack: { does: "open again", says: "The sessions still to come are called off" },
        },
        {
          record: TeamPlan, enough: { fields: ["roles[].id", "roles[].occupant", "roles[].tasks[].capability"], says: "It is known who does which work, and which of them are people" },
          missing: { does: "go on", says: "The founder is taken to be the only one whose work changes, and says so if somebody else uses the system" },
          weak: { does: "go on", says: "Where a role's tasks are not written down, its holder practices on the very task the change is about" },
          changed: { does: "open again", says: "Somebody who joins or takes over a task before the change is added to the needs" },
          takenBack: { does: "open again", says: "The list of who must learn is confirmed again with each person" },
        },
        {
          record: Skill, enough: { fields: ["name", "levels[].level", "held_by[].level"], says: "The skill has levels, and it is known who is at which" },
          missing: { does: "go on", says: "Everyone is taken to be new to the system, and the plan says that nobody's present skill was known" },
          weak: { does: "go on", says: "Somebody whose level was never judged is planned in as a beginner" },
          changed: { does: "open again", says: "A person who has reached the level in the meantime is taken off the list" },
          takenBack: { does: "open again", says: "What has to be learned is named again after a skill that is still on the list" },
        },
      ],
      done: "Each person whose work the change alters has a way to learn it on a task of their own, on a day before it reaches them",
      waits: [{ type: "training-program", says: "A tie from the learning to the change it is for, so that the days move together" }],
    },
  ],
  left: [
    {
      activity: E8_6_2_6, because: "no record type yet", type: "internal-message",
      says: "What it makes is a message to the people inside the business: what will be different for them and what they must do by when. The dates, the hours without service and the reason can be read from the change, but the words and the asks have no record",
    },
  ],
};
