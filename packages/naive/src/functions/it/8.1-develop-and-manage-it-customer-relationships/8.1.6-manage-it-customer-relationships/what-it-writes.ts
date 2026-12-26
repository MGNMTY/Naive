// What the activities of 8.1.6 that write no record today are to write (../../writing.ts).
import { Artifact } from "../../../../records/types/artifact.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { ServiceRequest } from "../../../../records/types/service-request.record.ts";
import { StrategicInitiative } from "../../../../records/types/strategic-initiative.record.ts";
import { E8_1_6_1, E8_1_6_2, E8_1_6_3, E8_1_6_4, E8_1_6_5 } from "../../handles.ts";
import { A_PERSON, type ProcessWriting, THE_CLOCK, THE_RUN } from "../../writing.ts";

export const writing: ProcessWriting = {
  writes: [
    {
      activity: E8_1_6_1,
      writes: [{
        act: "ask", record: Process, one: "one for the standing talk between IT and the groups that use it, about what they plan and what gets in their way. Calls for help, and how a problem is passed up, are described on their own",
        fields: {
          "name": { from: [THE_RUN], says: "What the arrangement is called, such as the monthly talk with IT" },
          "purpose": { from: [A_PERSON], says: "What the contact between the groups and IT is for, and what it must not turn into" },
          "owner": { from: ["service.owner", A_PERSON], says: "The one person or role on the IT side who keeps it going" },
          "trigger": { from: ["service-request.requested_by", A_PERSON], says: "How often the two sides talk, more often with a group that asks a lot, and what sets off a talk in between" },
          "customers": { from: ["service.user_groups"], says: "The groups it is for" },
          "steps[].id": { from: [THE_RUN], says: "A short name for each part of the talk" },
          "steps[].do": { from: ["service-request.waiting_on", A_PERSON], says: "What is gone through, in order: what the group plans, what holds up its work and what IT promised last time. A new idea is written down as a need, and a fault goes the way every call for help goes" },
          "steps[].by": { from: [A_PERSON], says: "The role that takes that step" },
          "status": { from: [THE_RUN], says: "Draft, until its owner puts it to use" },
        },
      }],
      inputs: [
        {
          record: Service, enough: { fields: ["user_groups", "owner"], says: "Each service says which groups depend on it and who answers for it" },
          missing: { does: "wait", says: "Until one service is listed there is no group for IT to keep in touch with" },
          weak: { does: "wait", says: "While nobody but the person who runs the systems is known to use them, there are no two sides to bring together" },
          changed: { does: "open again", says: "A group that starts to use a service is given its place in the talks" },
          takenBack: { does: "open again", says: "The arrangement is offered again without the groups that used only that service" },
        },
        {
          record: ServiceRequest, enough: { fields: ["requested_by", "service"], says: "Past requests show who asked and about which service" },
          missing: { does: "go on", says: "Nobody has asked for anything yet, so a person says how often each group should be spoken to" },
          weak: { does: "go on", says: "A request that names nobody says nothing about which group needs more attention, so it is passed over" },
          changed: { does: "keep", says: "How often a group is spoken to doesn't hang on one corrected request" },
          takenBack: { does: "keep", says: "The rhythm was set by a person and holds until a person changes it" },
        },
      ],
      done: "A written procedure has been asked for that says when IT and each group talk, what they go through and who keeps it going",
      waits: [{ type: "unit-agreement", says: "Which person speaks for each group, and which person speaks to it for IT" }],
    },
    {
      activity: E8_1_6_2,
      writes: [{
        act: "create", record: Requirement, one: "one for each thing a group's own aims will ask of the business's systems",
        fields: {
          "statement": { from: ["goal.statement", "strategic-initiative.name"], says: "What must be true of the systems for the group to reach its aim, in one sentence" },
          "derives_from": { from: ["goal.id"], says: "The group's aims, or the measures of them, that ask for it" },
          "constrains": { from: [THE_RUN], says: "The IT function, and any other function that has to act for it to hold" },
          "owner": { from: ["goal.owner", A_PERSON], says: "The person who leads the group, or whoever that person names" },
        },
      }],
      inputs: [
        {
          record: Goal, enough: { fields: ["statement", "owner", "measures[].statement"], says: "The aim belongs to one group, somebody answers for it and it says how anyone would know it was reached" }, calls: { "kind": "function" },
          missing: { does: "ask", says: "Whoever leads the group is asked what the group means to reach" },
          weak: { does: "ask", says: "Its owner is asked how the group will judge that it got there, because a wish asks nothing definite of a system" },
          changed: { does: "open again", says: "What the group needs from the systems is read again from the new wording of its aim" },
          takenBack: { does: "open again", says: "Each requirement that came only from that aim is put to its owner to be dropped" },
        },
        {
          record: StrategicInitiative, enough: { fields: ["serves", "why"], says: "The work the group has in hand names the aim it is for and what it will change" },
          missing: { does: "go on", says: "The group has no work under way, so its needs are read from its aims alone" },
          weak: { does: "go on", says: "Work that names no aim is left aside, and its owner is told that nothing was read from it" },
          changed: { does: "open again", says: "Work that has taken another direction can need other systems" },
          takenBack: { does: "open again", says: "What only that work needed is looked at again, and what the aim needs anyway stays" },
        },
      ],
      done: "For each aim of a group that uses IT there is at least one requirement that points at it, or its owner has said that it asks nothing of the systems",
      waits: [{ type: "requirement", says: "The day each thing is needed, since a requirement can name only the phase of the business it must hold by" }],
    },
    {
      activity: E8_1_6_4,
      writes: [{
        act: "create", record: Artifact, one: "one for each edition of the briefing that goes out, once somebody besides the founder is there to read it",
        fields: {
          "kind": { from: [THE_RUN], says: "A page or a short document" },
          "title": { from: [THE_RUN], says: "What the briefing is called, with the month it was made" },
          "function": { from: [THE_RUN], says: "The IT function" },
          "audience": { from: ["service.user_groups"], says: "The team and the employees, and never people outside the business" },
          "built_from[].record": { from: ["service.id", "goal.id", "project.id"], says: "Each service, goal and project the briefing speaks of" },
          "built_from[].sha256": { from: [THE_RUN], says: "The exact version of each that was read, so that an outdated briefing can be spotted" },
          "built_at": { from: [THE_CLOCK], says: "When it was put together" },
          "approved_by": { from: [A_PERSON], says: "Who read it before the team did" },
          "published": { from: [A_PERSON], says: "Yes, once that person has let it go out" },
        },
      }],
      inputs: [
        {
          record: Service, enough: { fields: ["description", "support"], says: "Each service says what it lets people do and where to go with a question about it" },
          missing: { does: "wait", says: "With no service on the list there is no help to tell anybody about" },
          weak: { does: "go on", says: "For a service that says nothing on how to get help, readers are given the name of whoever answers for it" },
          changed: { does: "open again", says: "The next edition says what is different about the service" },
          takenBack: { does: "open again", says: "A new edition tells its users that the service is gone and what to use in its place" },
        },
        {
          record: Goal, enough: { fields: ["statement", "parent"], says: "An aim of IT has been agreed and names the larger goal it serves" }, calls: { "kind": "function", "status": "active" },
          missing: { does: "go on", says: "The briefing keeps to what people can have today, and says that IT has set no aims yet" },
          weak: { does: "go on", says: "An aim that names no larger goal is told as it stands, with no claim about what it adds" },
          changed: { does: "open again", says: "The part on what IT is trying to do is written afresh for the next edition" },
          takenBack: { does: "keep", says: "The edition that went out shows what the team was told that day" },
        },
        {
          record: Project, enough: { fields: ["purpose", "milestones[].due"], says: "A project under way says what the business gets from it and on which dates" }, calls: { "status": "active" },
          missing: { does: "go on", says: "The briefing says that nothing new is planned for now" },
          weak: { does: "go on", says: "A project with no date is named as coming, and no day is promised" },
          changed: { does: "open again", says: "People who may have planned around the old date are given the new one" },
          takenBack: { does: "open again", says: "Readers are told that what was announced will not come" },
        },
      ],
      done: "A briefing a person has approved is out to the team, and each service, goal and project in it can be opened from it",
      waits: [{ type: "message-receipt", says: "Which people the briefing reached, by what route and on which day" }],
    },
    {
      activity: E8_1_6_5,
      writes: [{
        act: "modify", record: Requirement, one: "one for each requirement on the register that bears on the business's systems",
        fields: {
          "must_hold_by": { from: ["goal.horizon", A_PERSON], says: "The phase of the business by which it has to hold, so that what is needed at scale does not crowd out what is needed now" },
          "weight": { from: ["requirement.derives_from", "goal.measures[].target", A_PERSON], says: "How much it counts against the other requirements, judged by the goal it goes back to" },
          "verified_by.kind": { from: ["requirement.statement", THE_RUN], says: "Whether a check run by code, a piece of evidence or a person will settle that it is met. What its writer already said stays as it is" },
          "verified_by.ref": { from: ["configuration-item.id", A_PERSON], says: "Which check, which evidence or which person" },
          "updated": { from: [THE_CLOCK], says: "The day it was last gone over" },
        },
      }],
      inputs: [
        {
          record: Requirement, enough: { fields: ["statement", "derives_from", "owner"], says: "It says what must hold, which goal it goes back to and who may change it" },
          missing: { does: "wait", says: "Nobody has said what the systems must do yet, so there is nothing to rank or to date" },
          weak: { does: "wait", says: "A requirement that goes back to no goal can't be weighed, and its owner is to name the goal or drop it" },
          changed: { does: "open again", says: "A reworded requirement is ranked again, and the way to test it is chosen again" },
          takenBack: { does: "open again", says: "It leaves the order, and those that were ranked below it are looked at once more" },
        },
        {
          record: Goal, enough: { fields: ["horizon", "measures[].target"], says: "The goal says how far off it is and what figure it aims for" },
          missing: { does: "wait", says: "The weight of a requirement comes from its goal, and without one all of them would count the same" },
          weak: { does: "go on", says: "The person who owns the requirement sets the phase and the weight by judgment" },
          changed: { does: "open again", says: "A goal that is wanted sooner pulls forward the requirements under it" },
          takenBack: { does: "open again", says: "Its requirements lose their weight until their owners tie them to another goal" },
        },
        {
          record: ConfigurationItem, enough: { fields: ["services", "capacity_limit.value"], says: "The systems in use say what they hold up and how much they can carry" },
          missing: { does: "go on", says: "No system is listed, so each requirement is tested by a person until there is one to run a check on" },
          weak: { does: "go on", says: "A system with no known limit is not counted as meeting any requirement about size" },
          changed: { does: "open again", says: "The check that rested on that system is read again, because the system may now fail it" },
          takenBack: { does: "open again", says: "A requirement that was tested on that system is given another way to be tested" },
        },
      ],
      done: "Each requirement that bears on the systems has a phase, a weight and a named way to tell that it is met",
      waits: [
        { type: "it-customer-need", says: "Whether a need is about what a system does, how well it runs, its equipment or its data" },
        { type: "requirement", says: "Which system or service is to meet each requirement" },
        { type: "requirement", says: "The delivery date inside a phase, and what the requirement takes for granted, for which there are no fields yet" },
      ],
    },
  ],
  left: [
    {
      activity: E8_1_6_3, because: "no record type yet", type: "goal-fit",
      says: "What it finds out is how well each service fits the work a group really does, and no record holds that judgment. Where people work around a system has no record either, and would belong with a drawing of the work as it is done",
    },
  ],
};
