// What the activities of 8.1.2 that write no record today are to write (../../writing.ts).
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { ProductCapability } from "../../../../records/types/product-capability.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { Vision } from "../../../../records/types/vision.record.ts";
import { E8_1_2_1, E8_1_2_2, E8_1_2_3 } from "../../handles.ts";
import { A_PERSON, type ProcessWriting, THE_RUN } from "../../writing.ts";

export const writing: ProcessWriting = {
  writes: [
    {
      activity: E8_1_2_1,
      writes: [{
        act: "create", record: Requirement, one: "one for each thing the business as a whole needs its systems to let it do, today or for a goal it has set",
        fields: {
          "statement": { from: ["goal.statement", "goal.end_state", "product-capability.summary", "service.description", A_PERSON], says: "What the systems must let the business do, said so that someone could check it, such as taking a booking while the founder is asleep" },
          "derives_from": { from: ["goal.id"], says: "The goals that make the need worth meeting" },
          "constrains": { from: [THE_RUN], says: "The IT function, and any other function whose work has to change to meet the need" },
          "verified_by.kind": { from: [THE_RUN], says: "Whether a check run by the business, a piece of evidence or a person's word shows that the need is met" },
          "owner": { from: [A_PERSON], says: "The one person who answers for the need and may change or drop it" },
          "status": { from: [THE_RUN], says: "Active from the day it is written, as a need holds until somebody deletes it" },
        },
      }],
      inputs: [
        {
          record: Goal, enough: { fields: ["statement", "end_state"], says: "The goal is one the founder stands behind, and it says what is to be true once it is reached" }, calls: { "status": "active" },
          missing: { does: "ask", says: "Strategy is asked for a goal, because a need for systems that serves no goal can't be told from a wish" },
          weak: { does: "go on", says: "The needs are drawn from the one sentence of the goal, and their owner says whether they would bring about what was meant" },
          changed: { does: "open again", says: "The needs drawn from that goal are read against its new wording" },
          takenBack: { does: "open again", says: "Each need that served only that goal is put to its owner, who keeps it for another goal or deletes it" },
        },
        {
          record: ProductCapability, enough: { fields: ["summary", "status"], says: "Each thing the product does is described, and marked as live or still being built" },
          missing: { does: "go on", says: "There is no product to run yet, so the needs cover only the business's own work" },
          weak: { does: "go on", says: "A capability with no description is left out of the needs, and its owner is told so" },
          changed: { does: "open again", says: "What the systems must do to keep that part of the product running is worked through again" },
          takenBack: { does: "open again", says: "Needs that came only from that part of the product are offered for deletion" },
        },
        {
          record: Service, enough: { fields: ["name", "description"], says: "Each service in use says what it does for people" },
          missing: { does: "go on", says: "Nothing is in use yet, so every need is written as one that is still to be met" },
          weak: { does: "go on", says: "A service that doesn't say what it does is not counted as meeting any need" },
          changed: { does: "open again", says: "Someone looks again at whether the changed service still leaves a need unmet" },
          takenBack: { does: "open again", says: "Whatever people did with the withdrawn service is written as a need, if it is still work they have to do" },
        },
      ],
      done: "Each active goal has the needs it puts on the systems written down with an owner, or a stated reason that it puts none on them",
      waits: [{ type: "it-customer-need", says: "Which team or role is asking, and what an unmet need costs the business, have no place on a requirement" }],
    },
    {
      activity: E8_1_2_3,
      writes: [{
        act: "create", record: Goal, one: "one for each lasting aim the business sets for its systems, usually one or two",
        fields: {
          "statement": { from: ["vision.statement", "requirement.statement", A_PERSON], says: "The aim for the systems in one sentence" },
          "kind": { from: [THE_RUN], says: "A goal of one function, here IT, so it is never mistaken for the vision of the whole business" },
          "status": { from: [THE_RUN], says: "Proposed, as only a person makes a goal active" },
          "end_state": { from: ["vision.end_state", A_PERSON], says: "What will be true of the systems and of the people who work with them when the aim is reached" },
          "horizon": { from: ["vision.horizon", A_PERSON], says: "The year to reach it by, no later than the vision it serves" },
          "parent": { from: ["requirement.derives_from"], says: "The business goal that most of the needs behind this aim come from" },
          "why": { from: ["requirement.statement", "configuration-item.support_ends"], says: "The needs that today's systems can't meet, which is the reason to aim for something else" },
          "measures[].id": { from: [THE_RUN], says: "A short name for each sign of progress" },
          "measures[].statement": { from: ["requirement.statement"], says: "A sign that would show the aim getting closer, such as hours of retyping left each week" },
          "measures[].target": { from: [A_PERSON], says: "How far that sign has to move before the aim counts as reached" },
          "owner": { from: [A_PERSON], says: "The person who answers for the direction the systems take" },
        },
      }],
      inputs: [
        {
          record: Vision, enough: { fields: ["statement", "end_state"], says: "The business has said where it means to be" },
          missing: { does: "ask", says: "Strategy is asked for the vision, because an aim for the systems has nothing to point at without one" },
          weak: { does: "go on", says: "The founder says what the end looks like for the systems, since the vision gives only its one sentence" },
          changed: { does: "open again", says: "The aim is held against the new vision, and its year is set again if it now comes too late" },
          takenBack: { does: "open again", says: "A person says whether the aim still makes sense for the business as it is" },
        },
        {
          record: Requirement, enough: { fields: ["statement", "derives_from"], says: "Each need is stated and traces back to a goal" },
          missing: { does: "wait", says: "An aim set before anybody knows what the business needs from its systems would be a guess" },
          weak: { does: "wait", says: "A vague need can't be turned into a sign of progress, so its owner words it first" },
          changed: { does: "open again", says: "The reasons for the aim and its signs of progress are read against the reworded need" },
          takenBack: { does: "open again", says: "That need comes out of the reasons, and an aim left with no reason goes back to its owner" },
        },
        {
          record: ConfigurationItem, enough: { fields: ["name", "kind"], says: "The systems in use are listed by name and sort" },
          missing: { does: "go on", says: "The aim is written for a business starting from nothing, and says that there is no old system in the way" },
          weak: { does: "go on", says: "Systems that nobody has described are named in the reasons as unknown" },
          changed: { does: "keep", says: "A single system coming or going doesn't move an aim that lies years ahead" },
          takenBack: { does: "keep", says: "The aim says where to go, and it holds whichever system is dropped on the way" },
        },
      ],
      done: "A person can read in one place what the systems should be like, by which year, and the signs that would show it",
    },
  ],
  left: [
    {
      activity: E8_1_2_2, because: "worked out from other records",
      says: "The picture of today's systems is put together each time somebody looks, from the list of systems, what is paid for each, what has failed and which source is trusted. Whoever keeps that list corrects an entry, so this activity would only be copying it",
    },
  ],
};
