// What the activities of 8.1.7 that write no record today are to write (../../writing.ts).
import { Artifact } from "../../../../records/types/artifact.record.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Incident } from "../../../../records/types/incident.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { ServiceLevel } from "../../../../records/types/service-level.record.ts";
import { ServiceRequest } from "../../../../records/types/service-request.record.ts";
import { E8_1_7_1, E8_1_7_2, E8_1_7_3, E8_1_7_4 } from "../../handles.ts";
import { A_PERSON, type ProcessWriting, THE_CLOCK, THE_RUN } from "../../writing.ts";

export const writing: ProcessWriting = {
  writes: [
    {
      activity: E8_1_7_2,
      writes: [
        {
          act: "create", record: DecisionRecord, one: "one for each service that missed what its users were told to expect",
          fields: {
            "question": { from: ["service.name", "service-level.targets", "service.request_time", "service.operating_schedule"], says: "What to do about this miss, naming the service, what was promised and what people got" },
            "options": { from: [THE_RUN], says: "Fix the cause, live with it, or change what people are told to expect" },
            "reasons[].claim": { from: ["incident.impact", "incident.cause", "service-request.fulfilled_at"], says: "Who was hurt and how badly, what caused it and whether it has happened before" },
            "due": { from: ["incident.priority", A_PERSON], says: "When the choice has to be made, soonest for the miss that hurts most" },
            "answer": { from: [A_PERSON], says: "Which of the three the founder chose" },
            "provenance.approved_by": { from: [A_PERSON], says: "Who chose it" },
            "provenance.approved_at": { from: [THE_CLOCK], says: "The moment the choice was made" },
            "status": { from: [THE_RUN], says: "Decided, as soon as the founder has answered" },
          },
        },
        {
          act: "ask", record: CorrectiveAction, one: "one for each miss whose cause is to be fixed",
          onlyIf: "the founder chose to fix the cause, and not to live with the miss or to change what people are told",
          fields: {
            "title": { from: ["service.name"], says: "The service and what is to be put right" },
            "trigger": { from: [THE_RUN], says: "An incident when one lay behind the miss, a complaint when people reported slow answers, and otherwise something else" },
            "root_cause": { from: ["incident.cause", A_PERSON], says: "The condition that let the service fall short, and never the name of a person" },
            "steps[].id": { from: [THE_RUN], says: "A number for each step" },
            "steps[].step": { from: [A_PERSON], says: "What will be done so that it does not happen again" },
            "steps[].owner": { from: ["service.owner", A_PERSON], says: "The one person or role that does the step" },
            "steps[].due": { from: [A_PERSON], says: "The day the step is to be finished" },
            "owner": { from: ["service-level.owner", "service.owner"], says: "Whoever answers for the promise that was missed, or for the service where nobody is named" },
            "decision": { from: [THE_RUN], says: "The choice to fix it, which this plan carries out" },
          },
        },
      ],
      inputs: [
        {
          record: Service, enough: { fields: ["name", "owner"], says: "The service that fell short is named, and somebody answers for it" },
          missing: { does: "wait", says: "With no service listed nobody was promised anything, so nothing can have been missed" },
          weak: { does: "ask", says: "The founder is asked who answers for the service, because the steps that follow need a name on them" },
          changed: { does: "keep", says: "The miss is judged by what people were told at the time, and a new promise counts from the day it is made" },
          takenBack: { does: "open again", says: "The open steps for a service that has ended are put up for cancelling" },
        },
        {
          record: ServiceLevel, enough: { fields: ["targets[].target", "targets[].method"], says: "The promise inside the business is in force, with a line and a way to measure it" }, calls: { "kind": "internal", "status": "approved" },
          missing: { does: "go on", says: "A miss is judged by the hours and the request time the service itself states, and where it states none nothing was missed" },
          weak: { does: "go on", says: "A line that nobody can measure is not called missed, and its owner is told why" },
          changed: { does: "keep", says: "A line that is moved afterward does not turn a miss into a pass" },
          takenBack: { does: "open again", says: "The founder is asked whether the miss still matters now that the promise behind it is gone" },
        },
        {
          record: Incident, enough: { fields: ["services", "impact", "reported_at"], says: "Each failure names the services it hit, who was affected and when it was noticed" },
          missing: { does: "go on", says: "Nothing has broken, so only requests that were answered too late are looked at" },
          weak: { does: "go on", says: "A failure whose harm is not described is placed after those where it is, and the reasons say so" },
          changed: { does: "open again", says: "If the cause turns out to be another one, the choice and the steps are put to the founder again" },
          takenBack: { does: "open again", says: "The miss is worked out again without the failure that never happened, and the founder is told if it falls away" },
        },
        {
          record: ServiceRequest, enough: { fields: ["service", "requested_at", "fulfilled_at"], says: "Each finished request says which service it was for, when it was made and when it was met" },
          missing: { does: "go on", says: "Nobody has asked for anything, so the misses come from failures alone, and with no failure either there is no miss to sort" },
          weak: { does: "go on", says: "A request with no finishing date is counted as late only once the promised time has passed" },
          changed: { does: "open again", says: "A corrected date can turn a late answer into one that was in time" },
          takenBack: { does: "keep", says: "One request fewer does not change what was chosen about a service that was slow for many" },
        },
      ],
      done: "Each service that fell short has an answer from the founder, and each one to be fixed has a plan asked for with a name and a date on every step",
      waits: [
        { type: "ranking", says: "The order in which the misses are worked, scored on harm and on repetition" },
        { type: "service-level", says: "Which service a promised line belongs to, which can be told today only from the name on the promise" },
      ],
    },
    {
      activity: E8_1_7_4,
      writes: [{
        act: "create", record: Artifact, one: "one for each period's report on how the services did",
        fields: {
          "kind": { from: [THE_RUN], says: "A document, or a page when the readers look at it on screen" },
          "title": { from: [THE_RUN], says: "The report's name, with the period it covers" },
          "function": { from: [THE_RUN], says: "IT, which makes the report" },
          "audience": { from: ["service.user_groups", A_PERSON], says: "The founder and the team, and the board where there is one" },
          "built_from[].record": { from: ["service.id", "service-level.id", "metric-reading.id", "incident.id"], says: "Every record a figure or a sentence of the report was taken from" },
          "built_from[].sha256": { from: [THE_RUN], says: "The version of each at that time, so that every figure can be worked out again" },
          "built_at": { from: [THE_CLOCK], says: "The moment the figures were drawn" },
          "approved_by": { from: [A_PERSON], says: "Who read the report through before it was handed out" },
          "published": { from: [A_PERSON], says: "Yes, from the time it is in the readers' hands" },
        },
      }],
      inputs: [
        {
          record: Service, enough: { fields: ["name", "owner"], says: "Each service has a name and somebody who answers for it" },
          missing: { does: "wait", says: "There is no service to report on" },
          weak: { does: "go on", says: "A service with no owner is reported on all the same, and the report says that nobody answers for it" },
          changed: { does: "keep", says: "The report stands for its period, and the next one follows the service as it then is" },
          takenBack: { does: "keep", says: "The service ran in that period, so it stays in that period's report" },
        },
        {
          record: ServiceLevel, enough: { fields: ["name", "targets[].target"], says: "The promise that was in force says which line each result is set beside" }, calls: { "kind": "internal", "status": "approved" },
          missing: { does: "go on", says: "Results are shown with nothing beside them, and the report says that no level was agreed" },
          weak: { does: "go on", says: "A promise with no line is left out of the comparison and named as unfinished" },
          changed: { does: "keep", says: "Results of that period were held against the line of that period" },
          takenBack: { does: "keep", says: "Readers were told of the promise while it held, and the next report says that it ended" },
        },
        {
          record: MetricReading, enough: { fields: ["metric", "as_of", "value"], says: "Each figure says what was measured, for which day and what came out" },
          missing: { does: "go on", says: "The report tells of the failures alone and says that nothing has been measured yet" },
          weak: { does: "go on", says: "A figure with no day belongs to no period, so it is left out and listed at the end" },
          changed: { does: "open again", says: "Readers get the report again with the corrected figure marked" },
          takenBack: { does: "open again", says: "The figure is struck, and readers are told which conclusion no longer stands" },
        },
        {
          record: Incident, enough: { fields: ["services", "cause", "resolution"], says: "Each failure says which services it hit, why it happened and what ended it" },
          missing: { does: "go on", says: "The report says that no failure was recorded, which is not the same as saying there was none" },
          weak: { does: "go on", says: "A failure still being looked into is listed with its cause marked as unknown" },
          changed: { does: "keep", says: "A cause found later is told in the next report as a correction to this one" },
          takenBack: { does: "open again", says: "Readers get a corrected report, because this one blames a service for a failure that did not happen" },
        },
      ],
      done: "The people named as readers have a report a person approved, and each figure in it leads back to the records it came from",
      waits: [
        { type: "employee-survey-response", says: "How satisfied the people inside the business were" },
        { type: "message-receipt", says: "Which readers have received the report" },
      ],
    },
  ],
  left: [
    {
      activity: E8_1_7_1, because: "worked out from other records",
      says: "The share of promises kept is counted from the lines that were agreed, the readings, the failures and the requests of the period. Code counts it again on every read, and the choice about a miss belongs to the activity that sorts the misses",
    },
    {
      activity: E8_1_7_3, because: "no record type yet", type: "employee-survey-response",
      says: "The people who use IT are the business's own, and no record holds what one of them answered or how content they were with a request. The answers of customers outside have a record, but they are the smaller part of this feedback",
    },
  ],
};
