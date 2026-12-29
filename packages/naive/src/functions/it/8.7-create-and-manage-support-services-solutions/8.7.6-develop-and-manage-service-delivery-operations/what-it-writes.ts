// What the activities of 8.7.6 that write no record today are to write (../../writing.ts).
import { Artifact } from "../../../../records/types/artifact.record.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { ServiceRequest } from "../../../../records/types/service-request.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { E8_7_6_1, E8_7_6_2, E8_7_6_3, E8_7_6_4, E8_7_6_6, E8_7_6_7 } from "../../handles.ts";
import { A_PERSON, type ProcessWriting, THE_CLOCK, THE_RUN } from "../../writing.ts";

export const writing: ProcessWriting = {
  writes: [
    {
      activity: E8_7_6_1,
      writes: [
        {
          act: "modify", record: Service, one: "each service that people reach online",
          fields: {
            "health_check.tries": { from: [A_PERSON], says: "The address or action that is tried to see whether the service answers" },
            "health_check.every_minutes": { from: ["service.outage_impact[].after_hours", A_PERSON], says: "How often it is tried, well inside the time before an outage starts to cost something" },
            "health_check.expects": { from: [A_PERSON], says: "The answer that counts as up" },
            "alert_route[].who": { from: ["service.owner"], says: "Who is told when it does not answer, the owner first and then whoever steps in" },
            "alert_route[].how": { from: [A_PERSON], says: "A call, a message or whatever that person is sure to notice" },
            "alert_route[].after_minutes": { from: [A_PERSON], says: "How long the one before is given to answer" },
          },
        },
        {
          act: "create", record: Metric, one: "one for each thing the online services are watched for, such as the share of time they answer and how fast",
          fields: {
            "name": { from: [THE_RUN], says: "What the figure is called, such as time up" },
            "information_need": { from: [THE_RUN], says: "Whether people can use the service when they need it" },
            "kind": { from: [THE_RUN], says: "Read against a line, since there is an answer that is good enough" },
            "attribute": { from: [THE_RUN], says: "Whether it answers, or how quickly" },
            "measurement_function": { from: ["service.operating_schedule.days"], says: "Checks that got the right answer as a share of all checks made in the hours the service must be up" },
            "unit": { from: [THE_RUN], says: "Percent, or seconds" },
            "frequency": { from: [THE_RUN], says: "Daily for a service whose absence hurts within hours, weekly for the others" },
            "target.value": { from: [A_PERSON], says: "The figure the service is expected to reach" },
            "target.direction": { from: [THE_RUN], says: "Up for the time it answers, down for how long it takes" },
            "decision_criteria": { from: [A_PERSON], says: "The slowness or the time down that is no longer normal and calls for a repair" },
            "owner": { from: ["service.owner"], says: "Whoever answers for the service" },
            "defined_on": { from: [THE_CLOCK], says: "The day the check starts to count this way" },
          },
        },
        {
          act: "create", record: MetricReading, one: "one for each watched service, for each day or week and each figure",
          fields: {
            "metric": { from: [THE_RUN], says: "Which of the figures above it is" },
            "entity": { from: ["service.id"], says: "The service that was tried" },
            "as_of": { from: [THE_CLOCK], says: "The day, or the last day of the week, it covers" },
            "value": { from: [THE_RUN], says: "What the checks showed" },
            "count": { from: [THE_RUN], says: "How many checks it rests on" },
            "source": { from: [THE_RUN], says: "The tool that made the checks" },
          },
        },
      ],
      inputs: [
        {
          record: Service, enough: { fields: ["owner", "operating_schedule.days"], says: "The service has an owner and says on which days and hours it must be up" },
          missing: { does: "wait", says: "There is no online service yet that could be tried" },
          weak: { does: "go on", says: "A service with no hours is watched day and night, and one with no owner alerts the founder" },
          changed: { does: "open again", says: "New hours or a new owner change what counts as down and who is woken" },
          takenBack: { does: "open again", says: "The checks on a service that has been switched off are stopped, and its past figures stay" },
        },
        {
          record: Connection, enough: { fields: ["status", "failure.blocks"], says: "Each outside system says whether it is working and what stops when it does not" },
          missing: { does: "go on", says: "The service then leans on nothing outside, and only the service itself is tried" },
          weak: { does: "go on", says: "An outside system that does not say what stops without it is watched and marked as of unknown weight" },
          changed: { does: "open again", says: "When a service comes to lean on another outside system, the check is made to try that too" },
          takenBack: { does: "open again", says: "The part of the check that tried this outside system is taken out" },
        },
      ],
      done: "Each online service has a check that runs, somebody who is told when it fails, and a first figure for how it did",
    },
    {
      activity: E8_7_6_3,
      writes: [{
        act: "create", record: DecisionRecord, one: "one for each stretch of time in which the services bring more work than the people and systems can carry",
        fields: {
          "question": { from: ["service.name", "people.people[].hours_per_week"], says: "What gives way in those weeks, with the work expected beside the hours there are" },
          "options": { from: [THE_RUN], says: "What could be moved, put off, handed to an agent, bought in or turned away" },
          "reasons[].claim": { from: ["service-request.requested_at", "service.outage_impact[].loss", "configuration-item.capacity_limit.value"], says: "For each option, what it frees and what is lost by it" },
          "assigned_to": { from: ["service.owner"], says: "The role that answers for the services which compete, or the founder when several do" },
          "due": { from: [THE_CLOCK], says: "The last day on which the choice still helps" },
          "status": { from: [THE_RUN], says: "Open until a person has said which work waits, and decided from then on" },
          "answer": { from: [A_PERSON], says: "What is moved, put off, handed on, bought in or turned away in those weeks" },
          "provenance.approved_by": { from: [A_PERSON], says: "Who settled which work gives way" },
          "provenance.approved_at": { from: [THE_CLOCK], says: "The day it was settled, while there was still time to act on it" },
        },
      }],
      inputs: [
        {
          record: Service, enough: { fields: ["name", "owner", "outage_impact[].loss"], says: "Each service says who answers for it and what is lost without it" },
          missing: { does: "wait", says: "Work can't be weighed between services when none is on record" },
          weak: { does: "go on", says: "A service that does not say what is lost without it is shown with that blank, so the person choosing sees it" },
          changed: { does: "open again", says: "The options are weighed once more when a service turns out to matter more or less than stated" },
          takenBack: { does: "open again", says: "The work that service brought is taken out, which may leave room enough for the rest" },
        },
        {
          record: People, enough: { fields: ["people[].id", "people[].hours_per_week"], says: "Each person's weekly hours are known" },
          missing: { does: "ask", says: "Human capital is asked who runs the services, since hours of work can only be set against hours of people" },
          weak: { does: "ask", says: "Human capital is asked for the missing hours, because a guess here would hide that the work does not fit" },
          changed: { does: "open again", says: "More or fewer hours can close or open the gap the question is about" },
          takenBack: { does: "open again", says: "The hours of whoever has left are taken off, and the question is put with what remains" },
        },
        {
          record: ServiceRequest, enough: { fields: ["service", "requested_at"], says: "Each request names its service and its day" },
          missing: { does: "go on", says: "The work ahead is then the owner's estimate, and the reasons say that nothing has been counted" },
          weak: { does: "go on", says: "A request that names no service is counted as work for all of them together" },
          changed: { does: "keep", says: "The question was put on what was known that day, and one corrected request does not change it" },
          takenBack: { does: "keep", says: "One request fewer is within the margin the estimate already has" },
        },
        {
          record: ConfigurationItem, enough: { fields: ["services", "capacity_limit.value"], says: "Each system says which services run on it and how much it can carry" },
          missing: { does: "go on", says: "Only people's hours are weighed, and the reasons say that the systems were not looked at" },
          weak: { does: "go on", says: "A system with no known limit is named as something that may run full without warning" },
          changed: { does: "open again", says: "A larger plan or a lower limit changes how much work the systems can take" },
          takenBack: { does: "open again", says: "Options that leaned on that system are removed" },
        },
      ],
      done: "For every stretch in which the work does not fit a person has said what gives way, having seen what each option frees and what is lost by it",
      waits: [{ type: "ranking", says: "The standing order of the services, for when not all the work fits" }],
    },
    {
      activity: E8_7_6_4,
      writes: [{
        act: "create", record: MetricReading, one: "one for each system part and each figure it is tracked by, on each day it is read",
        fields: {
          "metric": { from: ["metric.id"], says: "The figure that is read, such as storage in use or time to answer" },
          "entity": { from: ["configuration-item.id"], says: "The part of the systems it is about" },
          "as_of": { from: [THE_CLOCK], says: "The day it is read" },
          "value": { from: [THE_RUN], says: "What the system or its supplier's usage page shows that day" },
          "unit": { from: ["configuration-item.capacity_limit.unit", "metric.unit"], says: "The same unit as the limit, so that the two can be set side by side" },
          "source": { from: [THE_RUN], says: "The page or report the figure was read from" },
          "note": { from: [A_PERSON, THE_RUN], says: "What changed since the reading before and lies behind any jump, or that nothing did" },
        },
      }],
      inputs: [
        {
          record: ConfigurationItem, enough: { fields: ["capacity_limit.value", "capacity_limit.unit"], says: "The part says how much it can carry, and in what unit" },
          missing: { does: "wait", says: "Until the parts the systems are made of are listed, nobody knows where to read" },
          weak: { does: "go on", says: "A part with no known limit is read all the same, and the reading says that its room can't be told" },
          changed: { does: "keep", says: "What was in use on a day stays true when the limit is raised later" },
          takenBack: { does: "keep", says: "Past figures of a part that has gone are history, and no new ones are read" },
        },
        {
          record: Metric, enough: { fields: ["attribute", "unit", "frequency"], says: "The measure says what is read, in what unit and how often" },
          missing: { does: "wait", says: "A figure of no agreed measure can't be compared with the next, so reading starts once the limits of the systems have been given their measures" },
          weak: { does: "go on", says: "A measure that does not say how often it is read is read once a month" },
          changed: { does: "keep", says: "Readings taken the old way stay under the old measure, and new ones start under the new" },
          takenBack: { does: "keep", says: "The readings stand and the series ends with the last of them" },
        },
      ],
      done: "Each system part that can run full or slow has a dated figure for the period, or a stated reason that it could not be read",
    },
    {
      activity: E8_7_6_6,
      writes: [{
        act: "create", record: Artifact, one: "one for each report or screen made for somebody who has asked to see a figure or answers for one; the regular report on the services and the yearly statement are made elsewhere",
        fields: {
          "title": { from: ["metric.information_need", "service-request.title"], says: "What it shows, said as the question it answers" },
          "kind": { from: [A_PERSON], says: "A screen that is looked at often, a document that is read once, or slides for a meeting" },
          "format": { from: [THE_RUN], says: "The form the reader can open" },
          "function": { from: [THE_RUN], says: "IT, which made it" },
          "audience": { from: ["metric.owner", "service-request.requested_by"], says: "Which sort of reader it is for, such as the founder, the team or the board" },
          "url": { from: [THE_RUN], says: "Where its readers find it" },
          "built_from[].record": { from: ["metric.id", "metric-reading.id"], says: "Each record the figures in it were taken from" },
          "built_at": { from: [THE_CLOCK], says: "When this copy was made, so that a reader sees how old it is" },
          "published": { from: [A_PERSON], says: "Yes, from the moment its readers can open it" },
        },
      }],
      inputs: [
        {
          record: Metric, enough: { fields: ["information_need", "owner"], says: "The measure says which question it answers and who needs the answer" },
          missing: { does: "wait", says: "With no measure agreed there is no question a report could answer" },
          weak: { does: "go on", says: "A figure that nobody answers for has no reader yet and goes into no report until somebody does" },
          changed: { does: "open again", says: "A new owner or a new question means another reader or another layout" },
          takenBack: { does: "open again", says: "The figure is taken out of the report, and a report with nothing left is not made again" },
        },
        {
          record: MetricReading, enough: { fields: ["value", "as_of"], says: "There is a figure, and the day it is for" },
          missing: { does: "wait", says: "An empty report tells a decision maker nothing, so it is made once there is a first figure" },
          weak: { does: "go on", says: "A figure with no day beside it is left out, and the report says that it is missing" },
          changed: { does: "keep", says: "A copy shows what was known when it was made, and newer figures go into the next one" },
          takenBack: { does: "open again", says: "A copy that shows a withdrawn figure is made again without it" },
        },
        {
          record: ServiceRequest, enough: { fields: ["requested_by", "description"], says: "The request says who wants to see what" },
          missing: { does: "go on", says: "Nobody has asked for a view of their own, so only the owners of the measures get one" },
          weak: { does: "go on", says: "When the wish is unclear, the person gets the standing report and is asked what it lacks" },
          changed: { does: "open again", says: "The view is made to fit what the person now wants to see" },
          takenBack: { does: "keep", says: "The copy that was made stays on record, and no fresh one follows" },
        },
      ],
      done: "Each person who decides on a figure has a view that shows it, and the view names the records and the day it was made from",
      waits: [
        { type: "artifact", says: "Whether a copy shows private details, who by name received it and the day it must be destroyed" },
        { type: "it-calendar-entry", says: "How often a fresh copy is owed" },
      ],
    },
    {
      activity: E8_7_6_7,
      writes: [{
        act: "ask", record: AuditFinding, one: "one for each weak spot seen in what the business's software runs on, such as a device that missed an update, an open door in the network or an outside tool that can reach more than agreed; a weakness inside an application is found when that application is gone through",
        fields: {
          "title": { from: [THE_RUN], says: "The weak spot in one line, with the system it is in" },
          "criterion": { from: ["policy.rules[].text", "configuration-item.baseline.settings"], says: "The rule or the agreed setting it departs from" },
          "condition": { from: ["configuration-item.version", "connection.access.writes[].scope"], says: "What was really found, such as the version in use or what an outside tool may change" },
          "effect": { from: ["configuration-item.data_class", "configuration-item.services"], says: "Which data could get out and which services could stop" },
          "grade": { from: [A_PERSON], says: "How serious it is, graver when the data is sensitive or the way in is open to anybody" },
          "owner": { from: ["configuration-item.owner"], says: "Whoever answers for that system has to put it right" },
          "due": { from: [THE_CLOCK], says: "The day it must be fixed by, within days when it could be used already" },
          "status": { from: [THE_RUN], says: "Open, since it was only just found" },
        },
      }],
      inputs: [
        {
          record: ConfigurationItem, enough: { fields: ["owner", "baseline.version", "baseline.settings"], says: "Each system names its owner and the version and settings that were agreed" },
          missing: { does: "wait", says: "What is not on the list of systems can't be watched, so the list comes first" },
          weak: { does: "go on", says: "A system with no agreed settings is held against its supplier's own advice, and the finding says that nothing had been agreed" },
          changed: { does: "open again", says: "New agreed settings are held against the running system once more" },
          takenBack: { does: "open again", says: "Weak spots of a system that is switched off are put up for closing" },
        },
        {
          record: Policy, enough: { fields: ["topic", "rules[].text"], says: "The security rules are written so that one can see whether they are kept" },
          missing: { does: "go on", says: "Only agreed settings are checked, and each finding says that the business has no written security rule yet" },
          weak: { does: "go on", says: "A rule too vague to tell kept from broken is named to its owner and not used against a system" },
          changed: { does: "open again", says: "The systems the new rule covers are looked at under its new wording" },
          takenBack: { does: "open again", says: "A finding that rested on that rule alone is put up for withdrawal" },
        },
        {
          record: Connection, enough: { fields: ["access.reads[].scope", "access.writes[].scope"], says: "Each outside tool says what it may read and change" },
          missing: { does: "go on", says: "No outside tool reaches into the systems, so only the business's own are examined" },
          weak: { does: "go on", says: "A tool whose reach is not written down is itself reported as a weak spot" },
          changed: { does: "open again", says: "A tool that was given more reach is looked at again" },
          takenBack: { does: "open again", says: "It is checked that the tool really can no longer get in, and its open weak spots are settled" },
        },
      ],
      done: "Every active system was looked at in the period, and each weak spot found has been handed to Risk and compliance with an owner and a day",
      waits: [
        { type: "security-alert", says: "Each warning that came in, who read it and whether it was real" },
        { type: "user-account", says: "Who can still sign in to which system, to hold against who should" },
      ],
    },
  ],
  left: [
    {
      activity: E8_7_6_2, because: "no record type yet", type: "job-run",
      says: "Its result is how each background job went, those that never started included, and no record can hold one run of a job; the calendar the jobs run by is missing too, and only a run that hurt a service becomes an incident",
    },
  ],
};
