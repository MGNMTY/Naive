// What the activities of 8.7.2 that write no record today are to write (../../writing.ts).
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { ServiceRequest } from "../../../../records/types/service-request.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { E8_7_2_1, E8_7_2_2, E8_7_2_3, E8_7_2_4, E8_7_2_5, E8_7_2_6 } from "../../handles.ts";
import { A_PERSON, type ProcessWriting, THE_CLOCK, THE_RUN } from "../../writing.ts";

export const writing: ProcessWriting = {
  writes: [
    {
      activity: E8_7_2_2,
      writes: [{
        act: "create", record: Service, one: "one for each kind of help with IT that is offered or planned, such as help from afar or help with a cloud account",
        fields: {
          "name": { from: [THE_RUN], says: "What the kind of help is called, in words the asker would use" },
          "description": { from: ["service-request.description", "configuration-item.name"], says: "What the asker ends up with, and which systems the help covers" },
          "users": { from: ["team-plan.roles[].id"], says: "Which people and agents may ask for it" },
          "owner": { from: ["team-plan.roles[].id", A_PERSON], says: "Who answers for this help being there, the founder where nobody else does" },
          "excludes[]": { from: ["configuration-item.name", A_PERSON], says: "The systems and problems this help does not cover" },
          "status": { from: [THE_RUN], says: "Proposed at first, and active from the day a person says that somebody can ask for it" },
        },
      }],
      inputs: [
        {
          record: ConfigurationItem, enough: { fields: ["name", "kind"], says: "Each system and device people might need help with is named" },
          missing: { does: "wait", says: "Help is help with something, so at least one system in use has to be on record" },
          weak: { does: "go on", says: "A system that does not say what sort of thing it is falls under general help until it does" },
          changed: { does: "open again", says: "A new sort of system or device may need a kind of help that isn't offered" },
          takenBack: { does: "open again", says: "Help that covered only that system is put forward to be ended" },
        },
        {
          record: TeamPlan, enough: { fields: ["roles[].id", "roles[].occupant"], says: "It names who works here, people and agents alike" },
          missing: { does: "go on", says: "The founder is the only one who can ask, and the help says so" },
          weak: { does: "go on", says: "Help is offered to everybody on the team where the roles are not told apart" },
          changed: { does: "open again", says: "A new role may need help that nobody has asked for before" },
          takenBack: { does: "keep", says: "The help stays on offer to whoever is still here" },
        },
        {
          record: ServiceRequest, enough: { fields: ["kind", "description"], says: "Each past request says what was asked for" },
          missing: { does: "go on", says: "Nobody has asked for anything yet, so the kinds of help follow from the systems in use" },
          weak: { does: "go on", says: "A request that does not say what it was about is not counted toward any kind of help" },
          changed: { does: "keep", says: "One changed request does not alter which kinds of help are offered" },
          takenBack: { does: "keep", says: "A kind of help stays on offer when one of the requests behind it is withdrawn" },
        },
      ],
      done: "Each kind of help has an entry that says what it covers and what it does not, who may ask for it, who answers for it and whether it is planned or running",
    },
    {
      activity: E8_7_2_3,
      writes: [
        {
          act: "ask", change: true, record: Process, one: "the process for giving help, in which each step gets a holder; what is done at a step, and how a problem is passed up, are written elsewhere",
          fields: {
            "steps[].by": { from: ["process.steps[].do", "team-plan.roles[].id", "team-plan.roles[].occupant"], says: "The role that holds the step: an agent for what it can settle alone, a person for the rest, and the supplier's own help desk last" },
          },
        },
        {
          act: "modify", record: Service, while: ["active"], one: "one for each kind of help on offer, which gains the hours in which it is answered",
          fields: {
            "operating_schedule.days": { from: ["team-plan.roles[].occupant", "service-request.requested_at", A_PERSON], says: "The days on which somebody or something answers" },
            "operating_schedule.from": { from: ["team-plan.roles[].occupant", "service-request.requested_at", A_PERSON], says: "When answering begins on those days" },
            "operating_schedule.to": { from: ["team-plan.roles[].occupant", "service-request.requested_at", A_PERSON], says: "When answering stops on those days" },
            "operating_schedule.timezone": { from: [A_PERSON], says: "The time zone those hours are read in" },
            "operating_schedule.note": { from: [A_PERSON], says: "What somebody should do who needs help outside those hours" },
          },
        },
      ],
      inputs: [
        {
          record: Process, enough: { fields: ["name", "steps[].do"], says: "The way of giving help is written down step by step" },
          missing: { does: "wait", says: "There are no steps to hand out until the way of giving help has been written down" },
          weak: { does: "go on", says: "A step that does not say what is done at it stays with the founder" },
          changed: { does: "open again", says: "A step that was added or altered may need another holder" },
          takenBack: { does: "open again", says: "The holders are named again in whatever way of giving help takes its place" },
        },
        {
          record: Service, enough: { fields: ["name", "description"], says: "Each kind of help says what it covers" },
          calls: { "status": "active" },
          missing: { does: "wait", says: "Hours can't be set for help that has not been defined" },
          weak: { does: "wait", says: "It is not clear when help is needed while nobody has said what it is help with" },
          changed: { does: "open again", says: "The hours are looked at again when a kind of help covers more than it did" },
          takenBack: { does: "keep", says: "The hours stay on the entry as the ones in which that help was once given" },
        },
        {
          record: TeamPlan, enough: { fields: ["roles[].id", "roles[].occupant"], says: "It shows which steps an agent could hold and which need a person" },
          missing: { does: "go on", says: "The founder holds every step but the supplier's, and help is answered in the hours the founder works" },
          weak: { does: "go on", says: "An unfilled role holds no step until somebody is in it" },
          changed: { does: "open again", says: "Holders and hours are set again when somebody who answers joins or leaves" },
          takenBack: { does: "open again", says: "The founder holds the steps until roles are known again" },
        },
        {
          record: ServiceRequest, enough: { fields: ["requested_at"], says: "Past requests show when people ask" },
          missing: { does: "go on", says: "The hours are a first guess, and the note on them says that nobody has asked for help yet" },
          weak: { does: "go on", says: "A request with no time does not count when the hours are set" },
          changed: { does: "keep", says: "The hours rest on many requests and do not follow one that is edited" },
          takenBack: { does: "keep", says: "The hours drawn from the other requests still stand" },
        },
      ],
      done: "A holder has been asked for on every step of giving help, and every kind of help shows the hours in which it is answered",
      waits: [{ type: "supplier-contract", says: "Who speaks to each supplier when a problem reaches them, to whom and about what" }],
    },
    {
      activity: E8_7_2_4,
      writes: [{
        act: "create", record: DecisionRecord, one: "one for each part of giving help that somebody other than the founder could do, such as answering first or fixing devices",
        fields: {
          "question": { from: ["service.name"], says: "Who should do this part of the help: the founder, an agent, a tool people use by themselves or a paid helper" },
          "status": { from: [A_PERSON], says: "Decided when a person has said who does the part, and open before that" },
          "decides.record": { from: [THE_RUN], says: "The service record of the kind of help the part belongs to" },
          "candidates[].label": { from: ["team-plan.roles[].id", THE_RUN], says: "Each way the part could be done, with the way it is done today among them" },
          "candidates[].why": { from: ["spend-register.amount", "service-request.requested_at"], says: "What it would cost in a year, in money and in the founder's hours, at the number of calls that come in" },
          "candidates[].proposed_by.kind": { from: [THE_RUN], says: "Whether a person or an agent thought of this way" },
          "reasons[].claim": { from: ["service-request.kind", "team-plan.roles[].status"], says: "One point on skill, cost, speed or what a helper would get to see" },
          "reasons[].kind": { from: [THE_RUN], says: "Whether the point speaks for a way or against it" },
          "answer": { from: [A_PERSON], says: "Who does this part from now on" },
          "provenance.approved_by": { from: [A_PERSON], says: "Who settled who gives the help" },
          "provenance.approved_at": { from: [THE_CLOCK], says: "The day that was settled" },
          "door": { from: [A_PERSON], says: "Whether the part could be taken back within weeks or not" },
        },
      }],
      inputs: [
        {
          record: Service, enough: { fields: ["name", "description"], says: "Each kind of help is described well enough to be split into parts" },
          missing: { does: "wait", says: "Nobody can be found for help that has not been described" },
          weak: { does: "wait", says: "It can't be said what a paid helper would do while the help has only a name" },
          changed: { does: "open again", says: "Whoever does the part may not be able to do what has been added to it" },
          takenBack: { does: "keep", says: "It stays on record who gave this help while it was offered" },
        },
        {
          record: TeamPlan, enough: { fields: ["roles[].id", "roles[].occupant", "roles[].status"], says: "It shows who is here already and whether they are a person or an agent" },
          missing: { does: "go on", says: "The founder is taken to do all of it today, and every other way is weighed against that" },
          weak: { does: "go on", says: "A role with no clear state is not offered as a way to do the part" },
          changed: { does: "open again", says: "Somebody new who could give help is another way to weigh" },
          takenBack: { does: "keep", says: "The choice names who was available when it was made" },
        },
        {
          record: SpendRegister, enough: { fields: ["vendor", "amount", "cadence"], says: "It shows what is paid today for help and for the tools behind it" },
          missing: { does: "go on", says: "The cost of paid helpers is taken from their asking price, and that is written beside each one" },
          weak: { does: "go on", says: "A line with no amount is named as a cost that is not known" },
          changed: { does: "open again", says: "A helper whose price went up is weighed again against the other ways" },
          takenBack: { does: "keep", says: "The price compared was the one being paid at that time" },
        },
        {
          record: ServiceRequest, enough: { fields: ["kind", "requested_at"], says: "Past requests show how much help is asked for and of what sort" },
          missing: { does: "go on", says: "The amount of help needed is the founder's guess, and the case for each way says so" },
          weak: { does: "go on", says: "Requests with no sort are counted in the total and not under any one part" },
          changed: { does: "keep", says: "A single corrected request does not change who should give the help" },
          takenBack: { does: "keep", says: "One request less leaves the case for each way as it was" },
        },
      ],
      done: "Every part of giving help has somebody named to do it, chosen by a person, with the ways that lost and why",
      waits: [{ type: "ranking", says: "The tests the ways are judged by and how much each test counts" }],
    },
    {
      activity: E8_7_2_5,
      writes: [{
        act: "ask", record: Policy, one: "one, for all help that is given with IT inside the business",
        fields: {
          "title": { from: [THE_RUN], says: "The name people will know it by, such as How we give help with IT" },
          "topic": { from: [THE_RUN], says: "IT, since the rules are about help with systems and devices" },
          "purpose": { from: ["service.description"], says: "What the rules are there to make sure of for the person who asks" },
          "scope": { from: ["team-plan.roles[].id", "service.excludes", A_PERSON], says: "Who is owed help and who is not, and which systems get none" },
          "owner": { from: ["team-plan.roles[].id", A_PERSON], says: "Who keeps the rules right" },
          "rules[].text": { from: ["service.support", "service.excludes", A_PERSON], says: "One rule in each line, such as how much help a person's own phone gets, or that a helper never asks for a password" },
          "limits[].name": { from: [THE_RUN], says: "What each fixed figure is about, such as the longest wait for a first answer" },
          "limits[].text": { from: ["service-request.requested_at", "service-request.fulfilled_at", A_PERSON], says: "The figure a person sets, after seeing how long requests have really taken" },
          "effective_from": { from: [A_PERSON], says: "The first day the rules bind" },
          "review_date": { from: [THE_CLOCK], says: "The day the rules are next read against how help is really given" },
          "status": { from: [THE_RUN], says: "Draft, since the rules bind nobody before a person approves them" },
        },
      }],
      inputs: [
        {
          record: Service, enough: { fields: ["name", "description", "support"], says: "It is known which help is offered and where it is asked for" },
          missing: { does: "wait", says: "There is no help to make rules about" },
          weak: { does: "go on", says: "The rules cover help in general and name the kinds that still have no place to ask" },
          changed: { does: "open again", says: "The rules are read again when help begins to cover something the rules leave out" },
          takenBack: { does: "open again", says: "Rules about help that is no longer offered are struck from the next draft" },
        },
        {
          record: TeamPlan, enough: { fields: ["roles[].id", "roles[].occupant"], says: "It says who the rules bind, people and agents" },
          missing: { does: "go on", says: "The rules bind the founder and whoever joins later, in those words" },
          weak: { does: "go on", says: "A role that names no holder is covered like any other member of the team" },
          changed: { does: "open again", says: "The first contractor or agent on the team brings the question of who is owed help" },
          takenBack: { does: "keep", says: "The rules name whom they bind in words and still hold without the plan" },
        },
        {
          record: ServiceRequest, enough: { fields: ["requested_at", "fulfilled_at"], says: "Past requests show how long people have waited" },
          missing: { does: "go on", says: "The longest wait is the founder's own promise, and the limit says that no past wait backs it" },
          weak: { does: "go on", says: "A request that is still open is counted as waiting until today" },
          changed: { does: "keep", says: "A promised wait does not move with one request" },
          takenBack: { does: "keep", says: "The promise was made by a person and stays theirs to change" },
        },
      ],
      done: "The rules for giving help have been asked for as a policy that says who is owed help, what gets none, how helpers behave and how long anybody waits",
      waits: [{ type: "policy", says: "What follows, and who sees to it, when a helper or somebody who asks breaks one of the rules" }],
    },
    {
      activity: E8_7_2_6,
      writes: [{
        act: "create", record: DecisionRecord, one: "one, for the tool in which calls for help are taken and answered",
        fields: {
          "question": { from: [THE_RUN], says: "Which tool should calls for help be taken and answered in" },
          "status": { from: [A_PERSON], says: "Open during the trial and decided when a person has picked the tool" },
          "decides.record": { from: [THE_RUN], says: "The connection record, since the tool picked becomes one of the business's outside systems" },
          "candidates[].label": { from: ["connection.system", THE_RUN], says: "Each tool looked at, with the shared inbox or chat in use today as one of them" },
          "candidates[].why": { from: ["service-request.channel", "team-plan.roles[].id"], says: "How well it fits the way people ask today and the number of helpers who need a seat" },
          "candidates[].proposed_by.kind": { from: [THE_RUN], says: "Whether the tool was suggested by a person or found by an agent" },
          "reasons[].claim": { from: ["spend-register.amount", "connection.access.reads[].scope", "connection.exit.export"], says: "One point on price, on which messages and files the tool could read, or on getting past requests out again" },
          "reasons[].kind": { from: [THE_RUN], says: "Whether the point counts for the tool, against it or neither" },
          "answer": { from: [A_PERSON], says: "The tool picked, which may be to stay with the inbox" },
          "provenance.approved_by": { from: [A_PERSON], says: "Who picked the tool" },
          "provenance.approved_at": { from: [THE_CLOCK], says: "The day the trial ended with this tool" },
          "door": { from: ["connection.exit.export", A_PERSON], says: "Two-way when past requests can be taken out in a form another tool can read" },
          "outcomes[].projected": { from: [A_PERSON], says: "What should get better with the tool, such as no call for help being lost" },
          "outcomes[].by": { from: [THE_CLOCK], says: "The day the choice of tool is looked at again" },
        },
      }],
      inputs: [
        {
          record: ServiceRequest, enough: { fields: ["kind", "channel", "requested_at"], says: "Past requests show how many come in, what sort they are and by which way" },
          missing: { does: "wait", says: "A tool is not worth choosing before anybody has asked for help" },
          weak: { does: "go on", says: "The tools are tried with the requests that do say how they came in, and the reasons say how few those were" },
          changed: { does: "keep", says: "The trial was run with the requests as they read then" },
          takenBack: { does: "keep", says: "A request withdrawn later was still a fair test of the tools" },
        },
        {
          record: Connection, enough: { fields: ["system", "access.reads[].scope", "exit.export"], says: "Each tool in use says what it can read and how data comes out of it" },
          missing: { does: "go on", says: "No tool is connected yet, so every one is judged from what its maker says" },
          weak: { does: "go on", says: "A tool that does not say how data gets out has that held against it" },
          changed: { does: "open again", says: "The choice is looked at again when the tool in use wants to read more than it did" },
          takenBack: { does: "open again", says: "A tool that was in use and is gone has to be replaced by another choice" },
        },
        {
          record: SpendRegister, enough: { fields: ["vendor", "amount", "cadence"], says: "It says what the tool in use costs and how often" },
          missing: { does: "go on", says: "The tool in use is taken to be free, and the reasons say that this was not checked" },
          weak: { does: "ask", says: "Finance is asked what the tool in use really costs, so that it is compared fairly" },
          changed: { does: "open again", says: "A new price for the picked tool brings the losing tools back for another look" },
          takenBack: { does: "keep", says: "The tools were compared at the prices of that day" },
        },
        {
          record: TeamPlan, enough: { fields: ["roles[].id", "roles[].status"], says: "It says how many people and agents would answer and need a seat" },
          missing: { does: "go on", says: "The price is worked out for one seat, the founder's" },
          weak: { does: "go on", says: "Only filled roles are given a seat when the price is worked out" },
          changed: { does: "keep", says: "A few more or fewer seats is a matter for the bill and not for the choice of tool" },
          takenBack: { does: "keep", says: "The number of seats the price was worked out for stays written with the tool" },
        },
      ],
      done: "One tool for calls for help has been picked by a named person, compared with the one in use today, with a day set to look back",
      waits: [{ type: "ranking", says: "What each tool scored on every test, and how much each test counts" }],
    },
  ],
  left: [
    {
      activity: E8_7_2_1, because: "no record type yet", type: "goal-fit",
      says: "The result is a judgment of which goals the help with IT protects, how well it does so and what should change, and nothing on record ties a kind of help to a goal",
    },
  ],
};
