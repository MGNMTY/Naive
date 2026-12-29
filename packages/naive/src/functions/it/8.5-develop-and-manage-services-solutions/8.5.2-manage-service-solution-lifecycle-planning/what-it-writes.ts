// What the activities of 8.5.2 that write no record today are to write (../../writing.ts).
import { Budget } from "../../../../records/types/budget.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { E8_5_2_1, E8_5_2_2, E8_5_2_3, E8_5_2_4 } from "../../handles.ts";
import { A_PERSON, type ProcessWriting, THE_CLOCK, THE_RUN } from "../../writing.ts";

export const writing: ProcessWriting = {
  writes: [
    {
      activity: E8_5_2_2,
      writes: [{
        act: "modify", record: Service, while: ["active"], one: "one for each service in the catalog, saying what it really is and what it is made of",
        fields: {
          "kind": { from: ["service.description", "configuration-item.services"], says: "Whether customers use it, the team uses it, or it only holds another service up" },
          "configuration_items": { from: ["configuration-item.id", "connection.system"], says: "Every part it was found to run on, with an outside system listed as a part like any other" },
          "owner": { from: ["configuration-item.owner", A_PERSON], says: "The one who answers for the whole service, asked for when its parts have different owners" },
        },
      }],
      inputs: [
        {
          record: Service, enough: { fields: ["name", "description"], says: "The service has a name and a sentence on what it does" },
          calls: { "status": "active" },
          missing: { does: "wait", says: "There is no service in the catalog to describe, and naming a new one is done where the services are first defined" },
          weak: { does: "wait", says: "Without a sentence on what it does nobody can tell which parts belong to it" },
          changed: { does: "open again", says: "Its parts are looked up again when what it does is described differently" },
          takenBack: { does: "keep", says: "A service that has been dropped keeps the list of parts it had" },
        },
        {
          record: ConfigurationItem, enough: { fields: ["name", "kind"], says: "Each part in the inventory has a name and a sort" },
          missing: { does: "wait", says: "With no inventory of parts there is no telling what any service runs on" },
          weak: { does: "wait", says: "A nameless part cannot be tied to a service, so the inventory is put right first" },
          changed: { does: "open again", says: "The services that list this part are checked against it" },
          takenBack: { does: "open again", says: "The part is taken off every service that lists it" },
        },
        {
          record: Connection, enough: { fields: ["system", "status"], says: "Each outside system has a name and is known to be connected or not" },
          missing: { does: "go on", says: "The services are then described from the inventory alone, as run wholly by the business" },
          weak: { does: "go on", says: "An outside system that may not be connected is left off, and its service is said to be only partly described" },
          changed: { does: "open again", says: "A service that leaned on an outside system which has since been cut off is described again" },
          takenBack: { does: "open again", says: "The services that ran on it are looked at for what now does that job" },
        },
      ],
      done: "Every service in the catalog says who uses it, what it is made of and who answers for it",
      waits: [{ type: "spend-register", says: "A place on each charge for the service it keeps running, so that the cost of one service can be added up" }],
    },
    {
      activity: E8_5_2_3,
      writes: [
        {
          act: "create", record: DecisionRecord, one: "one for each project that brings a solution, on the way the work is done; who runs the service afterwards is settled with the service",
          fields: {
            "question": { from: ["project.name", "requirement.statement"], says: "In what order and by which route the solution that meets this need is put in place" },
            "decides.record": { from: [THE_RUN], says: "The project, whose stages and days follow from the answer" },
            "candidates[].id": { from: [THE_RUN], says: "A short name for each approach" },
            "candidates[].label": { from: [THE_RUN], says: "One approach in a few words, such as all at once, or one group of users at a time" },
            "candidates[].why": { from: ["connection.system", "budget.lines[].amount", "project.budget.value"], says: "What the approach asks of the systems already connected and of the money set aside" },
            "candidates[].proposed_by.kind": { from: [THE_RUN], says: "Whether the approach came from a person or an agent" },
            "candidates[].proposed_by.id": { from: [THE_RUN], says: "The one it came from" },
            "reasons[].claim": { from: ["budget.lines[].amount", "requirement.weight", A_PERSON], says: "Why this approach keeps cost and delivery in hand better than the others" },
            "status": { from: [THE_RUN], says: "Open while approaches are compared, decided once one is taken" },
            "answer": { from: [A_PERSON], says: "The approach the founder takes" },
            "provenance.approved_by": { from: [A_PERSON], says: "The name of whoever took it, who is the project's sponsor where that is not the founder" },
            "provenance.approved_at": { from: [THE_CLOCK], says: "The day the approach was taken" },
          },
        },
        {
          act: "modify", record: Project, while: ["active"], one: "the project IT began that the approach was taken for, which gains its days and stages",
          fields: {
            "manager": { from: [A_PERSON], says: "Whoever runs the work from day to day" },
            "starts": { from: [A_PERSON], says: "The first day of work" },
            "ends": { from: [A_PERSON], says: "The day it is meant to be finished" },
            "milestones[].id": { from: [THE_RUN], says: "A short name for each stage" },
            "milestones[].name": { from: [THE_RUN], says: "What is handed over at the end of the stage" },
            "milestones[].due": { from: [A_PERSON], says: "The day that stage is to be finished" },
          },
        },
        {
          act: "ask", change: true, record: Project, one: "the project the approach was taken for, where another function or a person began it",
          onlyIf: "the project is not one that IT began, so its days and stages are its holder's to set",
          fields: {
            "manager": { from: [A_PERSON], says: "Whoever runs the work from day to day" },
            "starts": { from: [A_PERSON], says: "The first day of work" },
            "ends": { from: [A_PERSON], says: "The day it is meant to be finished" },
            "milestones[].name": { from: ["project.name", "requirement.statement"], says: "What is handed over at the end of each stage that follows from the approach" },
          },
        },
      ],
      inputs: [
        {
          record: Project, enough: { fields: ["name", "purpose", "sponsor"], says: "The work was put in force, says what the business gets from it and has one person who answers for the gain" },
          calls: { "status": "active" }, named: "work-for-",
          missing: { does: "wait", says: "There is no route to choose until somebody has put the work itself in force" },
          weak: { does: "wait", says: "Work that nobody answers for has nobody to say yes to an approach" },
          changed: { does: "open again", says: "Stages are set again when the work has to deliver something else or may cost less" },
          takenBack: { does: "keep", says: "The approach stays on record as the one planned for work that was called off" },
        },
        {
          record: Requirement, enough: { fields: ["statement"], says: "The need is in words an approach can be held against" },
          missing: { does: "go on", says: "The project's own purpose stands in for the need, and the question says so" },
          weak: { does: "go on", says: "The sponsor says whether an approach leads to what was meant, since the need does not" },
          changed: { does: "open again", says: "The approach and its stages are drawn up again if they no longer lead to the need" },
          takenBack: { does: "open again", says: "The project is put up for stopping before more money goes into it" },
        },
        {
          record: Budget, enough: { fields: ["currency", "lines[].category", "lines[].amount"], says: "The plan says how much there is for software in each month" },
          missing: { does: "go on", says: "The approaches are held against the limit set for the project alone, and the reasons say that no budget stood behind it" },
          weak: { does: "go on", says: "A budget with no line for software is treated as money not yet promised" },
          changed: { does: "open again", says: "Stages that no longer fit the money are moved or cut" },
          takenBack: { does: "open again", says: "The stages have to be confirmed by the founder, since no money is set aside for them now" },
        },
        {
          record: Connection, enough: { fields: ["system", "cluster"], says: "Each connected system says what job it does" },
          missing: { does: "go on", says: "Every approach starts from nothing, and the comparison says there is no older system to work around" },
          weak: { does: "go on", says: "A system whose job is unclear is named as a doubt in the approaches that touch it" },
          changed: { does: "open again", says: "The approaches that leaned on that system are compared again while the choice is open" },
          takenBack: { does: "open again", says: "A stage that was to join up with that system is planned again" },
        },
      ],
      done: "One approach is taken with the others beside it, and the project it was taken for has somebody who runs it, a first and a last day and dated stages",
      waits: [{ type: "project-plan", says: "What the work leaves out, and where things stood at the start" }],
    },
    {
      activity: E8_5_2_4,
      writes: [
        {
          act: "modify", record: ConfigurationItem, one: "one for each system that is to be switched off",
          onlyIf: "the answer is that the system goes",
          fields: {
            "planned_retirement.on": { from: ["configuration-item.support_ends", A_PERSON], says: "The day it goes out of use, set before the maker stops fixing it" },
          },
        },
        {
          act: "create", record: DecisionRecord, one: "one for each system whose time in use has to be settled, because its maker is stopping, it costs too much or it no longer does the job",
          fields: {
            "question": { from: ["configuration-item.name"], says: "How much longer this system stays in use" },
            "candidates[].id": { from: [THE_RUN], says: "A short name for keeping, replacing or stopping" },
            "candidates[].label": { from: [THE_RUN], says: "Keep it to a named day, move to something else, or stop without a replacement" },
            "candidates[].why": { from: ["configuration-item.services", "configuration-item.support_ends", "spend-register.amount"], says: "What it still holds up, how long it will be fixed, and what it costs to go on paying" },
            "candidates[].proposed_by.kind": { from: [THE_RUN], says: "Who thought of it, a person or an agent" },
            "candidates[].proposed_by.id": { from: [THE_RUN], says: "Their name" },
            "reasons[].claim": { from: ["configuration-item.support_ends", "spend-register.renewal_date", A_PERSON], says: "What forces the question now, such as a contract that renews next month" },
            "status": { from: [THE_RUN], says: "Open until the founder says how long the system stays" },
            "answer": { from: [A_PERSON], says: "What becomes of the system, and what takes its place where something does" },
            "provenance.approved_by": { from: [A_PERSON], says: "Who said how long it stays" },
            "provenance.approved_at": { from: [THE_CLOCK], says: "When its future was settled" },
          },
        },
      ],
      inputs: [
        {
          record: ConfigurationItem, enough: { fields: ["name", "version", "services"], says: "The inventory says which version runs and what depends on it" },
          missing: { does: "wait", says: "A business with no system on its list has no end of life to plan" },
          weak: { does: "go on", says: "A system with an unknown version or use is put to its owner as a question, and gets no last day by guesswork" },
          changed: { does: "open again", says: "A new version usually moves the day the maker stops fixing it, so the last day is set again" },
          takenBack: { does: "keep", says: "The record of why the system was to stop is kept after it has gone" },
        },
        {
          record: SpendRegister, enough: { fields: ["purpose", "amount", "renewal_date"], says: "The charge for the system says what it costs and when it renews" },
          missing: { does: "go on", says: "The question is put without a cost, and says that nothing is on record as paid for the system" },
          weak: { does: "go on", says: "When the renewal day is unknown, only the maker's last day of support presses for an answer" },
          changed: { does: "open again", says: "A higher price or an earlier renewal brings the question back before it renews" },
          takenBack: { does: "keep", says: "What the system used to cost remains one of the reasons given" },
        },
      ],
      done: "Every system whose maker is stopping within a year has a settled future, and each one that goes has a last day",
      waits: [{ type: "technology-assessment", says: "The newer technologies being watched as replacements, and the sign that would make the business move" }],
    },
  ],
  left: [
    {
      activity: E8_5_2_1, because: "no record type yet", type: "technology-assessment",
      says: "What it finds is one technology at a time: what it is, what it makes possible, how ready it is and what would make the business act. A piece of research can hold how sure a finding is, and no record holds the technology itself",
    },
  ],
};
