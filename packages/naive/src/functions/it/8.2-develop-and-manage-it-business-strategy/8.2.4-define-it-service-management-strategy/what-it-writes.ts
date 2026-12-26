// What the activities of 8.2.4 that write no record today are to write (../../writing.ts).
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Incident } from "../../../../records/types/incident.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { SupportPolicy } from "../../../../records/types/support-policy.record.ts";
import { E8_2_4_1, E8_2_4_2, E8_2_4_3, E8_2_4_4, E8_2_4_5, E8_2_4_6, E8_2_4_7 } from "../../handles.ts";
import { A_PERSON, type ProcessWriting, THE_CLOCK, THE_RUN } from "../../writing.ts";

export const writing: ProcessWriting = {
  writes: [
    {
      activity: E8_2_4_1,
      writes: [{
        act: "create", record: Goal, one: "one for each thing the business wants to be true of how its IT services are run, usually two or three",
        fields: {
          "statement": { from: ["service.users", A_PERSON], says: "The goal in one sentence, such as nobody waiting more than a day for a new laptop" },
          "kind": { from: [THE_RUN], says: "Function, since it is a goal for how one part of the business works" },
          "status": { from: [THE_RUN], says: "Proposed, since only a person makes it a goal of the business" },
          "end_state": { from: ["service.description", A_PERSON], says: "What using the services will be like once the goal is reached" },
          "why": { from: ["incident.impact", A_PERSON], says: "What the way things run today costs the people who depend on them" },
          "parent": { from: [A_PERSON], says: "The goal of the whole business this one helps to reach" },
          "due": { from: [A_PERSON], says: "The day by which it should be met" },
          "measures[].id": { from: [THE_RUN], says: "A short name for what is counted toward the goal" },
          "measures[].statement": { from: ["service.name", THE_RUN], says: "What is counted, and for which services" },
          "measures[].target": { from: [A_PERSON], says: "The figure that shows the goal is met" },
          "owner": { from: ["service.owner", A_PERSON], says: "Whoever answers for the goal, often the one who answers for most of the services" },
        },
      }],
      inputs: [
        {
          record: Service, enough: { fields: ["description", "users"], says: "Each service is described and names the people who rely on it" },
          missing: { does: "wait", says: "With no service written down there is nothing whose running could be improved" },
          weak: { does: "wait", says: "A service that names nobody who depends on it can't be given a goal, so its users are named first" },
          changed: { does: "open again", says: "The goals are read again when a service gains or loses the people it was judged by" },
          takenBack: { does: "open again", says: "A goal that spoke of that service alone is put up for dropping" },
        },
        {
          record: Incident, enough: { fields: ["impact"], says: "The incident says who was hit and how badly" },
          missing: { does: "go on", says: "No trouble has been noted yet, so the reason for each goal rests on what people expect and says so" },
          weak: { does: "go on", says: "An incident with no word on who was hit is counted, and no goal is argued from it" },
          changed: { does: "keep", says: "A goal set because of an outage still stands when the account of that outage is corrected" },
          takenBack: { does: "open again", says: "The reason that leaned on the withdrawn incident is taken out of the goal" },
        },
      ],
      done: "At least one goal for running the services is proposed, and each has a figure, a day and somebody who answers for it",
    },
    {
      activity: E8_2_4_2,
      writes: [
        {
          act: "modify", record: Service, one: "each service in use, which gains the hours it has to be kept up; the hours in which help is given are set with the help itself",
          fields: {
            "operating_schedule.days": { from: ["service.users", A_PERSON], says: "The days on which the people who depend on it need it" },
            "operating_schedule.from": { from: ["service.users", A_PERSON], says: "The hour on those days from which it must be up" },
            "operating_schedule.to": { from: ["service.users", A_PERSON], says: "The hour on those days until which it must be up" },
            "operating_schedule.timezone": { from: [A_PERSON], says: "The time zone the two hours are meant in" },
            "operating_schedule.note": { from: [A_PERSON], says: "What may happen to the service outside those hours, such as being taken down for upkeep" },
          },
        },
        {
          act: "create", record: Requirement, one: "one for each thing that has to hold in the daily running of a service, such as a nightly copy of the customer list",
          fields: {
            "statement": { from: ["service.outage_impact", A_PERSON], says: "What must be done or kept up for the service, in one sentence somebody could check" },
            "owner": { from: ["service.owner", A_PERSON], says: "The one person who decides when the requirement changes or goes" },
            "status": { from: [THE_RUN], says: "Active, since it holds from the day it is agreed" },
            "derives_from": { from: ["goal.id", "goal.measures[].id"], says: "The goal, or the measure of it, that would be missed if this did not hold" },
            "must_hold_by": { from: ["service.status", A_PERSON], says: "The phase of the business by which it has to be true, the present one for a service already in use" },
            "constrains": { from: ["service.users", THE_RUN], says: "The parts of the business that have to work in line with it" },
            "verified_by.kind": { from: [THE_RUN], says: "Whether a check, a piece of evidence or a person's look settles that it holds" },
            "verified_by.ref": { from: [THE_RUN], says: "The check or the evidence, or the person who looks" },
          },
        },
      ],
      inputs: [
        {
          record: Service, enough: { fields: ["users", "outage_impact"], says: "The service names who depends on it and what is lost while it is down" },
          missing: { does: "wait", says: "Nobody can say what running a service takes before the service itself is named" },
          weak: { does: "go on", says: "The founder says who needs the service and when, and a requirement drawn up without a known loss says that it rests on their word" },
          changed: { does: "open again", says: "More people or a heavier loss can make the hours too short and a requirement too loose, so both are read again for that service" },
          takenBack: { does: "open again", says: "The requirements that only that service gave rise to are offered to their owner for deleting" },
        },
        {
          record: Goal, enough: { fields: ["statement"], says: "The goal says what it is meant to reach" },
          missing: { does: "wait", says: "A requirement has to say which goal it comes from, so a first goal for the services is set before" },
          weak: { does: "wait", says: "A goal with no statement can't show why a rule for running a service is worth its trouble" },
          changed: { does: "open again", says: "Each requirement drawn from that goal is checked against its new words" },
          takenBack: { does: "open again", says: "A requirement left with no goal behind it is put to its owner, who keeps it for another reason or deletes it" },
        },
      ],
      done: "For each service in use a person can read the hours it is kept up, what must hold in running it, and who or what checks each point",
      waits: [
        { type: "it-calendar-entry", says: "The hours in which a service may be taken down for upkeep, and the jobs that have to run for it again and again" },
        { type: "service-level", says: "The longest downtime and the slowest answer the users of the service can live with" },
      ],
    },
    {
      activity: E8_2_4_3,
      writes: [{
        act: "create", record: Service, one: "one for each thing people rely on today that is in no entry yet, such as email or the shared files",
        fields: {
          "name": { from: ["connection.title", A_PERSON], says: "The name people would look for, which is seldom the name of the product behind it" },
          "description": { from: ["spend-register.purpose", A_PERSON], says: "What it does for the people who use it, in their own words" },
          "status": { from: [THE_RUN], says: "Proposed, until a person agrees that it belongs in the catalog" },
          "users": { from: ["connection.failure.blocks", A_PERSON], says: "Who depends on it, read from the work that stops when the tool behind it is down" },
          "owner": { from: [A_PERSON], says: "Whoever answers for it" },
          "eligibility": { from: [A_PERSON], says: "Who may ask for it, and on what condition" },
          "support": { from: [A_PERSON], says: "Whom to turn to for the service or when it does not work" },
          "request_time": { from: [A_PERSON], says: "How long an ordinary request takes, as people are told" },
          "excludes": { from: [A_PERSON], says: "What people might expect of it and will not get" },
        },
      }],
      inputs: [
        {
          record: Connection, enough: { fields: ["title", "failure.blocks"], says: "The outside system has a name and says which work stops without it" },
          missing: { does: "go on", says: "The catalog starts from what the business pays for and what the founder names, and an entry with no system behind it shows that gap" },
          weak: { does: "go on", says: "The entry is written, and its users are asked of a person and not read from the work that would stop" },
          changed: { does: "open again", says: "The entries that run on that system are read again to see whether they still describe it" },
          takenBack: { does: "open again", says: "A service whose only system is gone is offered for retiring, or gets the system that took its place" },
        },
        {
          record: SpendRegister, enough: { fields: ["vendor", "purpose"], says: "The charge says who is paid and what for" },
          missing: { does: "go on", says: "Nothing is paid for yet, so the catalog holds only what the business uses free of charge or built itself" },
          weak: { does: "go on", says: "A charge with no purpose is listed as a question to whoever pays it, and gets no entry until that is answered" },
          changed: { does: "keep", says: "A new price does not change what the service does, so the entry stays as it is" },
          takenBack: { does: "open again", says: "A canceled charge may mean that nobody uses the service any more, so its entry is looked at" },
        },
      ],
      done: "Every outside system and every running charge for software can be traced to an entry in the catalog, or a person has said why it needs none",
      waits: [{ type: "service-level", says: "The level of service people can count on for each entry" }],
    },
    {
      activity: E8_2_4_4,
      writes: [
        {
          act: "ask", record: Process, one: "one for each kind of service work that should go the same way every time, such as bringing in a new service or ending an old one; delivering a service, helping people who are stuck and putting a change into use are each described on their own",
          fields: {
            "name": { from: [THE_RUN], says: "What the work is called in the business" },
            "purpose": { from: ["goal.statement", THE_RUN], says: "What the work is for, tied to a goal for the services" },
            "owner": { from: ["people.people[].id", A_PERSON], says: "The one person or role who answers for it" },
            "trigger": { from: [THE_RUN], says: "What sets a run of it going" },
            "functions": { from: ["service.users", THE_RUN], says: "The parts of the business the work passes through" },
            "inputs": { from: [THE_RUN], says: "What it takes over from the work before it" },
            "outputs": { from: [THE_RUN], says: "What it hands to the work after it" },
            "status": { from: [THE_RUN], says: "Draft, since nobody works by it yet" },
          },
        },
        {
          act: "ask", record: Policy, one: "one short set of rules that all work on the services keeps to",
          fields: {
            "title": { from: [THE_RUN], says: "A title that says it is about running the services" },
            "topic": { from: [THE_RUN], says: "IT" },
            "purpose": { from: ["goal.statement"], says: "Which goal for the services the rules protect" },
            "scope": { from: ["service.name", A_PERSON], says: "The services and people it binds, and what it leaves out" },
            "owner": { from: ["people.people[].id", A_PERSON], says: "Who answers for the rules" },
            "rules[].text": { from: [A_PERSON], says: "One rule a sentence, such as that every service has one person who answers for it; what a change must have before it goes out is a rule of its own elsewhere" },
            "effective_from": { from: [A_PERSON], says: "The day the rules begin to hold" },
            "review_date": { from: [THE_CLOCK], says: "The day the rules are next read against what people really do, a year on at the latest" },
          },
        },
      ],
      inputs: [
        {
          record: Goal, enough: { fields: ["statement"], says: "The goal says what the running of the services should reach" },
          missing: { does: "wait", says: "A framework with no goal to serve would be rules for their own sake, so the goals for the services come first" },
          weak: { does: "wait", says: "Until the goal is put into words nobody can judge which kinds of work are worth settling" },
          changed: { does: "open again", says: "The set of processes is weighed against the new goal, and one that no longer helps is named" },
          takenBack: { does: "open again", says: "Each process and rule that named the goal is given another purpose or let go" },
        },
        {
          record: Service, enough: { fields: ["name", "users"], says: "Each service has a name and says who depends on it" },
          missing: { does: "wait", says: "There is no service work to put in order before there is a service" },
          weak: { does: "go on", says: "The rules cover the service by name, and which part of the business the work touches is left for its owner to say" },
          changed: { does: "keep", says: "The framework is about kinds of work, and those stay the same when one service changes" },
          takenBack: { does: "keep", says: "The rules still hold for the services that are left" },
        },
        {
          record: People, enough: { fields: ["people[].id"], says: "The people of the business are listed" },
          missing: { does: "go on", says: "The founder is put down as the owner of every process, with a note that nobody else could be named" },
          weak: { does: "go on", says: "Each owner is given as a role, and the person who fills it is added later" },
          changed: { does: "open again", says: "A process whose owner has moved to other work is given a new one" },
          takenBack: { does: "open again", says: "Every process and rule that person answered for is listed as having no owner" },
        },
      ],
      done: "The set of service processes and one set of rules are asked for, each process has one owner, and what each hands to the next is named",
      waits: [{ type: "tool-or-template", says: "The tools and templates each service process leans on" }],
    },
    {
      activity: E8_2_4_5,
      writes: [{
        act: "create", record: Project, one: "one for putting the agreed ways of running the services into daily use",
        fields: {
          "name": { from: [THE_RUN], says: "A name that says which services and which ways of working it brings in" },
          "purpose": { from: ["goal.statement"], says: "What the business gets once the services are run that way" },
          "status": { from: [THE_RUN], says: "Proposed, until a person agrees to spend the time" },
          "kind": { from: [THE_RUN], says: "Process, since it changes how work is done" },
          "sponsor": { from: ["goal.owner", A_PERSON], says: "The one person who answers for the gain, usually the owner of the goal" },
          "manager": { from: ["process.owner", A_PERSON], says: "Who runs it from day to day" },
          "starts": { from: [A_PERSON], says: "The day the work begins" },
          "ends": { from: [A_PERSON], says: "The day the last way of working should be in use" },
          "deliverables": { from: ["process.name", "service.name"], says: "Each way of working in use, with the services it covers" },
          "milestones[].id": { from: [THE_RUN], says: "A short name for each step of the rollout" },
          "milestones[].name": { from: ["process.name"], says: "One step for each way of working, the one that prevents the most trouble first" },
          "milestones[].due": { from: [A_PERSON], says: "The day that step should be done" },
          "benefits[].what": { from: ["goal.measures[].statement"], says: "What should be better than before" },
          "benefits[].target": { from: ["goal.measures[].target"], says: "The figure that would show it" },
        },
      }],
      inputs: [
        {
          record: Process, enough: { fields: ["name", "owner"], says: "Each way of working has a name and one owner" },
          missing: { does: "wait", says: "There is nothing to put in place until the ways of working asked for are written" },
          weak: { does: "wait", says: "A way of working that nobody answers for would fall asleep after the first week, so it gets an owner first" },
          changed: { does: "open again", says: "The step that brings that way of working in is planned again" },
          takenBack: { does: "open again", says: "Its step comes out of the plan, and the end date is looked at once more" },
        },
        {
          record: Service, enough: { fields: ["name", "owner"], says: "Each service to be brought in has a name and somebody who answers for it" },
          missing: { does: "wait", says: "The plan has to say which services it covers, and none is written down" },
          weak: { does: "go on", says: "A service with no owner is left out of the first steps, and the plan says that it is" },
          changed: { does: "keep", says: "A change to one service does not move the plan, since the way of working stays the same" },
          takenBack: { does: "open again", says: "The deliverable that named the service is taken out" },
        },
        {
          record: Goal, enough: { fields: ["statement", "measures[].target"], says: "The goal for the services has a figure to reach" },
          missing: { does: "wait", says: "Nobody could tell afterward whether the rollout was worth it, so a goal for the services is set first" },
          weak: { does: "wait", says: "The gain needs a figure, so the owner of the goal gives it one before the plan is made" },
          changed: { does: "open again", says: "The gain the project promises is set to the new figure" },
          takenBack: { does: "open again", says: "The project is put back to its sponsor, who names another goal for it or stops it" },
        },
      ],
      done: "One project is proposed that names each way of working it brings in, the services it covers, a day for every step and the figure it should move",
      waits: [
        { type: "project-plan", says: "Which services and work the project takes in and which it leaves out" },
        { type: "framework-profile", says: "How settled each way of working is today and how settled it has to become" },
        { type: "project", says: "The limits of money, hands and signed agreements that the rollout must live with" },
      ],
    },
    {
      activity: E8_2_4_6,
      writes: [
        {
          act: "ask", record: Process, one: "one for a fault, one for a request and one for a question, or a single one where the same steps serve all three",
          fields: {
            "name": { from: [THE_RUN], says: "What kind of call for help it deals with" },
            "purpose": { from: ["service.users", THE_RUN], says: "Whom it gets back to work" },
            "owner": { from: ["service.owner", A_PERSON], says: "The one person or role who answers for help being given" },
            "trigger": { from: ["service.support", THE_RUN], says: "What starts it: a message that something is broken, or an ask for something new" },
            "steps[].do": { from: ["incident.resolution", "support-policy.escalate_when", A_PERSON], says: "Each step from the first report until the person who asked says it is settled; how a problem is passed up to somebody who can decide it is described on its own" },
            "steps[].by": { from: [A_PERSON], says: "The role that takes the step, an agent for the ones it can do alone" },
            "steps[].control_point": { from: [THE_RUN], says: "Marked where somebody checks that it really works before the matter is closed" },
            "status": { from: [THE_RUN], says: "Draft, until it has been tried on a real case" },
          },
        },
        {
          act: "create", record: ChangeRequest, one: "one for the day people start asking for help the new way",
          onlyIf: "somebody besides the founder uses a service today, so there are people to bring over",
          fields: {
            "title": { from: [THE_RUN], says: "The new way of asking for help, in a few words" },
            "description": { from: ["service.support", A_PERSON], says: "Where people turned before, as the service says or as somebody remembers it, and where they turn from now on" },
            "type": { from: [THE_RUN], says: "Normal, since it is looked at once by itself" },
            "reason": { from: ["incident.impact", A_PERSON], says: "What went wrong because help had no fixed way" },
            "status": { from: [THE_RUN], says: "Draft, and it stays one until somebody says that helping may move" },
            "services": { from: ["service.id"], says: "The services whose users will ask this way" },
            "rollout_groups[].id": { from: [THE_RUN], says: "A short name for the group" },
            "rollout_groups[].who": { from: ["service.users", A_PERSON], says: "Who starts first and who follows" },
            "rollback": { from: [THE_RUN], says: "The old address or person that still answers while the new way settles in" },
          },
        },
      ],
      inputs: [
        {
          record: Service, enough: { fields: ["users", "owner"], says: "The service says who uses it and who answers for it" },
          missing: { does: "wait", says: "There is nobody to help with a service that has not been named" },
          weak: { does: "go on", says: "The founder is put down as the helper of last resort for that service, and the steps say that it has no owner of its own yet" },
          changed: { does: "open again", says: "A new owner or new users means the roles in the steps are read again" },
          takenBack: { does: "keep", says: "The steps serve every service, so they stay when one of them goes" },
        },
        {
          record: SupportPolicy, enough: { fields: ["channels", "escalate_when"], says: "The policy for customers says where they write and when a person takes over" },
          missing: { does: "go on", says: "The steps are written for the business's own people alone, and say that customers have no agreed way yet" },
          weak: { does: "go on", says: "A person says when an agent hands a case over, and the steps note that the customer policy is silent on it" },
          changed: { does: "open again", says: "The step where a person takes over is brought in line where customers and staff share one helper" },
          takenBack: { does: "keep", says: "What staff do when something breaks does not hang on a promise to customers" },
        },
        {
          record: Incident, enough: { fields: ["impact", "resolution"], says: "Past troubles say who was hit and what brought things back" },
          missing: { does: "go on", says: "Nothing has broken yet, so the steps come from how the work should go and are marked as untried" },
          weak: { does: "go on", says: "A trouble that ended with no word on how gives no step, and the guide names it as one to learn from" },
          changed: { does: "keep", says: "The steps are tested on the next case, not rewritten each time an old case is corrected" },
          takenBack: { does: "keep", says: "A step that works stays, whether or not the case it came from still counts" },
        },
      ],
      done: "The steps for a fault and for a request are asked for with a role at every step, and where people have to be brought over to them, that change is drafted",
      waits: [{ type: "tool-or-template", says: "The forms and ready messages the helper works with, and which steps they belong to" }],
    },
  ],
  left: [
    {
      activity: E8_2_4_7, because: "worked out from other records",
      says: "The month's figures are counts over the incidents, changes, requests and measure readings kept where each thing happens, set beside targets kept on the measures. The report adds no judgment of its own, and what is done about a miss is written by the work that puts it right.",
    },
  ],
};
