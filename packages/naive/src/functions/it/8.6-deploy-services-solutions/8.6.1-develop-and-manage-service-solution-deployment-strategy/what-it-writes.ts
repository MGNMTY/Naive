// What the activities of 8.6.1 that write no record today are to write (../../writing.ts).
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../records/types/delegation.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { SoftwareRelease } from "../../../../records/types/software-release.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { E8_6_1_1, E8_6_1_3, E8_6_1_4, E8_6_1_5, E8_6_1_6 } from "../../handles.ts";
import { A_PERSON, type ProcessWriting, THE_CLOCK, THE_RUN } from "../../writing.ts";

export const writing: ProcessWriting = {
  writes: [
    {
      activity: E8_6_1_3,
      writes: [{
        act: "ask", record: Process, one: "one for the whole business: the way a finished change goes from approval into use",
        fields: {
          "name": { from: [THE_RUN], says: "Taking an approved change into use" },
          "purpose": { from: [THE_RUN], says: "So that every change goes out by the same road, whoever carries it" },
          "owner": { from: [A_PERSON], says: "The one role that keeps the road working" },
          "trigger": { from: ["connection.events[].name", A_PERSON], says: "What sets it off: a person's word, a fixed hour, or finished work arriving in the code store" },
          "status": { from: [THE_RUN], says: "A draft until somebody has taken one change through it from start to end" },
          "inputs": { from: [THE_RUN], says: "The approved change and the finished version it carries" },
          "outputs": { from: [THE_RUN], says: "The version in use, with a note of how it was checked" },
          "steps[].id": { from: [THE_RUN], says: "A short name by which a step can be pointed at when it goes wrong" },
          "steps[].do": { from: ["configuration-item.environment", "connection.system"], says: "What is done at this step, in which copy of the system and with which tool" },
          "steps[].by": { from: [A_PERSON], says: "The role that does the step" },
          "steps[].control_point": { from: ["policy.rules[].text", THE_RUN], says: "Yes for each step where the version may not go further until a check has passed" },
        },
      }],
      inputs: [
        {
          record: Connection, enough: { fields: ["system", "cluster"], says: "It is known which outside system keeps the code and which one runs the software" },
          missing: { does: "wait", says: "The steps cannot be written before there is a place the code is kept and a place it runs" },
          weak: { does: "wait", says: "The steps have to name the tool they use, so the job of each system is filled in first" },
          changed: { does: "open again", says: "The steps that use the system are written again for the way it now works" },
          takenBack: { does: "open again", says: "The road is broken at that step until another tool is named for it" },
        },
        {
          record: Policy, enough: { fields: ["rules[].text"], says: "The rules on putting changes into use are written out" },
          missing: { does: "go on", says: "The steps then hold one check before anything reaches users, and say that no rules stood behind it" },
          weak: { does: "go on", says: "A rule nobody has put into words adds no check to the steps" },
          changed: { does: "open again", says: "The checks between the steps are brought into line with the rules" },
          takenBack: { does: "open again", says: "A check that only that rule called for is put to the owner to keep or drop" },
        },
        {
          record: ConfigurationItem, enough: { fields: ["name", "environment"], says: "Each copy of the system is listed with what it is for" },
          missing: { does: "go on", says: "The steps lead straight from the builder's own copy to the users, and that is named as a weakness" },
          weak: { does: "go on", says: "A copy with no known purpose is left out of the road" },
          changed: { does: "open again", says: "The order of the steps is checked when a copy is given another use" },
          takenBack: { does: "open again", says: "The step that tried the version in that copy moves to another one" },
        },
      ],
      done: "The road from approval to use has been asked for with its steps in order, the role for each, and at least one check before users are reached",
    },
    {
      activity: E8_6_1_4,
      writes: [{
        act: "ask", record: Policy, one: "one for the whole business, on the kinds of change and release and what each must have before it goes out",
        fields: {
          "title": { from: [THE_RUN], says: "Standards for changes and releases" },
          "topic": { from: [THE_RUN], says: "The business's systems, next to the rules on when changes may go in" },
          "purpose": { from: [THE_RUN], says: "To spend care on the changes that can hurt and let the harmless ones through quickly" },
          "scope": { from: ["service.name"], says: "Which services it covers, and which trials nobody depends on are left out" },
          "owner": { from: [A_PERSON], says: "Whoever settles an argument about which kind a change is" },
          "rules[].id": { from: [THE_RUN], says: "A short name for each standard" },
          "rules[].text": { from: ["change-request.type", "software-release.verification", "service.outage_impact[].loss", A_PERSON], says: "One standard, such as how to tell a routine change from a risky one, which routine changes need no fresh yes, or when a release goes to a few people first" },
          "rules[].basis": { from: ["change-request.id", "software-release.id", THE_RUN], says: "The change that went wrong or well and taught the business this, or the outside guide it was taken from" },
          "effective_from": { from: [A_PERSON], says: "The first day changes are sorted this way" },
          "review_date": { from: [THE_CLOCK], says: "The day the standards are read against how the releases since then have gone" },
        },
      }],
      inputs: [
        {
          record: Service, enough: { fields: ["name", "users"], says: "It is known which services there are and who would notice a bad change" },
          missing: { does: "wait", says: "Standards for changing services make sense once the business has one, so this waits for the first" },
          weak: { does: "go on", says: "A service whose users are unknown is given the strictest treatment until they are known" },
          changed: { does: "open again", says: "A service that customers now depend on may need a slower way of releasing" },
          takenBack: { does: "open again", says: "The standards written for that service alone are offered for removal" },
        },
        {
          record: ChangeRequest, enough: { fields: ["type", "outcome"], says: "Past changes say what kind they were and how they went" },
          missing: { does: "go on", says: "The first standards follow a published guide, and name that as their ground" },
          weak: { does: "go on", says: "A change with no known ending teaches nothing about its kind and is left out" },
          changed: { does: "open again", says: "A change that turned out badly after all is a reason to look at the test that let it through" },
          takenBack: { does: "keep", says: "What the change taught still holds, so the standard stays" },
        },
        {
          record: SoftwareRelease, enough: { fields: ["status", "verification"], says: "Past releases say how they ended and how they were checked" },
          missing: { does: "go on", says: "Nothing has been released yet, so what a release must have in hand is kept to a test and a way back" },
          weak: { does: "go on", says: "An unchecked release is counted as a sign that the check must be written into the standards" },
          changed: { does: "open again", says: "When a release proves to have caused trouble, what it had to have in hand is read again" },
          takenBack: { does: "keep", says: "A release that was undone is still something the business learned from" },
        },
      ],
      done: "Anyone can put a change into one kind by reading the standards, and see what that kind must have before it goes out",
      waits: [{ type: "it-calendar-entry", says: "How often, and in which hours, each service may take a new release" }],
    },
    {
      activity: E8_6_1_5,
      writes: [{
        act: "modify", record: DecisionRights, one: "the list of who decides what, with one entry for each kind of deployment: a routine one, a risky one and an urgent one",
        fields: {
          "classes[].id": { from: [THE_RUN], says: "A short name for approving this kind of deployment" },
          "classes[].description": { from: ["policy.rules[].text", THE_RUN], says: "Which deployments fall under it, in the words of the standards" },
          "classes[].owner": { from: ["team-plan.roles[].id", A_PERSON], says: "The one role that says yes, which may be an agent for routine work" },
          "classes[].level": { from: [A_PERSON, "delegation.one_way_doors[]"], says: "Whether that role says yes alone, tells the founder afterward, or only advises the founder" },
          "classes[].condition": { from: ["policy.rules[].text", A_PERSON], says: "When the yes counts, such as only while something is broken, or only when somebody other than the builder has looked" },
        },
      }],
      inputs: [
        {
          record: DecisionRights, enough: { fields: ["classes[].id"], says: "The list shows which decisions already have somebody to take them" },
          missing: { does: "go on", says: "The business has not changed the list it was given at the start, so its own copy begins with the entries for deployments" },
          weak: { does: "go on", says: "The entries for deployments are the first ones in the list" },
          changed: { does: "open again", says: "The entries for deployments are checked for clashing with the right that was altered" },
          takenBack: { does: "open again", says: "Every deployment goes to the founder until the entries stand in a new list" },
        },
        {
          record: Policy, enough: { fields: ["rules[].text"], says: "The standards say which kinds of deployment there are" },
          missing: { does: "go on", says: "Approvers are named for the three kinds a change can have today, and each entry says that no standard tells the kinds apart yet" },
          weak: { does: "go on", says: "A deployment that the standards do not place for certain falls under the entry for risky ones" },
          changed: { does: "open again", says: "A new kind of deployment gets an approver, and a dropped kind loses its entry" },
          takenBack: { does: "open again", says: "The founder approves everything until the kinds are set down again" },
        },
        {
          record: TeamPlan, enough: { fields: ["roles[].id", "roles[].occupant", "roles[].status"], says: "The roles are known, whether a person or an agent holds each, and whether it is filled" },
          missing: { does: "go on", says: "The founder is named as approver for every kind, because no other role is on record" },
          weak: { does: "go on", says: "A role that may be empty is passed over, and the founder is named in its place" },
          changed: { does: "open again", says: "When an approving role falls empty, another one is named before the next deployment" },
          takenBack: { does: "open again", says: "The approvers are confirmed one by one with the founder" },
        },
        {
          record: Delegation, enough: { fields: ["root", "one_way_doors"], says: "It is written which decisions the founder never hands on" },
          missing: { does: "go on", says: "No right is given to an agent, since nothing says what the founder is willing to hand on" },
          weak: { does: "go on", says: "Releases to customers are kept with the founder as long as the list of what is never handed on is empty" },
          changed: { does: "open again", says: "An entry that gives a role more than the founder now hands on is narrowed" },
          takenBack: { does: "open again", says: "Rights given to agents fall back to the founder" },
        },
      ],
      done: "For a routine, a risky and an urgent deployment alike, the list names one role that says yes and when that yes counts",
    },
  ],
  left: [
    {
      activity: E8_6_1_1, because: "no record type yet", type: "change-assessment",
      says: "What it makes is a judgment of one deployment after it has been in use: how the work ran and what it cost before and after, what it brought, and whether to keep it, mend it or take it out. A decision can say only whether its own promise came true, and most deployments carry changes that no such decision stands behind",
    },
    {
      activity: E8_6_1_6, because: "worked out from other records",
      says: "How many deployments went out, how many caused trouble, how long recovery took and how many were unplanned fixes are all counted from the releases, the incidents and the change requests each time somebody looks. Changing the standards because of those figures is done where the standards are written",
    },
  ],
};
