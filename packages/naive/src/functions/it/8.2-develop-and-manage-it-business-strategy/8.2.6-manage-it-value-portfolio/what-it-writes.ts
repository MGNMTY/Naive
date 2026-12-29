// What the activities of 8.2.6 that write no record today are to write (../../writing.ts).
import { Artifact } from "../../../../records/types/artifact.record.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { E8_2_6_1, E8_2_6_2, E8_2_6_3, E8_2_6_4 } from "../../handles.ts";
import { A_PERSON, type ProcessWriting, THE_CLOCK, THE_RUN } from "../../writing.ts";

export const writing: ProcessWriting = {
  writes: [
    {
      activity: E8_2_6_3,
      writes: [{
        act: "create", record: Artifact, one: "one for each kind of reader the yearly statement goes to, since each gets a copy in different words",
        fields: {
          "kind": { from: [THE_RUN], says: "A document" },
          "title": { from: [THE_CLOCK, THE_RUN], says: "What technology did for the business, and in which year" },
          "function": { from: [THE_RUN], says: "IT, which tells the story and answers for it" },
          "audience": { from: [A_PERSON], says: "Who this copy is written for, such as the team or an investor" },
          "url": { from: [THE_RUN], says: "Where the copy that went out is kept" },
          "built_at": { from: [THE_CLOCK], says: "The day it was put together" },
          "built_from[].record": { from: ["goal.id", "project.id", "metric-reading.id"], says: "Every goal, project and reading it speaks of, the ones that did not pay off included" },
          "built_from[].sha256": { from: [THE_RUN], says: "A fingerprint of each as it was that day, so a later change can be seen" },
          "published": { from: [A_PERSON], says: "Set once a person has let it go out" },
        },
      }],
      inputs: [
        {
          record: Goal, enough: { fields: ["statement"], says: "Each goal says what the business wanted" },
          missing: { does: "wait", says: "Value is told goal by goal, and there is no goal to tell it by" },
          weak: { does: "wait", says: "A reader can't be told how technology helped with something nobody put into words" },
          changed: { does: "keep", says: "The statement tells of the year as it was, and next year's speaks of the new goal" },
          takenBack: { does: "keep", says: "What was sent out can't be called back, so it stays as the readers saw it" },
        },
        {
          record: Project, enough: { fields: ["purpose", "benefits[].what", "cost_to_date.value"], says: "Each project says what it was for, what it should bring and what it cost" },
          missing: { does: "go on", says: "The statement tells what the everyday services did and says that no project was run this year" },
          weak: { does: "go on", says: "A project with no cost beside it is told with the words cost not known, never as a gain alone" },
          changed: { does: "keep", says: "A cost that comes in later is told in the next statement, with a line on what it corrects" },
          takenBack: { does: "keep", says: "Readers were told of the project, so the next statement says that it was dropped" },
        },
        {
          record: MetricReading, enough: { fields: ["value", "source"], says: "Each figure says where it came from" },
          missing: { does: "go on", says: "The story is told in words, and says that no saving or income was measured" },
          weak: { does: "go on", says: "A figure with no source stays out of the statement, since a reader could not check it" },
          changed: { does: "keep", says: "A newer reading belongs to the next statement" },
          takenBack: { does: "open again", says: "A figure that turned out wrong is put right in a corrected copy to the same readers" },
        },
      ],
      done: "One copy for each kind of reader has gone out, and every figure in it can be followed back to a record named in its list",
      waits: [{ type: "employee-survey-response", says: "What the people who use the systems say about them" }],
    },
    {
      activity: E8_2_6_4,
      writes: [
        {
          act: "create", record: DecisionRecord, one: "one for each project whose worth, cost or dates have put its future in question",
          fields: {
            "question": { from: ["project.name"], says: "Whether to go on with the project, reshape it, pause it or stop it" },
            "status": { from: [THE_RUN], says: "Open, until somebody has said what becomes of the project" },
            "candidates[].id": { from: [THE_RUN], says: "A short name for each way open" },
            "candidates[].label": { from: [THE_RUN], says: "Go on, reshape, pause or stop, in the terms of this project" },
            "candidates[].why": { from: ["project.benefits[].what", "budget.lines[].amount", A_PERSON], says: "The case for that way, with any newer technology that makes the project easier or needless" },
            "candidates[].evidence": { from: ["project.id", "metric-reading.id"], says: "The records on worth, cost and dates that the case rests on" },
            "candidates[].proposed_by.kind": { from: [THE_RUN], says: "Whether a person or an agent put that way forward" },
            "reasons[].claim": { from: ["metric-reading.value", A_PERSON], says: "What settled it" },
            "answer": { from: [A_PERSON], says: "The way that was chosen" },
            "provenance.approved_by": { from: [A_PERSON], says: "The person who chose that way for the project" },
            "provenance.approved_at": { from: [THE_CLOCK], says: "The day the future of the project was settled" },
            "outcomes[].projected": { from: [A_PERSON], says: "What should be better afterward" },
            "outcomes[].by": { from: [A_PERSON], says: "The day somebody looks whether it is" },
          },
        },
        {
          act: "modify", record: Project, while: ["active", "on-hold"], one: "the project that was decided on, once the choice is made",
          onlyIf: "the choice was to reshape, pause or stop the project, and not to go on with it as it is",
          fields: {
            "status": { from: [A_PERSON], says: "Active, on hold or canceled, as the choice says" },
            "ends": { from: [A_PERSON], says: "The new last day, or the day it stops" },
            "budget.value": { from: ["project.cost_to_date.value", A_PERSON], says: "What it may cost in all from now on, which for a stopped project is what it has cost already" },
            "budget.currency": { from: ["project.cost_to_date.currency", "budget.currency"], says: "The currency the new sum is in" },
            "updated": { from: [THE_CLOCK], says: "The day the change was made" },
          },
        },
      ],
      inputs: [
        {
          record: Project, enough: { fields: ["name", "purpose", "sponsor", "status"], says: "Each project says what it is for, who answers for its gain and whether it is running" },
          calls: { "status": "active" },
          missing: { does: "wait", says: "There is no project to go on with, change or stop" },
          weak: { does: "wait", says: "A project can't be judged without its purpose, or stopped over the head of a sponsor nobody has named" },
          changed: { does: "open again", says: "A project that changed on its own while the question was open is argued again from where it now stands" },
          takenBack: { does: "keep", says: "The record of why it was changed or stopped is worth most once the project is gone" },
        },
        {
          record: MetricReading, enough: { fields: ["value", "as_of"], says: "The figure the project should move has a value and a day" },
          missing: { does: "go on", says: "The case is argued from cost, dates and purpose, and says that its worth was never measured" },
          weak: { does: "go on", says: "An undated figure is mentioned and settles nothing" },
          changed: { does: "keep", says: "A choice is held against what was known on the day it was made" },
          takenBack: { does: "open again", says: "If the figure withdrawn was what settled it, the person who chose is asked whether the choice stands" },
        },
        {
          record: Budget, enough: { fields: ["currency", "lines[].amount"], says: "The budget shows the money planned month by month" },
          missing: { does: "go on", says: "What stopping would free up is told from the project's own cost, and the case says that no budget was there to compare" },
          weak: { does: "go on", says: "The case says which months have no planned sum and leaves them out of what could be saved" },
          changed: { does: "open again", says: "Less money than was planned puts every project still running back on the table" },
          takenBack: { does: "open again", says: "A project kept on because its money was planned is looked at again" },
        },
      ],
      done: "A person has chosen a way for each project under review, and a project that is not to go on as it was shows its new standing, last day and sum",
    },
  ],
  left: [
    {
      activity: E8_2_6_1, because: "no record type yet", type: "ranking",
      says: "The scorecard is a mark for every project and service on each agreed test, with the reason for the mark. A mark is somebody's judgment and not a measured figure, and nothing kept today holds a test with its weight or a mark with its reason.",
    },
    {
      activity: E8_2_6_2, because: "no record type yet", type: "strategic-assessment",
      says: "The return can only be worked out once each gain has been given a worth in money for every year, such as the price put on an hour saved. That worth is a person's estimate, and a project holds a gain in its own unit and has no place for it.",
    },
  ],
};
