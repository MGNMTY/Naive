// What the activities of 8.6.5 that write no record today are to write (../../writing.ts).
import { SoftwareRelease } from "../../../../records/types/software-release.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../../records/types/training-record.record.ts";
import { E8_6_5_1, E8_6_5_2, E8_6_5_3 } from "../../handles.ts";
import { A_PERSON, type ProcessWriting, THE_CLOCK, THE_RUN } from "../../writing.ts";

export const writing: ProcessWriting = {
  writes: [
    {
      activity: E8_6_5_1,
      writes: [{
        act: "create", record: TrainingRecord, one: "one for each person and each session they took part in",
        fields: {
          "person": { from: ["training-plan.needs[].people"], says: "Who was trained" },
          "title": { from: ["training-plan.name", "software-release.name"], says: "What they were shown or tried, and in which version of the system" },
          "verb": { from: [A_PERSON], says: "Whether they were only there, got to the end, or showed that they could or could not do it" },
          "completed_on": { from: [THE_CLOCK], says: "The day of the session" },
          "competency": { from: ["training-plan.needs[].competency"], says: "What the session was meant to teach" },
          "plan": { from: ["training-plan.id"], says: "The plan the session was part of" },
          "hours": { from: [THE_RUN], says: "How long it really took them" },
          "result.success": { from: ["training-plan.evaluation", A_PERSON], says: "Yes if they did their own task in the new system without help" },
          "evidence": { from: ["training-plan.actions[].practised_on"], says: "The task they did, and where the finished work can be seen" },
        },
      }],
      inputs: [
        {
          record: TrainingPlan, enough: { fields: ["needs[].people", "needs[].competency", "actions[].practised_on", "evaluation"], says: "The plan says who learns what, on which task, and what counts as having learned it" },
          calls: { "status": "approved" },
          shows: { "actions[].need": "test-value" },
          missing: { does: "wait", says: "A session needs people and a task, and the plan for the change is what names them" },
          weak: { does: "wait", says: "Without a real task to try the session would be a talk, so whoever owns the plan names one first" },
          changed: { does: "keep", says: "Sessions already held stay as they were, and those still to come follow the new plan" },
          takenBack: { does: "keep", says: "The people did learn it on that day, whatever became of the plan" },
        },
        {
          record: SoftwareRelease, enough: { fields: ["name", "environment", "status"], says: "The changed system is running somewhere people can try it" },
          shows: { "status": "completed" },
          missing: { does: "go on", says: "The change is in a bought system and no software of the business went out, so people learn in that system, and the title names the plan alone" },
          weak: { does: "go on", says: "When it is unclear whether the copy is the real one, only made-up customers and figures are used in the session" },
          changed: { does: "open again", says: "If the system no longer works the way it was shown, those people get a short second session" },
          takenBack: { does: "keep", says: "The session was held, and its record says which version it was about" },
        },
      ],
      done: "Everyone the plan names has a dated record that says whether they could do their own task afterward, and those who could not have another session coming",
      waits: [{ type: "training-program", says: "Which system or release the learning was for, as a tie and not only as a name in the title" }],
    },
  ],
  left: [
    {
      activity: E8_6_5_2, because: "no record type yet", type: "message-receipt",
      says: "The words of the notice are drawn up beforehand with the other messages about the change. What sending it adds is whom it reached, who has read it and what they asked, one person at a time, and no record keeps that for people inside the business",
    },
    {
      activity: E8_6_5_3, because: "no record type yet", type: "change-plan",
      says: "Its result is one plan for helping people over to the new way of working: what each group gains and loses, what they object to and the answer given, and what is done when they slip back. The list of people touched by a project can hold a part of that, and the plan itself has no record",
    },
  ],
};
