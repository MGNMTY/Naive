// What the activities of 8.7.1 that write no record today are to write (../../writing.ts).
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { E8_7_1_1, E8_7_1_2, E8_7_1_3, E8_7_1_4, E8_7_1_5 } from "../../handles.ts";
import { A_PERSON, type ProcessWriting, THE_CLOCK, THE_RUN } from "../../writing.ts";

export const writing: ProcessWriting = {
  writes: [
    {
      activity: E8_7_1_3,
      writes: [{
        act: "ask", record: Process, one: "one for each service, or one for several that are handed out in the same way, on how it gets to the person who needs it and how it is taken away when they no longer do; faults and calls for help are described on their own",
        fields: {
          "name": { from: [THE_RUN], says: "What the way of delivering that service is called, such as setting up email for a new person" },
          "purpose": { from: ["service.description"], says: "What the people who use the service get when it is followed" },
          "owner": { from: ["team-plan.roles[].id", A_PERSON], says: "The one role that answers for it" },
          "trigger": { from: [THE_RUN], says: "What starts it: somebody needs the service and does not have it, or has it and no longer needs it" },
          "customers[]": { from: ["service.users"], says: "The people who are waiting to use the service" },
          "steps[].do": { from: ["service.connections", A_PERSON], says: "Each step in order, naming the outside tool it is done in where there is one" },
          "steps[].by": { from: ["team-plan.roles[].id", "team-plan.roles[].occupant"], says: "The role that does the step, whether an agent or a person holds it" },
          "steps[].control_point": { from: ["decision-rights.classes[].level"], says: "True for a step where a person has to say yes before the work goes on" },
          "status": { from: [THE_RUN], says: "Draft, until the function that keeps the business's processes puts it in use" },
        },
      }],
      inputs: [
        {
          record: Service, enough: { fields: ["name", "description", "kind"], says: "Each service says what it does and whether it is for customers, for the team or for another service" },
          missing: { does: "wait", says: "A way of delivering services can't be designed before there is a service to deliver" },
          weak: { does: "go on", says: "A service with no kind is delivered in the same way as one for the team, and the steps say that this was assumed" },
          changed: { does: "open again", says: "The steps are read again when a service begins to run on another outside tool" },
          takenBack: { does: "open again", says: "The way of delivering the withdrawn service is put forward to be ended" },
        },
        {
          record: TeamPlan, enough: { fields: ["roles[].id", "roles[].occupant"], says: "The plan lists the roles there are and whether an agent or a person holds each" },
          missing: { does: "go on", says: "Every step is given to the founder, and the request says that no other role was known" },
          weak: { does: "go on", says: "A role with nobody in it gets no step, and the founder holds that step for now" },
          changed: { does: "open again", says: "Steps held by a role that has changed hands or gone are given out again" },
          takenBack: { does: "open again", says: "The steps go back to the founder until there is a plan again" },
        },
        {
          record: DecisionRights, enough: { fields: ["classes[].level"], says: "For each sort of decision it says whether an agent may settle it or a person must" },
          missing: { does: "go on", says: "Each step that costs money or opens access is marked as needing a person's yes" },
          weak: { does: "go on", says: "A sort of decision with no level counts as one only a person makes" },
          changed: { does: "open again", says: "The steps where work stops for a person's yes are marked again" },
          takenBack: { does: "open again", says: "The stops for a person's yes go back to every step that costs money or opens access" },
        },
      ],
      done: "Every service in use has a process asked for that says how it reaches the people who need it, with a role on every step and the places where a person says yes",
      waits: [{ type: "service-limit", says: "The standing weak spots in how services are delivered, such as aging software or a skill nobody has" }],
    },
    {
      activity: E8_7_1_4,
      writes: [{
        act: "create", record: DecisionRecord, one: "one for each group of services that can share the same answer to where they run and where the work on them is done",
        fields: {
          "question": { from: ["service.name"], says: "Where these services and their data should sit, and which of the work on them is done on the spot, from afar or by an outside firm" },
          "status": { from: [A_PERSON], says: "Open until a person picks the place, then decided" },
          "decides.record": { from: [THE_RUN], says: "The service record, since that is what the place is chosen for" },
          "candidates[].label": { from: ["configuration-item.region", THE_RUN], says: "Each place that could be used, with the one in use today among them" },
          "candidates[].why": { from: ["service.users", "configuration-item.region"], says: "What speaks for the place, such as being near the people who use the service" },
          "candidates[].proposed_by.kind": { from: [THE_RUN], says: "Whether an agent or a person put the place forward" },
          "reasons[].claim": { from: ["obligation.basis", "service.users"], says: "One point on speed, price or law, and which place it favors" },
          "reasons[].kind": { from: [THE_RUN], says: "Whether the point is for a place, against it or background" },
          "answer": { from: [A_PERSON], says: "The place chosen for the services and for each sort of work on them" },
          "provenance.approved_by": { from: [A_PERSON], says: "Who chose the place" },
          "provenance.approved_at": { from: [THE_CLOCK], says: "The day the place was chosen" },
          "door": { from: ["configuration-item.data_class", A_PERSON], says: "Whether moving later would be easy or hard, which turns on how sensitive the data is and how much of it has to move" },
        },
      }],
      inputs: [
        {
          record: Service, enough: { fields: ["name", "users"], says: "Each service names the people who depend on it" },
          missing: { does: "wait", says: "There is no place to choose for a service that nobody has listed" },
          weak: { does: "wait", says: "The nearest place can't be known until the service says who uses it" },
          changed: { does: "open again", says: "New users in another part of the world raise the question of place again" },
          takenBack: { does: "keep", says: "The choice of place stays as what was decided that day, though the service it was for is gone" },
        },
        {
          record: ConfigurationItem, enough: { fields: ["region", "data_class"], says: "Each system says where it runs and how sensitive its data is" },
          missing: { does: "go on", says: "Nothing runs anywhere yet, so the places are compared without one in use today" },
          weak: { does: "go on", says: "A system with no known place is named in the reasons as one whose data could be anywhere" },
          changed: { does: "open again", says: "A system that has moved, or now holds more sensitive data, is held against the chosen place again" },
          takenBack: { does: "keep", says: "The place was chosen with that system in mind, and the reasons go on saying so" },
        },
        {
          record: Obligation, enough: { fields: ["title", "basis"], says: "Each duty cites the law or contract it comes from" },
          missing: { does: "go on", says: "The reasons say that no limit on where data may be kept was on record" },
          weak: { does: "ask", says: "The risk and compliance function is asked which law or contract the duty comes from, since that can rule a place out" },
          changed: { does: "open again", says: "A changed law can rule out a place that was fine before" },
          takenBack: { does: "open again", says: "A place that only this duty ruled out can be weighed again" },
        },
      ],
      done: "Every service in use is covered by a decision that says where it runs and where the work on it is done, picked by a named person",
    },
    {
      activity: E8_7_1_5,
      writes: [{
        act: "create", record: DecisionRecord, one: "one for each service in the catalog that could be run from day to day either here or by somebody outside; whether to make or buy new software is settled with the need for it",
        fields: {
          "question": { from: ["service.name"], says: "Who should run this service from day to day: the business itself or somebody outside" },
          "status": { from: [A_PERSON], says: "Open while the sources are being compared, and decided once a person has picked one" },
          "decides.record": { from: [THE_RUN], says: "The service record, whose supplier follows from the answer" },
          "candidates[].label": { from: ["supplier.name", "team-plan.roles[].id", THE_RUN], says: "Each source: do it in house, give it to an agent, hire a contractor or let a supplier run it" },
          "candidates[].why": { from: ["supplier.supplies", "spend-register.amount"], says: "What the source is good for and what it would cost in a year" },
          "candidates[].proposed_by.kind": { from: [THE_RUN], says: "Whether the source was put forward by an agent or by somebody on the team" },
          "reasons[].claim": { from: ["supplier.single_source", "spend-register.amount", "team-plan.roles[].status"], says: "One point on cost, on whether the work can be done at all, or on how hard the source would be to leave" },
          "reasons[].kind": { from: [THE_RUN], says: "Whether the point is a pro, a con or only context" },
          "answer": { from: [A_PERSON], says: "The source picked for the service" },
          "provenance.approved_by": { from: [A_PERSON], says: "Who picked the source" },
          "provenance.approved_at": { from: [THE_CLOCK], says: "The day the source was picked" },
          "door": { from: ["supplier.single_source", A_PERSON], says: "One-way when no second source could take over, two-way when one could" },
          "outcomes[].projected": { from: [A_PERSON], says: "What the first months should show if the source was the right one" },
          "outcomes[].by": { from: [THE_CLOCK], says: "The day to look back at the source, before a yearly payment comes round" },
        },
      }],
      inputs: [
        {
          record: Service, enough: { fields: ["name", "description"], says: "The service says what it does, and names its supplier if it is bought today" },
          missing: { does: "wait", says: "Sources are compared for a service, so one has to be listed first" },
          weak: { does: "wait", says: "Two sources can't be compared when it isn't written down what they would have to do" },
          changed: { does: "open again", says: "The sources are compared again when the service has to do something it did not do before" },
          takenBack: { does: "keep", says: "The comparison stays as the reason the source was picked at the time" },
        },
        {
          record: SpendRegister, enough: { fields: ["vendor", "purpose", "amount", "cadence"], says: "Each line says who is paid, for what and how much" },
          missing: { does: "go on", says: "The cost of each source rests on listed prices alone, and the reasons say that nothing is being paid today" },
          weak: { does: "ask", says: "Finance is asked for the amount on the line, since the cost of staying as things are depends on it" },
          changed: { does: "open again", says: "A price rise from the source in use puts the other sources back on the table" },
          takenBack: { does: "keep", says: "The cost shown was the one known when the source was picked" },
        },
        {
          record: TeamPlan, enough: { fields: ["roles[].id", "roles[].status"], says: "It says which roles are filled, so doing the work in house can be judged" },
          missing: { does: "go on", says: "Doing it in house means the founder does it, and the candidate says so" },
          weak: { does: "go on", says: "A role that isn't yet filled counts as a cost of doing the work in house" },
          changed: { does: "open again", says: "A new hire or agent able to run the service makes doing it in house worth another look" },
          takenBack: { does: "keep", says: "The case for or against doing it in house was made with the team as it stood" },
        },
        {
          record: Supplier, enough: { fields: ["name", "supplies"], says: "Each supplier says what it may supply" },
          missing: { does: "go on", says: "Outside sources are named from the market, and the candidate says that none has been approved yet" },
          weak: { does: "go on", says: "A supplier that does not say what it supplies is left out of the comparison and named in the reasons" },
          changed: { does: "open again", says: "A picked supplier that is suspended, or has become the only one, reopens the choice" },
          takenBack: { does: "open again", says: "The service needs another source when the one picked is no longer a supplier" },
        },
      ],
      done: "Each service that could be run here or outside has a source picked by a named person, with the cost and the points for and against each one written down",
      waits: [{ type: "ranking", says: "What the sources are scored on, how much each point counts and the score each source got" }],
    },
  ],
  left: [
    {
      activity: E8_7_1_2, because: "worked out from other records",
      says: "The portfolio is the list of services as their own entries describe them, with who each is for and whether it is planned, running or ended; its yearly cost adds up spend lines, and the changes lined up are the open change requests",
    },
    {
      activity: E8_7_1_1, because: "no record type yet", type: "goal-fit",
      says: "The result is a judgment of how far each IT service serves the business's goals and where the two do not match, and no record joins a service to a goal today",
    },
  ],
};
