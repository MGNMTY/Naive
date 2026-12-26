// What the activities of 8.1.3 that write no record today are to write (../../writing.ts).
import { Goal } from "../../../../records/types/goal.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { E8_1_3_3, E8_1_3_4, E8_1_3_5 } from "../../handles.ts";
import { A_PERSON, type ProcessWriting, THE_CLOCK, THE_RUN } from "../../writing.ts";

export const writing: ProcessWriting = {
  writes: [
    {
      activity: E8_1_3_3,
      writes: [{
        act: "create", record: Metric, one: "one for each figure the business judges its IT as a whole by, cost among them, three to five in all. Figures about a single service are set elsewhere",
        fields: {
          "name": { from: [THE_RUN], says: "What people call the figure, such as hours down in a month" },
          "status": { from: [THE_RUN], says: "Proposed, until a person agrees that this figure is worth watching" },
          "information_need": { from: ["goal.statement", A_PERSON], says: "The question the figure answers, such as whether the systems cost more than they give back" },
          "kind": { from: [THE_RUN], says: "Counted directly, worked out from other counts, or read against a target" },
          "entity": { from: [THE_RUN], says: "The IT function, as every one of these figures covers all of its services at once" },
          "attribute": { from: [THE_RUN], says: "The one property that is measured, such as what IT costs beside what the business earns, or time down across all services" },
          "measurement_function": { from: ["service.operating_schedule", "spend-register.cadence", THE_RUN], says: "The sum in words, exact enough that two people would get the same figure, with the hours and the bills it counts" },
          "unit": { from: [THE_RUN, "spend-register.currency"], says: "Hours, percent, a count, or the currency the bills are in" },
          "frequency": { from: [A_PERSON], says: "How often it is read, which is no more often than somebody would act on it" },
          "sources": { from: [THE_RUN], says: "Where the figure is read from, such as the incident list or the spending list" },
          "target.value": { from: ["goal.measures", A_PERSON], says: "The figure to reach, taken from the goal when the goal already names one" },
          "target.direction": { from: [THE_RUN], says: "Whether up, down or steady is the good way for it to go" },
          "decision_criteria": { from: [A_PERSON], says: "The reading that would make the business do something else. A figure that would change nothing is dropped" },
          "goal": { from: ["goal.id"], says: "The goal the figure helps to judge" },
          "owner": { from: [A_PERSON], says: "The person who reads the figure and answers for what it means" },
          "defined_on": { from: [THE_CLOCK], says: "The day the sum was settled, so that older readings are never compared by mistake" },
        },
      }],
      inputs: [
        {
          record: Service, enough: { fields: ["name", "operating_schedule.days"], says: "The services are listed with the days they are kept up" },
          missing: { does: "wait", says: "Until the business runs a service there is no IT whose performance could be judged" },
          weak: { does: "go on", says: "Time down is counted around the clock for a service with no hours, and the sum says so" },
          changed: { does: "keep", says: "One service with other hours moves the next reading, and the question the figure answers stays the same" },
          takenBack: { does: "keep", says: "The figures cover all services together, so they go on without the one that was withdrawn" },
        },
        {
          record: Goal, enough: { fields: ["statement", "measures[].statement"], says: "The goal says how anyone would know that it was reached" },
          missing: { does: "ask", says: "Strategy is asked which goal the systems serve, because a figure is chosen for the goal it helps to judge" },
          weak: { does: "go on", says: "The question behind the figure is taken from the goal's sentence, and the owner is asked for the target" },
          changed: { does: "open again", says: "The target and the question are held against what the goal now says" },
          takenBack: { does: "open again", says: "The figure needs another goal to serve, or it is no longer worth reading" },
        },
        {
          record: SpendRegister, enough: { fields: ["amount", "currency", "cadence"], says: "Each bill has its amount, currency and how often it comes" },
          missing: { does: "go on", says: "No figure about cost is defined, and the ones about time and faults are" },
          weak: { does: "go on", says: "A cost figure is defined, and its sum says which bills it has to leave out" },
          changed: { does: "keep", says: "A different bill moves the reading and leaves the way it is worked out as it was" },
          takenBack: { does: "keep", says: "A bill that was entered by mistake changes the next reading and not the definition" },
        },
      ],
      done: "Each figure can be worked out from its own description by someone who has never seen it, and says what reading would make the business act",
    },
  ],
  left: [
    {
      activity: E8_1_3_4, because: "no record type yet", type: "internal-message",
      says: "What it makes is the words written for one group of the business's own people: the worry they answer, what is offered and what to do next. The messages the business keeps today are for customers and the press, and neither has room for these",
    },
    {
      activity: E8_1_3_5, because: "no record type yet", type: "employee-communication",
      says: "What it makes is a plan of which service is made known to which group, through which channel and on which day. Every plan of that sort kept today is for winning customers and not for reaching the business's own people",
    },
  ],
};
