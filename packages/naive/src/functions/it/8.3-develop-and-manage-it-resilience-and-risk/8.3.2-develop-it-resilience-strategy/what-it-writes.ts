// What the activities of 8.3.2 that write no record today are to write (../../writing.ts).
import { Budget } from "../../../../records/types/budget.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { ServiceLevel } from "../../../../records/types/service-level.record.ts";
import { E8_3_2_1, E8_3_2_2, E8_3_2_3, E8_3_2_4 } from "../../handles.ts";
import { A_PERSON, type ProcessWriting, THE_CLOCK, THE_RUN } from "../../writing.ts";

export const writing: ProcessWriting = {
  writes: [
    {
      activity: E8_3_2_1,
      writes: [{
        act: "ask", record: Policy, one: "one for the whole business: how much trouble a system must be able to take, by how badly the business needs it",
        fields: {
          "title": { from: [THE_RUN], says: "What the standard is called, such as how our systems stay up and come back" },
          "topic": { from: [THE_RUN], says: "The subject IT, since it binds whoever sets up or runs a system" },
          "purpose": { from: ["service.outage_impact[].loss"], says: "The losses the standard is there to keep small" },
          "scope": { from: ["configuration-item.criticality", "service.name"], says: "Which services it covers and which systems are too small to matter" },
          "owner": { from: [A_PERSON], says: "Who sees to it that systems meet the standard" },
          "rules[].id": { from: [THE_RUN], says: "A short name for the rule, taken from the level it is for" },
          "rules[].text": { from: ["configuration-item.criticality", A_PERSON], says: "One sentence for each level of need: what keeps such a system going, such as a second copy or a way to work by hand, and how often coming back is practiced" },
          "limits[].id": { from: [THE_RUN], says: "A short name a recovery plan can point at" },
          "limits[].name": { from: ["configuration-item.criticality"], says: "The level and what is capped, such as hours down for systems of high need" },
          "limits[].text": { from: ["service.outage_impact[].after_hours", A_PERSON], says: "The longest such a system may be down, or the most recent work that may be lost, in hours" },
          "limits[].basis": { from: ["service.id", "service-level.id"], says: "The service whose loss, or the promise whose wording, set the figure" },
          "effective_from": { from: [A_PERSON], says: "The day systems start to be held to it" },
          "review_date": { from: [THE_CLOCK], says: "The day the levels are read again next to the outages there have been" },
        },
      }],
      inputs: [
        {
          record: Service, enough: { fields: ["name", "outage_impact[].after_hours", "outage_impact[].loss"], says: "Each service says what is lost as the hours go by without it" },
          missing: { does: "wait", says: "With no list of services nobody can say what has to keep going" },
          weak: { does: "wait", says: "No hours are set for a service until the people who use it have said what a day without it would cost them, which is asked when continuity is evaluated" },
          changed: { does: "open again", says: "The hours for that level are weighed anew against the loss as it is now described" },
          takenBack: { does: "open again", says: "If no other service needed so strict a level, the owner is asked whether to ease it" },
        },
        {
          record: ConfigurationItem, enough: { fields: ["criticality", "services"], says: "Each system is marked low, medium or high and names the services on it" },
          missing: { does: "go on", says: "The levels are set for services as a whole, and the scope says that the systems beneath them are not listed yet" },
          weak: { does: "go on", says: "The scope says that a system with no mark is held to the strictest level until somebody marks it" },
          changed: { does: "keep", says: "The system simply falls under another level, and the rules for the levels stay the same" },
          takenBack: { does: "keep", says: "One system fewer leaves the rules as they are" },
        },
        {
          record: ServiceLevel, enough: { fields: ["targets[].target"], says: "Each promise about a service has a line that can be met or missed" },
          missing: { does: "go on", says: "The basis says that nobody has been promised anything, so the hours rest on the business's own losses alone" },
          weak: { does: "go on", says: "A promise with no figure is listed in the basis as one the standard can't be checked against" },
          changed: { does: "open again", says: "The hours allowed must never be longer than what was newly promised, so they are compared again" },
          takenBack: { does: "open again", says: "A limit that was only that strict because of the promise is put to the owner" },
        },
      ],
      done: "For any system on the list, a reader can find its level, how long it may be down and what keeps it going",
    },
    {
      activity: E8_3_2_4,
      writes: [{
        act: "ask", record: Risk, change: true, one: "one for each risk to the systems that is to be avoided, made smaller or passed on",
        fields: {
          "treatment_plan": { from: ["risk.treatment", "control.name", "control.owner", A_PERSON], says: "What is done about it in a few sentences: which safeguards go in, who puts each one in and by when, or what is stopped or handed to a supplier, and the project that carries it when there is one" },
        },
      }, {
        act: "create", record: Project, one: "one for each group of safeguards that go in together against the risks dealt with first",
        onlyIf: "the safeguards take more than a few changed settings, so the work needs money and dates of its own",
        fields: {
          "name": { from: [THE_RUN], says: "The work in a few words, such as getting every account behind a second sign-in step" },
          "purpose": { from: ["risk.title", "control.objective"], says: "Which risks get smaller and what the safeguards do about them" },
          "status": { from: [THE_RUN], says: "Proposed, until a person gives the go-ahead" },
          "kind": { from: [THE_RUN], says: "An IT project, since the work is on the business's systems" },
          "sponsor": { from: ["risk.owner"], says: "Whoever answers for the largest of the risks" },
          "manager": { from: ["control.owner"], says: "The person or agent role that puts the safeguards in" },
          "starts": { from: [A_PERSON], says: "The day the work can begin" },
          "ends": { from: ["risk.review_date", A_PERSON], says: "When all of it is to be working, before the risks are next looked at" },
          "deliverables": { from: ["control.name"], says: "Each safeguard that will be in place at the end" },
          "milestones[].id": { from: [THE_RUN], says: "A short name for the safeguard being put in" },
          "milestones[].name": { from: ["control.name"], says: "One safeguard switched on and seen to work" },
          "milestones[].due": { from: [A_PERSON], says: "The day that safeguard is to be working" },
          "budget.value": { from: ["budget.lines[].amount", A_PERSON], says: "The most the work may cost" },
          "budget.currency": { from: ["budget.currency", A_PERSON], says: "The currency of that sum" },
          "benefits[].what": { from: ["risk.consequence"], says: "The harm that becomes less likely or less costly" },
        },
      }],
      inputs: [
        {
          record: Risk, enough: { fields: ["title", "owner", "treatment"], says: "The risk has an owner and a choice to reduce it, avoid it, pass it on or live with it" },
          missing: { does: "wait", says: "There is no work to plan while no risk to the systems has been written down" },
          weak: { does: "wait", says: "Work on a risk is planned only once somebody owns it and has said that it is not simply lived with" },
          changed: { does: "open again", says: "If the risk grew or its owner chose otherwise, the dates and the safeguards in the plan are gone over" },
          takenBack: { does: "open again", says: "The safeguards that were there for that risk alone are offered for dropping from the plan" },
        },
        {
          record: Control, enough: { fields: ["name", "objective", "risks"], says: "Each chosen safeguard says what it does and which risks it answers" },
          missing: { does: "wait", says: "The strategy for bringing risk down names the safeguards, and before it has there is nothing to schedule" },
          weak: { does: "wait", says: "A safeguard that names no risk is not scheduled, because nobody could say what the work was for" },
          changed: { does: "open again", says: "The plan for each risk it answers is written again for what the safeguard has become" },
          takenBack: { does: "open again", says: "Its step comes out, and the risk it answered is shown to its owner as uncovered" },
        },
        {
          record: Budget, enough: { fields: ["currency", "lines[].amount"], says: "The budget shows how much may be spent and in which currency" },
          missing: { does: "go on", says: "The safeguards that cost nothing are put first, and the sum for any others is a person's own figure" },
          weak: { does: "go on", says: "Where no spending on systems is planned, the plan keeps to what can be done for nothing and says which safeguards wait for money" },
          changed: { does: "open again", says: "The safeguards that cost money are fitted to the new amount" },
          takenBack: { does: "open again", says: "The dates of the paid safeguards are put in doubt until a person confirms the money" },
        },
      ],
      done: "Every risk that is not simply lived with says what is done about it, by whom and by when, and work that needs money of its own stands as a project",
      waits: [{ type: "risk", says: "The likelihood and cost expected once the safeguard is in, which a risk has no field for, so a person can't yet be shown what they would still be living with" }],
    },
  ],
  left: [
    { activity: E8_3_2_2, because: "worked out from other records", says: "Which risks are critical follows from the size of each risk, the limit the business set and the services that hang on the system, so the short list is worked out afresh on every read and nobody marks a risk critical by hand" },
    { activity: E8_3_2_3, because: "no record type yet", type: "ranking", says: "Size alone can be worked out, but what counts besides size, and the place a person moved a risk to with their reason, have no home" },
  ],
};
