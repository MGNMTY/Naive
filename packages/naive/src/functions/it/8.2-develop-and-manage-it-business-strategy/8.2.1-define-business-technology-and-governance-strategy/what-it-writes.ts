// What the activities of 8.2.1 that write no record today are to write (../../writing.ts).
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { Constraints } from "../../../../records/types/constraints.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { ResearchSynthesis } from "../../../../records/types/research-synthesis.record.ts";
import { StrategicInitiative } from "../../../../records/types/strategic-initiative.record.ts";
import { E8_2_1_1, E8_2_1_2, E8_2_1_3, E8_2_1_4, E8_2_1_6 } from "../../handles.ts";
import { A_PERSON, type ProcessWriting, THE_CLOCK, THE_RUN } from "../../writing.ts";

export const writing: ProcessWriting = {
  writes: [
    {
      activity: E8_2_1_1,
      writes: [{
        act: "create", record: ResearchSynthesis, one: "one for each round of looking outside, all under the same standing question",
        fields: {
          "question": { from: ["goal.statement", A_PERSON], says: "What is changing outside that could help or harm the way the business runs its systems" },
          "searches[].query": { from: ["connection.system", "configuration-item.name"], says: "What was searched for, starting from the systems and suppliers the business depends on" },
          "searches[].where": { from: [THE_RUN], says: "The address of the place it was searched" },
          "searches[].on": { from: [THE_CLOCK], says: "The day of the search" },
          "findings[].id": { from: [THE_RUN], says: "A short name for each change that was noticed" },
          "findings[].statement": { from: [THE_RUN, "connection.failure.blocks", "configuration-item.services"], says: "What is changing, whether it helps or harms, and which of the systems in use it would reach" },
          "findings[].confidence": { from: [THE_RUN], says: "How strongly it is held, lower when only a seller says so" },
          "findings[].supported_by": { from: [THE_RUN], says: "The pages it was read on" },
          "conclusion": { from: [THE_RUN], says: "What the business should take from this round, in plain words" },
          "limitations": { from: [THE_RUN], says: "Where nobody looked, and what could not be confirmed" },
          "status": { from: [THE_RUN], says: "Draft, until a person has read the round" },
        },
      }],
      inputs: [
        {
          record: Goal, enough: { fields: ["statement", "horizon"], says: "The goals say what the business is after and how far ahead it looks" },
          missing: { does: "wait", says: "Without a goal nobody can say whether a change outside helps or harms" },
          weak: { does: "go on", says: "A goal with no end in sight is read as reaching a year ahead, and the limits of the round say so" },
          changed: { does: "open again", says: "The same news is read again, because it can matter differently to a new goal" },
          takenBack: { does: "keep", says: "What was seen outside stays true whether or not the business still wants that goal" },
        },
        {
          record: Connection, enough: { fields: ["system", "failure.blocks"], says: "Each outside system is named, with the work that stops when it is not there" },
          missing: { does: "go on", says: "The business relies on no outside system yet, so the round looks at what it is likely to need first" },
          weak: { does: "go on", says: "News about a system is noted, and the finding says that nobody has written down what would stop without it" },
          changed: { does: "open again", says: "A system that now carries more of the work is searched for again" },
          takenBack: { does: "keep", says: "The round shows what was known while the system was in use, and the next one leaves it out" },
        },
        {
          record: ConfigurationItem, enough: { fields: ["name", "version", "services"], says: "What the business runs is listed with its version and what it holds up" },
          missing: { does: "go on", says: "The round covers suppliers and rules only, and its limits say that the systems were not listed" },
          weak: { does: "go on", says: "Where a version is unknown, the finding covers all versions and says it may not apply" },
          changed: { does: "keep", says: "A new version is looked at in the next round, and this one dates from before it" },
          takenBack: { does: "keep", says: "A finding about something no longer in use harms nobody, and it drops out of the next round" },
        },
      ],
      done: "A round is on record with what was searched and when, each change noticed with the page it was read on, and what the business should take from it",
      waits: [{ type: "technology-assessment", says: "When each change is likely to be felt, and the day it is next looked at" }],
    },
    {
      activity: E8_2_1_3,
      writes: [
        {
          act: "create", record: DecisionRecord, one: "one for the strategy as a whole, and a new one each time the founder changes course",
          fields: {
            "question": { from: [THE_RUN], says: "Which kinds of work move to software and agents first, and which are left as they are" },
            "options": { from: ["process.name", "goal.statement"], says: "The areas that could go first, each with the goal it would help" },
            "reasons[].claim": { from: ["process.measures.cycle_time_days", "constraints.must_not[].statement", A_PERSON], says: "Why these areas first, and what will not be handed to software whatever it would save" },
            "answer": { from: [A_PERSON], says: "The areas chosen, in order, and those left out" },
            "provenance.approved_by": { from: [A_PERSON], says: "The founder, or whoever may settle a strategy" },
            "provenance.approved_at": { from: [THE_CLOCK], says: "The day it was settled" },
            "status": { from: [THE_RUN], says: "Decided, from the day the founder settled it" },
          },
        },
        {
          act: "create", record: StrategicInitiative, one: "one for each area of work that is to be done in a new way, by software or by agents; moving from an old system to a new one is planned on its own",
          fields: {
            "name": { from: ["process.name"], says: "The area of work and what it moves to" },
            "serves": { from: ["goal.id"], says: "The goals this area was chosen for" },
            "owner": { from: ["process.owner", A_PERSON], says: "Who answers for the change in that area" },
            "milestones[].name": { from: [A_PERSON], says: "What will be true at the end of each stage" },
            "milestones[].due": { from: ["goal.due", A_PERSON], says: "The day each stage is to be reached, no later than the goal it is for" },
            "status": { from: [THE_RUN], says: "Proposed, until a person commits money and time to it" },
          },
        },
      ],
      inputs: [
        {
          record: Goal, enough: { fields: ["statement"], says: "At least one goal says in words what the business wants" },
          missing: { does: "ask", says: "The founder is asked what the business is after, since going digital is no aim in itself" },
          weak: { does: "ask", says: "The founder is asked to put the goal in words, since no area can be chosen to help something nobody has said" },
          changed: { does: "open again", says: "The founder is asked whether the same areas should still go first" },
          takenBack: { does: "open again", says: "An area chosen for that goal alone is put to the founder to be stopped or kept" },
        },
        {
          record: Process, enough: { fields: ["name", "owner", "steps[].by"], says: "The work of the business is written down with who does each step" },
          missing: { does: "go on", says: "A new business has no old ways to change, so the areas are taken from the work it is about to start" },
          weak: { does: "go on", says: "An area whose steps are not written down can be chosen, and its first stage is then to write them down" },
          changed: { does: "keep", says: "The strategy sets a direction for a year or more and does not turn on one changed step" },
          takenBack: { does: "open again", says: "Work the business has stopped doing needs no moving, so its area is taken off" },
        },
        {
          record: Constraints, enough: { fields: ["must_not[].statement", "must_not[].why"], says: "What the business will never do is written down with the reason" },
          missing: { does: "go on", says: "The strategy says that the founder has set no limits, and asks which work must stay with people" },
          weak: { does: "go on", says: "A limit with no reason is obeyed as it is written" },
          changed: { does: "open again", says: "Each chosen area is held against the new limit" },
          takenBack: { does: "open again", says: "An area that was left out because of that limit can be weighed again" },
        },
      ],
      done: "The founder has settled which areas go first, and each of them is an open piece of work with a goal, a name and dated stages",
      waits: [
        { type: "role-activity-diagram", says: "Whether each kind of work is done today by hand, by software or by an agent" },
        { type: "message-receipt", says: "Who has been told of the strategy and what it means for them" },
      ],
    },
    {
      activity: E8_2_1_4,
      writes: [{
        act: "modify", record: StrategicInitiative, while: ["active"], one: "one for each piece of IT work a person has committed to",
        fields: {
          "why": { from: ["goal.statement", A_PERSON], says: "What the work changes so that its goal becomes easier to reach, in words the goal's owner agrees with" },
          "milestones[].evidence_route": { from: ["goal.measures[].id", THE_RUN], says: "The record that will show, before the end, that the work is helping" },
          "updated": { from: [THE_CLOCK], says: "The day the goal's owner agreed" },
        },
      }],
      inputs: [
        {
          record: StrategicInitiative, enough: { fields: ["serves", "owner", "milestones[].name"], says: "The work names the goal it is for, who does it and its stages" },
          calls: { "status": "active" },
          missing: { does: "wait", says: "No IT work is planned, so there is nothing to tie to a goal" },
          weak: { does: "ask", says: "The founder is asked who answers for the work and what its stages are, since the proof of its help is tied to them" },
          changed: { does: "open again", says: "If the work takes another shape, the goal's owner is asked whether it still adds the same" },
          takenBack: { does: "open again", says: "The goal's owner is told that this help will not come" },
        },
        {
          record: Goal, enough: { fields: ["statement", "owner", "measures[].statement"], says: "The goal has an owner on the business side and says how its progress is seen" },
          missing: { does: "ask", says: "The work points at a goal that is not on record, so its owner is asked to write the goal down" },
          weak: { does: "ask", says: "The goal's owner is asked how progress would be seen, because otherwise no stage could prove any" },
          changed: { does: "open again", says: "What the work adds is put in terms of the new goal and agreed again" },
          takenBack: { does: "open again", says: "The sentence on what the work adds no longer holds, and the work needs another goal or an end" },
        },
      ],
      done: "Each piece of IT work says what it adds to its goal, the goal's owner has agreed to the words, and each stage points at the record that will prove it",
      waits: [
        { type: "unit-agreement", says: "Where IT's part ends, and what each part of the business will do differently for the plan to work" },
        { type: "strategic-initiative", says: "What the plan takes for granted, for which the record has no field" },
      ],
    },
    {
      activity: E8_2_1_6,
      writes: [
        {
          act: "create", record: DecisionRecord, one: "one for each piece of IT work that has come apart from the goal it was planned for",
          fields: {
            "question": { from: ["strategic-initiative.name", "goal.status"], says: "Whether to go on with this work, now that its goal is gone, has changed or is not being helped" },
            "options": { from: [THE_RUN], says: "Leave it as it is, point it at another goal, change the work, or stop it" },
            "reasons[].claim": { from: ["strategic-initiative.milestones[].status", "goal.status", "metric-reading.value"], says: "The stages that were missed, what became of the goal and which way its figure is going" },
            "assigned_to": { from: ["goal.owner", "strategic-initiative.owner"], says: "Who is asked first: the owner of the goal, or whoever does the work when the goal is gone" },
            "answer": { from: [A_PERSON], says: "Which of the four was chosen, and for what goal" },
            "provenance.approved_by": { from: [A_PERSON], says: "The person who chose" },
            "provenance.approved_at": { from: [THE_CLOCK], says: "When that person chose" },
            "status": { from: [THE_RUN], says: "Decided, when the answer is in" },
          },
        },
        {
          act: "modify", record: StrategicInitiative, while: ["active"], one: "the piece of work that was decided on",
          onlyIf: "the person chose to point the work at another goal or to stop it",
          fields: {
            "serves": { from: ["goal.id", A_PERSON], says: "The goals it is for from now on, left as they were where the work is stopped" },
            "status": { from: ["strategic-initiative.status", A_PERSON], says: "Dropped where the work is stopped, and otherwise as it stood" },
            "updated": { from: [THE_CLOCK], says: "The day the work was turned to its new goal or ended" },
          },
        },
      ],
      inputs: [
        {
          record: StrategicInitiative, enough: { fields: ["serves", "owner", "milestones[].status"], says: "The work names its goal and who does it, and says how each stage stands" },
          calls: { "status": "active", "milestones[].status": "missed" },
          missing: { does: "wait", says: "With no IT work under way nothing can have drifted from its goal" },
          weak: { does: "ask", says: "Whoever does the work is asked how far each stage has come before anyone judges it" },
          changed: { does: "open again", says: "A stage that has since been reached can make the question fall away" },
          takenBack: { does: "keep", says: "The choice explains why the work ended, so it is kept" },
        },
        {
          record: Goal, enough: { fields: ["status", "owner"], says: "The goal says whether it is still being pursued and by whom" },
          calls: { "status": "dropped" },
          missing: { does: "go on", says: "Work whose goal can't be found is itself what has to be decided about" },
          weak: { does: "go on", says: "A goal that does not say where it stands is taken to be still wanted, and the reasons say that this is a guess" },
          changed: { does: "open again", says: "The work under it is compared with the goal as it now reads" },
          takenBack: { does: "open again", says: "Every piece of work that served it gets a question of its own" },
        },
        {
          record: MetricReading, enough: { fields: ["metric", "as_of", "value"], says: "There is a dated figure for what the goal is measured by" },
          missing: { does: "go on", says: "Nothing has been measured yet, so the reasons rest on the stages reached and missed" },
          weak: { does: "go on", says: "A figure with no date is left out of the reasons, because no direction can be read from it" },
          changed: { does: "keep", says: "A later figure belongs to the next look, and the choice was made on this one" },
          takenBack: { does: "open again", says: "If the figure that spoke against the work was wrong, the person who chose is asked again" },
        },
      ],
      done: "Every piece of IT work either still serves a goal that stands or has an answer from a person on what becomes of it, and the work itself shows that answer",
    },
  ],
  left: [
    {
      activity: E8_2_1_2, because: "no record type yet", type: "technology-assessment",
      says: "Its own result is the call on each technology being watched: leave it, study it, try it or rely on it, with the reason and the day the call was made. A choice on record is settled once and such a call moves from round to round, and no record can hold a technology the business does not run yet",
    },
  ],
};
