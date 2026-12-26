// What the activities of 8.1.5 that write no record today are to write (../../writing.ts).
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { Contract } from "../../../../records/types/contract.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Incident } from "../../../../records/types/incident.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { ServiceLevel } from "../../../../records/types/service-level.record.ts";
import { ServiceRequest } from "../../../../records/types/service-request.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { E8_1_5_1, E8_1_5_2, E8_1_5_4, E8_1_5_5, E8_1_5_6, E8_1_5_7 } from "../../handles.ts";
import { A_PERSON, type ProcessWriting, THE_CLOCK, THE_RUN } from "../../writing.ts";

export const writing: ProcessWriting = {
  writes: [
    {
      activity: E8_1_5_1,
      writes: [{
        act: "create", record: Requirement, one: "one for each thing the work needs from a running service, such as its hours, its speed or how soon help comes",
        fields: {
          "statement": { from: ["service.name", "service-request.description", A_PERSON], says: "The service and the figure the work needs from it, such as the shop being open to orders from 8 in the morning to 10 at night every day" },
          "derives_from": { from: ["goal.id"], says: "The goal that would suffer if the service fell below that figure" },
          "constrains": { from: [THE_RUN], says: "The IT function, which has to keep the service at that figure" },
          "verified_by.kind": { from: [THE_RUN], says: "Whether a reading from the service settles it, or a person who uses it has to say" },
          "owner": { from: ["service.owner", A_PERSON], says: "The person who agrees when the figure may be lowered" },
        },
      }],
      inputs: [
        {
          record: Service, enough: { fields: ["name", "users"], says: "The service is named, and so is who depends on it" },
          missing: { does: "wait", says: "The business runs no service that anyone could ask something of" },
          weak: { does: "wait", says: "Until it is known who depends on the service there is nobody to ask what they need from it" },
          changed: { does: "open again", says: "The people who now depend on the service are asked what they need from it" },
          takenBack: { does: "open again", says: "What was asked of the withdrawn service is put forward for deletion or carried to the one that took over" },
        },
        {
          record: Goal, enough: { fields: ["statement"], says: "There is at least one goal the service can be tied to" },
          missing: { does: "ask", says: "Strategy is asked for the goal, because better service costs money and something has to make it worth paying for" },
          weak: { does: "ask", says: "Strategy is asked to state the goal in a sentence, so that a figure can be tied to it" },
          changed: { does: "open again", says: "The owner says whether the service has to do more or may now do with less" },
          takenBack: { does: "open again", says: "A figure that only that goal made worth paying for is asked about again" },
        },
        {
          record: ServiceRequest, enough: { fields: ["service", "description"], says: "Past requests say which service they were about and what people wanted" },
          missing: { does: "go on", says: "Nobody has asked for anything yet, so the figures come only from the people who depend on the service" },
          weak: { does: "go on", says: "A request that doesn't say which service it was about is not used as a sign of what people need" },
          changed: { does: "keep", says: "One corrected request rarely moves a figure that a whole group needs" },
          takenBack: { does: "keep", says: "The figure was agreed with the people who use the service, and one withdrawn request doesn't undo that" },
        },
      ],
      done: "Each service that people depend on has at least one figure its users need from it, with an owner and a goal behind it",
      waits: [{ type: "it-customer-need", says: "Who asked for each figure, which is seldom the person who answers for it" }],
    },
    {
      activity: E8_1_5_2,
      writes: [{
        act: "create", record: Forecast, one: "one for each service whose use could outgrow what the business pays for",
        fields: {
          "kind": { from: [THE_RUN], says: "A look ahead at demand and not at money" },
          "status": { from: [THE_RUN], says: "Draft, until whoever answers for the service agrees with the figures" },
          "scenario": { from: [A_PERSON], says: "Which future is assumed, such as hiring as planned" },
          "period_start": { from: ["metric-reading.as_of", THE_CLOCK], says: "The first day looked at, right after the last period that was counted" },
          "period_end": { from: [A_PERSON], says: "The last day looked at, which reaches past the next renewal of what is paid for" },
          "granularity": { from: [THE_RUN], says: "Months for a service that grows fast, quarters for the rest" },
          "assumptions": { from: ["team-plan.roles", A_PERSON], says: "The hires, launches and customer growth that have to happen for the figures to come true, and anything corrected since the last forecast missed" },
          "lines[].period": { from: [THE_CLOCK], says: "The month or quarter the figure is for" },
          "lines[].measure": { from: ["service.name"], says: "The service and what is counted, such as people using the shared calendar" },
          "lines[].quantity": { from: ["metric-reading.value", "service-request.requested_at", "team-plan.roles"], says: "How many are expected, carried on from today's count and the people about to join" },
          "owner": { from: ["service.owner"], says: "Whoever answers for the service, as they will have to have enough of it" },
        },
      }],
      inputs: [
        {
          record: Service, enough: { fields: ["name", "owner"], says: "The service has a name and an owner who will stand behind the figures" },
          missing: { does: "wait", says: "Demand is always for something, and no service has been listed" },
          weak: { does: "wait", says: "Somebody has to answer for the service before its use can be planned for" },
          changed: { does: "open again", says: "If the service now does more or serves other people, its expected use is worked out again" },
          takenBack: { does: "keep", says: "The forecast shows what was expected before the service was withdrawn" },
        },
        {
          record: MetricReading, enough: { fields: ["value", "as_of"], says: "How much the service was used has been counted at least once, on a known day" },
          missing: { does: "go on", says: "The figures start from the number of people who should be using the service, and the assumptions say that nobody has counted" },
          weak: { does: "go on", says: "A count with no date is not carried forward, and the assumptions say so" },
          changed: { does: "open again", says: "The figures are drawn again from the corrected count" },
          takenBack: { does: "open again", says: "The starting point falls away, so the figures go back to the number of people expected" },
        },
        {
          record: ServiceRequest, enough: { fields: ["service", "requested_at"], says: "Requests can be sorted by service and by the day they came in" },
          missing: { does: "go on", says: "No request shows a trend, so growth comes from the plan for the team alone" },
          weak: { does: "go on", says: "Requests with no day are counted in the total and not in the trend" },
          changed: { does: "keep", says: "The next forecast picks the correction up, as one request hardly moves the figures" },
          takenBack: { does: "keep", says: "A cancelled request is left out next time and this forecast stands as it was made" },
        },
        {
          record: TeamPlan, enough: { fields: ["roles[].status", "roles[].needed_by"], says: "The plan says which roles are filled, which are still to come and by when" },
          missing: { does: "go on", says: "The assumptions say that the team is taken to stay the size it is" },
          weak: { does: "go on", says: "Roles with no time set are left out of the figures and named in the assumptions" },
          changed: { does: "open again", says: "The people joining or leaving are counted in again" },
          takenBack: { does: "open again", says: "The figures are redone with only the people who are here today" },
        },
      ],
      done: "For each service there is a figure for every month or quarter ahead, and a list of what has to come true for it",
      waits: [
        { type: "forecast", says: "A line of a forecast can name a product and not a service, so the service stands only in the words of the line" },
        { type: "variance-explanation", says: "How far out the last forecast was, and why" },
      ],
    },
    {
      activity: E8_1_5_4,
      writes: [{
        act: "create", record: ServiceLevel, one: "one for each service the business's own people are promised something about",
        fields: {
          "name": { from: ["service.name"], says: "The service the promise is about, by the name people know it by" },
          "kind": { from: [THE_RUN], says: "A promise inside the business, not one made to a customer" },
          "status": { from: [THE_RUN], says: "Draft, as nobody has agreed to it on either side" },
          "targets[].id": { from: [THE_RUN], says: "A short name for each thing that is promised" },
          "targets[].measures": { from: ["requirement.statement"], says: "What is measured, such as the time until somebody answers" },
          "targets[].target": { from: ["requirement.statement", "metric-reading.value", A_PERSON], says: "The line to keep: what the work needs, unless the service has never come near it" },
          "targets[].window": { from: [A_PERSON], says: "Whether the line is held to over a week, a month or longer" },
          "targets[].method": { from: ["metric-reading.source", THE_RUN], says: "How the figure is worked out and which record or tool it is read from" },
          "service_hours": { from: ["service.operating_schedule"], says: "The hours in which the promise holds, never longer than the service is watched" },
          "exclusions": { from: [A_PERSON], says: "What does not count as a miss, starting with maintenance that people were warned of" },
          "review_cycle": { from: [A_PERSON], says: "How often the results are put before whoever decides" },
          "owner": { from: ["service.owner"], says: "The person who has to explain a miss" },
        },
      }],
      inputs: [
        {
          record: Service, enough: { fields: ["name", "owner", "operating_schedule.days"], says: "The service has an owner, and the days it is kept up are known" },
          missing: { does: "wait", says: "There is no service to make a promise about" },
          weak: { does: "ask", says: "Whoever runs the service is asked who answers for it and on which days it is watched, as no promise can hold while nobody is looking" },
          changed: { does: "open again", says: "The hours, the owner and the lines are matched to the service as it now runs" },
          takenBack: { does: "open again", says: "A promise about a service that has gone is put forward to be retired" },
        },
        {
          record: Requirement, enough: { fields: ["statement"], says: "It is written down what the work needs from the service" },
          missing: { does: "wait", says: "A line drawn with no need behind it is either too costly or no use to anyone" },
          weak: { does: "wait", says: "The person who has the need gives a figure for it first" },
          changed: { does: "open again", says: "The line drawn for that need is set again" },
          takenBack: { does: "open again", says: "The line that nobody needs any longer is taken out of the promise" },
        },
        {
          record: MetricReading, enough: { fields: ["value", "source"], says: "What the service reaches now has been measured, and it is known where the figure came from" },
          missing: { does: "go on", says: "The lines rest on the need alone, and the draft says that nobody knows yet whether they can be kept" },
          weak: { does: "go on", says: "A figure from an unknown source doesn't decide where a line goes" },
          changed: { does: "open again", says: "If the corrected figure shows that a line was never reachable, the line is talked over again" },
          takenBack: { does: "open again", says: "The line that leaned on that figure is marked as untested" },
        },
      ],
      done: "Everything promised about a service has a line to keep, a way to measure it and a named person who answers for it",
      waits: [{ type: "service-level", says: "Which service the lines belong to, as a link and not only as a name" }],
    },
    {
      activity: E8_1_5_5,
      writes: [{
        act: "modify", record: Contract, one: "each signed agreement for software, hardware or support that the staff rely on",
        fields: {
          "terms[].id": { from: [THE_RUN], says: "A short name for each promise in the agreement" },
          "terms[].kind": { from: ["contract.document"], says: "Whether it is something that must be done, may be done or must not be done. An option to extend is something that may be done" },
          "terms[].text": { from: ["contract.document"], says: "The promise in plain words, such as help by phone on working days or a visit within two days" },
          "terms[].on": { from: ["contract.document"], says: "Whether the supplier or the business is held to it" },
          "ends": { from: ["contract.document"], says: "The day the agreed term is over. For a plan paid by the month it is the end of the month already paid" },
          "renewal": { from: ["contract.document"], says: "Whether it carries on when nobody says anything" },
          "notice_days": { from: ["contract.document"], says: "How long before the end the business has to speak up, with zero when it can leave at any time" },
        },
      }],
      inputs: [
        {
          record: Contract, enough: { fields: ["title", "counterparty", "document"], says: "It is known who the agreement is with and where the signed text is kept" },
          missing: { does: "wait", says: "Nothing has been signed with an IT supplier, so there is no agreement to keep up to date" },
          weak: { does: "ask", says: "Whoever signed it is asked for the signed text, because the terms are read from it and never from memory" },
          changed: { does: "open again", says: "When a new text is signed, the terms and dates are read again from it" },
          takenBack: { does: "keep", says: "The terms stay readable on an agreement that has ended, as somebody may still have to prove what was promised" },
        },
        {
          record: Service, enough: { fields: ["name", "supplier"], says: "Each service that is bought in names who it is bought from" },
          missing: { does: "go on", says: "The terms are read all the same, though nothing yet shows which work rests on the agreement" },
          weak: { does: "go on", says: "Agreements are still read, though nobody can say which work would stop if one ran out" },
          changed: { does: "open again", says: "If the service now comes from another supplier, the old agreement is checked for the day it can be ended" },
          takenBack: { does: "open again", says: "The business may be paying for something nobody uses, so the last day to give notice is looked up" },
        },
        {
          record: Supplier, enough: { fields: ["party", "status"], says: "The supplier can be matched to the other side of the agreement, and it is known whether it is still approved" },
          missing: { does: "go on", says: "The agreement is matched by the name on the signed text until the supplier has been listed" },
          weak: { does: "go on", says: "The match is made by name, and the owner of the service confirms it" },
          changed: { does: "open again", says: "A supplier that has been suspended sends the owner back to the terms for ending the agreement" },
          takenBack: { does: "keep", says: "The agreement binds both sides whether or not the supplier is still on the list" },
        },
      ],
      done: "For each agreement a person can see what help was promised, when it ends and the last day to say no to another term",
      waits: [{ type: "supplier-contract", says: "Each change agreed since signing, and who looks after the agreement as a whole" }],
    },
    {
      activity: E8_1_5_6,
      writes: [{
        act: "modify", record: ServiceLevel, one: "each draft promise about a service, once those who use it and whoever runs it have agreed on it",
        fields: {
          "targets[].target": { from: ["service-level.targets", "requirement.statement", A_PERSON], says: "The line both sides settled on, which can lie between what was asked for and what was first offered" },
          "remedy": { from: ["service.outage_impact", A_PERSON], says: "What the people let down by a miss get, which inside a business is an explanation and a fix and seldom money" },
          "effective_from": { from: [A_PERSON], says: "The day from which a miss counts as a miss" },
          "status": { from: [A_PERSON], says: "Approved, once a person has said yes to it. A founder who stands on both sides says it once" },
        },
      }],
      inputs: [
        {
          record: ServiceLevel, enough: { fields: ["name", "owner", "targets[].target", "targets[].method"], says: "There is a draft with a line for each thing promised, a way to measure it and somebody who will answer for it" }, calls: { "kind": "internal", "status": "draft" },
          missing: { does: "wait", says: "The two sides need a draft in front of them before there is anything to talk over" },
          weak: { does: "wait", says: "Nobody can say yes to a line that can't be measured, so the draft is finished first" },
          changed: { does: "open again", says: "A draft that was altered after the talk goes back to both sides" },
          takenBack: { does: "open again", says: "Those who were counting on the promise are told that it will not come into force" },
        },
        {
          record: Service, enough: { fields: ["users", "owner"], says: "It is known who depends on the service and who runs it, which are the two sides that have to agree" },
          missing: { does: "wait", says: "An agreement about a service that is not on the list would bind nobody" },
          weak: { does: "wait", says: "One of the two sides is unknown, so there is no one to agree with" },
          changed: { does: "open again", says: "New users or a new owner have promised nothing yet, so they are asked for their own yes" },
          takenBack: { does: "open again", says: "Both sides are told that the service the promise was about is gone" },
        },
        {
          record: Requirement, enough: { fields: ["statement"], says: "What the users asked for stands beside what is offered to them" },
          missing: { does: "go on", says: "The talk starts from the draft alone, and the users say there and then whether it is enough for their work" },
          weak: { does: "go on", says: "A need with no figure in it is read out, and the users name the figure in the talk" },
          changed: { does: "open again", says: "If the work now needs more than was agreed, the two sides sit down again" },
          takenBack: { does: "keep", says: "What was agreed holds until one of the sides asks to change it" },
        },
      ],
      done: "A person has said yes to every line of the promise, and it has a first day and a word on what follows a miss",
      waits: [
        { type: "service-level", says: "The yes of the people who use the service, apart from that of whoever runs it, and what they must do for the promise to hold" },
        { type: "unit-agreement", says: "Which work is served first when two things break at once" },
      ],
    },
    {
      activity: E8_1_5_7,
      writes: [{
        act: "create", record: ChangeRequest, one: "one for each lasting improvement to a running service that its results over several periods, or a fault that keeps coming back, point to. A single miss is put right by itself elsewhere",
        fields: {
          "title": { from: [THE_RUN], says: "The improvement in a few words" },
          "description": { from: ["incident.resolution", THE_RUN], says: "What would be done differently in the service, or in the way it is looked after" },
          "type": { from: [THE_RUN], says: "A normal change that is judged by itself, as an improvement is never an emergency" },
          "reason": { from: ["service-level.targets", "metric-reading.value", "incident.cause"], says: "The line that is missed again and again and by how much, or the fault that keeps coming back" },
          "services": { from: ["service.id", "incident.services"], says: "The services that would get better" },
          "status": { from: [THE_RUN], says: "Draft, until whoever answers for the service puts it before the person who says yes or no" },
        },
      }],
      inputs: [
        {
          record: Service, enough: { fields: ["name", "owner"], says: "The service is running and somebody answers for it" },
          missing: { does: "wait", says: "The business has no service in use that could be bettered" },
          weak: { does: "wait", says: "An improvement needs somebody to carry it to the person who decides, so an owner is named first" },
          changed: { does: "open again", says: "A service that has changed may have the improvement already, or no longer need it" },
          takenBack: { does: "open again", says: "Improvements to a service that has gone are put forward to be cancelled" },
        },
        {
          record: ServiceLevel, enough: { fields: ["name", "targets[].target"], says: "It has been agreed how well the service should run" }, calls: { "kind": "internal", "status": "approved" },
          missing: { does: "go on", says: "Only faults that keep coming back point to an improvement, and the reason says that no line had been promised" },
          weak: { does: "go on", says: "A promise with no line to keep can't be missed, so it gives no reason to change anything" },
          changed: { does: "open again", says: "The results are held against the new line, which may turn a pass into a miss" },
          takenBack: { does: "keep", says: "A proposed improvement is judged by itself, as the service may be worth bettering with no promise behind it" },
        },
        {
          record: MetricReading, enough: { fields: ["value", "as_of"], says: "There is a measured result for the service, with its day" },
          missing: { does: "go on", says: "Repeated faults are the only sign there is, and the reason says that nothing was measured" },
          weak: { does: "go on", says: "An undated result is not used as a reason to change anything" },
          changed: { does: "open again", says: "If the corrected result kept the line after all, the improvement has to find another reason" },
          takenBack: { does: "open again", says: "An improvement that rested on that result alone is put forward to be cancelled" },
        },
        {
          record: Incident, enough: { fields: ["services", "cause"], says: "The fault names the service it hit and what caused it" },
          missing: { does: "go on", says: "Nothing has broken so far, so an improvement needs a line that was missed more than once, and without one nothing begins" },
          weak: { does: "go on", says: "The reason says that the fault keeps coming back and that its cause is not known" },
          changed: { does: "open again", says: "A newly found cause may call for another remedy than the one proposed" },
          takenBack: { does: "open again", says: "The fault is taken out of the reason, and one fault fewer may mean there is no pattern" },
        },
      ],
      done: "Each line missed more than once and each fault that came back has an improvement put forward for somebody to say yes or no to",
      waits: [
        { type: "change-request", says: "A link to each result, fault or review that pointed to the improvement" },
        { type: "change-assessment", says: "What the improvement would cost, and the figure before and after it" },
        { type: "ranking", says: "Which improvement comes before which other one" },
      ],
    },
  ],
  left: [],
};
