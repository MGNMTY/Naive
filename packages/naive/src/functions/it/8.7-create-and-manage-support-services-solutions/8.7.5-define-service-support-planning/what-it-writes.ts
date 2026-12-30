// What the activities of 8.7.5 that write no record today are to write (../../writing.ts).
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { Incident } from "../../../../records/types/incident.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Postmortem } from "../../../../records/types/postmortem.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { ServiceRequest } from "../../../../records/types/service-request.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { ShiftSchedule } from "../../../../records/types/shift-schedule.record.ts";
import { Skill } from "../../../../records/types/skill.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import { E8_7_5_1, E8_7_5_10, E8_7_5_2, E8_7_5_3, E8_7_5_4, E8_7_5_5, E8_7_5_6, E8_7_5_7 } from "../../handles.ts";
import { A_PERSON, type ProcessWriting, THE_CLOCK, THE_RUN } from "../../writing.ts";

export const writing: ProcessWriting = {
  writes: [
    {
      activity: E8_7_5_2,
      writes: [
        {
          act: "ask", change: true, record: TeamPlan, one: "one request for the support roles the team plan does not have yet, or has with too little to do the job",
          fields: {
            "roles[].id": { from: [THE_RUN], says: "The support role, such as the agent that answers questions or the person who hands out access" },
            "roles[].occupant": { from: [A_PERSON], says: "Whether an agent or a person is to hold it" },
            "roles[].why": { from: ["service-request.kind", "service-request.requested_at"], says: "How many requests of which kinds came in, and why nobody on the team can take them today" },
            "roles[].tasks[].capability": { from: ["service-request.kind", "service.support"], says: "What the role takes care of, such as opening accounts or getting a stopped agent going again" },
            "roles[].tasks[].human_loop": { from: [A_PERSON], says: "Which person decides or checks the parts an agent may not finish alone" },
            "roles[].authority": { from: [A_PERSON], says: "Which kinds of decision the role may settle without asking" },
            "roles[].needed_by": { from: [A_PERSON], says: "The phase of the business by which the role has to be held" },
            "roles[].status": { from: ["service-request.requested_at", THE_RUN], says: "Open when the work is already waiting, planned when it is only expected" },
          },
        },
        {
          act: "ask", record: Skill, one: "one for each thing a support role must be able to do",
          onlyIf: "the list of skills does not yet tie that skill to the role",
          fields: {
            "name": { from: [THE_RUN], says: "The skill in plain words, such as restoring a mailbox" },
            "needed_by[].role": { from: ["team-plan.roles[].id"], says: "The support role that needs it" },
            "needed_by[].level": { from: [A_PERSON], says: "Whether the role must do it alone or may do it with somebody checking" },
            "needed_by[].why": { from: ["service-request.kind", "service.name"], says: "The requests, or the service, that call for it" },
          },
        },
      ],
      inputs: [
        {
          record: Service, enough: { fields: ["name", "support"], says: "Each service says what it is and how people are helped with it" },
          missing: { does: "wait", says: "Until the business has a service to help people with, there is no support work to share out" },
          weak: { does: "go on", says: "A service that does not say how people get help is listed as work no role covers yet" },
          changed: { does: "open again", says: "The roles that look after that service are weighed once more" },
          takenBack: { does: "open again", says: "Work that came only from that service is taken off the roles asked for" },
        },
        {
          record: ServiceRequest, enough: { fields: ["kind", "requested_at"], says: "Each request says what sort of help was wanted and when" },
          missing: { does: "go on", says: "Nobody has asked for help yet, so the request says that the amount of work is a person's guess" },
          weak: { does: "go on", says: "A request with no date counts toward the kind of work and not toward how much there is in a week" },
          changed: { does: "keep", says: "One request more or less does not alter a staffing request that rests on many" },
          takenBack: { does: "keep", says: "The amount of work is counted afresh the next time staffing is looked at" },
        },
        {
          record: TeamPlan, enough: { fields: ["roles[].status", "roles[].tasks[].capability"], says: "Each role says whether somebody holds it and what it takes care of" },
          missing: { does: "go on", says: "With no team plan the request is for one that begins with the support roles, and the founder is named as the one who helps until then" },
          weak: { does: "go on", says: "A role that does not list its work is taken to cover no support" },
          changed: { does: "open again", says: "A role that was filled or dropped changes which ones still have to be asked for" },
          takenBack: { does: "open again", says: "Roles that were counted as covered are asked for again" },
        },
      ],
      done: "Every kind of help the services promise has a role that covers it, or a request to Human capital that names the role and the skills it takes",
    },
    {
      activity: E8_7_5_3,
      writes: [{
        act: "create", record: KnowledgeArticle, one: "one for each problem or question that IT support has settled and nobody has written the answer to",
        fields: {
          "title": { from: ["service-request.title"], says: "The question as the person who asked would say it" },
          "issue": { from: ["service-request.description", "incident.impact"], says: "What the person was trying to do and what happened instead" },
          "environment": { from: ["service-request.service", "incident.services"], says: "The service, device or system the answer holds for" },
          "resolution": { from: ["service-request.fulfilment", "incident.resolution"], says: "The steps that settled it, in the order they were taken" },
          "keywords": { from: ["service-request.description"], says: "The words the asker used, so that the next one finds it" },
          "audience": { from: [A_PERSON], says: "Inside only when the steps show how a system is guarded, wider when they do not" },
          "owner": { from: ["service-request.assigned_to", "incident.assigned_to"], says: "Whoever settled it keeps the answer true" },
          "review_due": { from: [THE_CLOCK], says: "The day it is read again, sooner for a system that changes often" },
          "status": { from: [THE_RUN], says: "Draft, until a person has read it" },
        },
      }],
      inputs: [
        {
          record: ServiceRequest, enough: { fields: ["description", "fulfilment"], says: "The request says what was wanted and what was done about it" },
          calls: { "status": "fulfilled" },
          missing: { does: "wait", says: "Until somebody has asked for help there is no question to write an answer to" },
          weak: { does: "go on", says: "A request that does not say what was done has no steps to copy, so it is left to whoever settled it and the others get their articles" },
          changed: { does: "open again", says: "When the account of what was done is corrected, the steps in the article are corrected with it" },
          takenBack: { does: "keep", says: "An answer that works is still worth having when the request that led to it was withdrawn" },
        },
        {
          record: Incident, enough: { fields: ["resolution"], says: "The incident says what brought the service back" },
          missing: { does: "go on", says: "Nothing has broken yet, so the articles come from requests alone" },
          weak: { does: "go on", says: "A failure that is not settled yet gives no article until it is" },
          changed: { does: "open again", says: "A repair that turned out not to hold is taken out of the steps" },
          takenBack: { does: "open again", says: "Steps that came only from that failure are marked as unproven and read again" },
        },
      ],
      done: "Every request or failure settled since the last look has an article that answers it, new or already there",
    },
    {
      activity: E8_7_5_4,
      writes: [{
        act: "create", record: TrainingPlan, one: "one for what those who give help with IT have to learn over the coming period; people who will use a changed system have a plan of their own",
        fields: {
          "name": { from: [THE_RUN], says: "IT support learning, with the period it is for" },
          "starts": { from: [THE_CLOCK], says: "The day the learning period opens" },
          "ends": { from: [THE_CLOCK], says: "The day by which every lesson in it is done" },
          "needs[].id": { from: [THE_RUN], says: "A short name for each gap, so that a lesson can point to it" },
          "needs[].competency": { from: ["skill.id"], says: "The support skill that is missing or too thin" },
          "needs[].level": { from: ["skill.needed_by[].level"], says: "How well the support role has to master it" },
          "actions[].id": { from: [THE_RUN], says: "A short name for each thing helpers do to learn" },
          "actions[].need": { from: [THE_RUN], says: "Which of the gaps above it closes" },
          "actions[].method": { from: [A_PERSON], says: "Doing it with somebody who can, a course, or reading and trying" },
          "actions[].practised_on": { from: ["postmortem.lessons", "change-request.title"], says: "A real repair or request to practice on, such as the last failure that took too long" },
          "actions[].starts": { from: ["change-request.window.starts"], says: "A day before the new system goes in, so that helpers know it before anybody asks" },
          "evaluation": { from: [A_PERSON], says: "The test a helper has to pass before answering alone" },
          "hours_allowed": { from: [A_PERSON], says: "The working hours the learning may take" },
        },
      }],
      inputs: [
        {
          record: Skill, enough: { fields: ["needed_by[].role", "needed_by[].level"], says: "The skill names the role that needs it and how well" },
          missing: { does: "wait", says: "A lesson has to be about a skill, so this waits until the ones the support roles need, which are asked for with the roles, are on the list" },
          weak: { does: "go on", says: "A skill tied to no role is not taken for a gap in support, and the plan covers the ones that are" },
          changed: { does: "open again", says: "A higher level asked of a role can mean a lesson that was not needed before" },
          takenBack: { does: "open again", says: "Lessons in a skill support no longer needs are taken off" },
        },
        {
          record: ChangeRequest, enough: { fields: ["services", "window.starts"], says: "The change says which service will be different and from which day" },
          missing: { does: "go on", says: "No system is about to change, so the plan covers only what helpers lack today" },
          weak: { does: "go on", says: "A change with no day set is named in the plan, and its lesson gets a date once the change has one" },
          changed: { does: "open again", says: "When the day of the change moves, the lesson moves with it" },
          takenBack: { does: "open again", says: "A lesson for a system that is not coming is dropped" },
        },
        {
          record: Postmortem, enough: { fields: ["contributing_causes", "lessons"], says: "The look back says why it went wrong and what others can learn from it" },
          missing: { does: "go on", says: "With no failure looked back on, helpers practice on ordinary requests" },
          weak: { does: "go on", says: "A look back with no lesson written is left out of the plan" },
          changed: { does: "open again", says: "A cause that proves to be something other than missing knowledge takes its lesson away" },
          takenBack: { does: "keep", says: "The practice stays useful even when that account of the failure is withdrawn" },
        },
      ],
      done: "Each gap in what the support roles must be able to do has a lesson asked for, with a test at the end and a day it starts",
    },
    {
      activity: E8_7_5_6,
      writes: [{
        act: "ask", record: Process, one: "one, for passing an IT problem up to somebody who can decide it",
        fields: {
          "name": { from: [THE_RUN], says: "Passing an IT problem up" },
          "purpose": { from: [THE_RUN], says: "That no problem stays with somebody who can't solve it or may not decide it" },
          "owner": { from: [A_PERSON], says: "The one person or role that keeps the steps working" },
          "trigger": { from: ["service.outage_impact[].after_hours", "postmortem.contributing_causes"], says: "The signs and the waiting times that send a problem up, shortest where a service costs the business most while it is down" },
          "steps[].id": { from: [THE_RUN], says: "A short name for each level" },
          "steps[].do": { from: [A_PERSON], says: "What is done at that level, how long it may take and what is handed on when it does not work" },
          "steps[].by": { from: ["team-plan.roles[].id", "service.owner"], says: "The role that answers at that level, ending with the founder" },
          "steps[].control_point": { from: ["team-plan.roles[].authority"], says: "Whether work waits there for a yes, because the role below may not decide alone" },
          "functions": { from: [THE_RUN], says: "IT and every other function a problem can be passed to" },
          "status": { from: [THE_RUN], says: "Draft, until the founder has agreed to it" },
        },
      }],
      inputs: [
        {
          record: Service, enough: { fields: ["owner", "outage_impact[].after_hours"], says: "Each service says who answers for it and how soon its absence starts to hurt" },
          missing: { does: "wait", says: "With no service running, nothing can go wrong that would have to be passed up" },
          weak: { does: "go on", says: "A service that does not say how soon it hurts gets the same waiting time as the others, and the request says so" },
          changed: { does: "open again", says: "A new owner, or a loss that starts sooner, changes who is called and how fast" },
          takenBack: { does: "open again", says: "The step that names only the owner of that service is taken out" },
        },
        {
          record: TeamPlan, enough: { fields: ["roles[].id", "roles[].authority"], says: "Each role says what it may decide without asking" },
          missing: { does: "go on", says: "There are two levels then: whoever noticed the problem, and the founder" },
          weak: { does: "go on", says: "A role with no word on what it may decide passes every decision to the founder" },
          changed: { does: "open again", says: "A level whose role was given up, or may now decide more, is written afresh" },
          takenBack: { does: "open again", says: "The levels fall back to the founder until the team plan names roles again" },
        },
        {
          record: Postmortem, enough: { fields: ["contributing_causes"], says: "The look back says what let the problem drag on" },
          missing: { does: "go on", says: "The waiting times are then a first guess, and the request calls them that" },
          weak: { does: "go on", says: "A look back that names no cause is not used to set a waiting time" },
          changed: { does: "open again", says: "If the delay came from something else, the waiting time drawn from it is set again" },
          takenBack: { does: "open again", says: "A sign that rests only on that account is taken off the list" },
        },
      ],
      done: "Capabilities has been asked for one procedure in which every level has a role, a sign that sends the problem on, and the founder at the end",
      waits: [
        { type: "process", says: "On each step, the sign or the waiting time that sends the problem to the next level, since a step can hold it only in its words" },
        { type: "supplier-contract", says: "The person to turn to at each supplier when its help desk is too slow" },
      ],
    },
    {
      activity: E8_7_5_7,
      writes: [
        {
          act: "create", record: ShiftSchedule, one: "one for each period IT support is given, such as a month",
          onlyIf: "more than one person or agent gives help, so that somebody has to know whose turn it is",
          fields: {
            "name": { from: [THE_RUN], says: "IT support, with the period it is for" },
            "purpose": { from: ["service.name", "service-request.requested_at"], says: "The services helped with, and the hours in which most people ask" },
            "starts": { from: [THE_CLOCK], says: "The first day the roster covers" },
            "ends": { from: [THE_CLOCK], says: "The last day the roster covers" },
            "timezone": { from: [A_PERSON], says: "The time zone the hours are read in" },
            "shifts[].id": { from: [THE_RUN], says: "A short name for each stretch of the week" },
            "shifts[].role": { from: ["team-plan.roles[].id"], says: "The support role on duty, which for an agent is the only name there is" },
            "shifts[].person": { from: ["people.people[].id", "people.people[].hours_per_week"], says: "The person on duty, or the one called when the agent on duty is stuck, within the hours they give the business" },
            "shifts[].starts": { from: ["service.operating_schedule.from", A_PERSON], says: "When the stretch begins, inside the hours in which help is answered" },
            "shifts[].ends": { from: ["service.operating_schedule.to", A_PERSON], says: "When it ends" },
            "owner": { from: [A_PERSON], says: "Whoever fills the gap when somebody drops out" },
            "status": { from: [THE_RUN], says: "Draft, until the people named have agreed to their hours" },
          },
        },
        {
          act: "modify", record: Service, while: ["active"], one: "each service people can get help with",
          fields: {
            "support": { from: [A_PERSON, "team-plan.roles[].id"], says: "The address, chat or form where a person reports trouble or asks for something, and the role that reads it" },
          },
        },
      ],
      inputs: [
        {
          record: Service, enough: { fields: ["name", "owner"], says: "Each service has a name people know and somebody who answers for it" },
          calls: { "status": "active" },
          missing: { does: "wait", says: "There has to be a service before anybody needs a place to report trouble with it" },
          weak: { does: "go on", says: "Reports about a service nobody answers for come to the founder until it has an owner" },
          changed: { does: "open again", says: "A new owner may want reports to arrive somewhere else" },
          takenBack: { does: "open again", says: "The roster stops covering a service that is gone" },
        },
        {
          record: People, enough: { fields: ["people[].id", "people[].hours_per_week"], says: "Each person says how many hours a week they give the business" },
          missing: { does: "go on", says: "The founder is taken to be the one person here and stands behind any agent that helps" },
          weak: { does: "go on", says: "Nobody without stated hours is put on duty until they have said yes to the stretch, so that nobody is put down for time they don't have" },
          changed: { does: "open again", says: "Stretches given to somebody who now has fewer hours are shared out again" },
          takenBack: { does: "open again", says: "Stretches of a person who has left are given to somebody else" },
        },
        {
          record: TeamPlan, enough: { fields: ["roles[].id", "roles[].occupant"], says: "Each support role says whether an agent or a person holds it" },
          missing: { does: "go on", says: "The founder is then the only one who helps, so every service sends people there and no roster is drawn up" },
          weak: { does: "go on", says: "A role with no word on who holds it is not put on duty" },
          changed: { does: "open again", says: "A support role that was just filled can take over stretches from the founder" },
          takenBack: { does: "open again", says: "Stretches held by roles that no longer stand go back to a person" },
        },
        {
          record: ServiceRequest, enough: { fields: ["requested_at"], says: "Each request says when it came in" },
          missing: { does: "go on", says: "No busy hours are known yet, so the roster covers ordinary working hours" },
          weak: { does: "go on", says: "Requests with no time are left out when the busy hours are looked for" },
          changed: { does: "keep", says: "The roster for this period stands, and the next one is drawn from the corrected times" },
          takenBack: { does: "keep", says: "A single withdrawn request does not move the busy hours" },
        },
      ],
      done: "Every service tells people where to ask for help and who reads it, and where several share the work every stretch of the period has somebody on duty",
    },
    {
      activity: E8_7_5_10,
      writes: [{
        act: "create", record: Metric, one: "one for each of the few measures IT support is judged by, such as the hours until a request is settled",
        fields: {
          "name": { from: [THE_RUN], says: "What the measure is called" },
          "information_need": { from: [A_PERSON], says: "The question it answers, such as whether people wait longer than they were told" },
          "kind": { from: [THE_RUN], says: "Whether it is counted straight from the requests, worked out from other counts or read against a line" },
          "entity": { from: ["service.id"], says: "The service whose support is judged, or IT support as a whole" },
          "attribute": { from: [THE_RUN], says: "What about the support is measured, such as time to settle or requests that came back" },
          "measurement_function": { from: ["service-request.requested_at", "service-request.fulfilled_at", "incident.reported_at", "incident.resolved_at"], says: "The sum, written out so that anybody gets the same figure from the same requests and failures" },
          "unit": { from: [THE_RUN], says: "Hours, a count or a share" },
          "sources": { from: [THE_RUN], says: "Where the requests and failures it is worked out from are kept" },
          "frequency": { from: [A_PERSON], says: "How often it is read, no more often than there are requests enough to say something" },
          "target.value": { from: ["service.request_time", A_PERSON], says: "The line to meet, which can't be slower than what people were told" },
          "target.direction": { from: [THE_RUN], says: "Whether a lower or a higher figure is better" },
          "decision_criteria": { from: [A_PERSON], says: "The figure at which something about the support is changed" },
          "owner": { from: [A_PERSON], says: "Whoever reads it and answers for it" },
          "defined_on": { from: [THE_CLOCK], says: "The day this way of measuring takes force" },
        },
      }],
      inputs: [
        {
          record: Service, enough: { fields: ["request_time"], says: "The service says how long an ordinary request takes, as people are told" },
          missing: { does: "wait", says: "With no service there is no support whose quality could be judged" },
          weak: { does: "go on", says: "Where people were told no time, a person sets the line and the measure says that nobody was promised it" },
          changed: { does: "open again", says: "A new promised time gives a new measure from that day, so that old and new figures are not mixed" },
          takenBack: { does: "open again", says: "The measure of a service that is gone is put up for retirement" },
        },
        {
          record: ServiceRequest, enough: { fields: ["requested_at", "fulfilled_at"], says: "The request says when it was made and when it was settled" },
          missing: { does: "go on", says: "The measures can be agreed before the first request, and there is no figure to read until then" },
          weak: { does: "go on", says: "A request that is not settled yet counts as still waiting" },
          changed: { does: "keep", says: "A corrected time changes a figure and not how the figure is worked out" },
          takenBack: { does: "keep", says: "The way of measuring does not rest on any one request" },
        },
        {
          record: Incident, enough: { fields: ["reported_at", "resolved_at"], says: "The failure says when it was noticed and when it was over" },
          missing: { does: "go on", says: "With no failure so far, support is judged by requests, and a measure for failures is added after the first" },
          weak: { does: "go on", says: "A failure that is still open is counted by its age so far" },
          changed: { does: "keep", says: "Corrected times of a failure flow into the figure at the next reading" },
          takenBack: { does: "keep", says: "A report that proved to be no failure drops out of the count without touching the measure" },
        },
      ],
      done: "Each measure has a sum, a line to meet, a rhythm of reading and a figure that would make the business change something",
      waits: [{ type: "employee-survey-response", says: "What the people who asked for help thought of it" }],
    },
  ],
  left: [
    {
      activity: E8_7_5_1, because: "worked out from other records",
      says: "How many requests come in, of which kind, at which hours and how long they wait is counted from the requests and failures already on record, and the activity itself settles nothing beyond that count",
    },
    {
      activity: E8_7_5_5, because: "no record type yet", type: "it-customer-need",
      says: "Its result is a statement of the help that is missing, who goes without it and what that costs them, and no record can hold such a need today; a purchase request would keep only the price of one way to meet it",
    },
  ],
};
