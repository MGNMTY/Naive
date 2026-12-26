// What the activities of 8.3.7 that write no record today are to write (../../writing.ts).
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { ContinuityPlan } from "../../../../records/types/continuity-plan.record.ts";
import { Exercise } from "../../../../records/types/exercise.record.ts";
import { Incident } from "../../../../records/types/incident.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { Skill } from "../../../../records/types/skill.record.ts";
import { SoftwareRelease } from "../../../../records/types/software-release.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../../records/types/training-record.record.ts";
import { E8_3_7_1, E8_3_7_2, E8_3_7_3, E8_3_7_4, E8_3_7_5, E8_3_7_6 } from "../../handles.ts";
import { A_PERSON, type ProcessWriting, THE_CLOCK, THE_RUN } from "../../writing.ts";

export const writing: ProcessWriting = {
  writes: [
    {
      activity: E8_3_7_1,
      writes: [{
        act: "create", record: Project, one: "one for each weak point that would keep a service down longer than the business can bear and that no project is mending yet",
        fields: {
          "name": { from: [THE_RUN], says: "The weak point and its cure, such as a second place for the customer database" },
          "purpose": { from: ["continuity-plan.dependencies[].what", "incident.cause", "exercise.steps[].note"], says: "What has no stand-in today, and the outage or failed trial that showed it" },
          "kind": { from: [THE_RUN], says: "An IT project" },
          "status": { from: [THE_RUN], says: "Proposed until a person starts it" },
          "sponsor": { from: ["continuity-plan.owner", A_PERSON], says: "The one person who answers for the service being harder to knock over" },
          "starts": { from: [A_PERSON], says: "When the work can begin without putting the running service at risk" },
          "ends": { from: [A_PERSON], says: "When the service should be able to stand the failure" },
          "deliverables[]": { from: [THE_RUN], says: "What will be there afterward, such as a tested second copy or a second supplier under contract" },
          "milestones[].id": { from: [THE_RUN], says: "A short name by which each stage is ticked off" },
          "milestones[].name": { from: [THE_RUN], says: "The stages of the work, the last of which is a real recovery trial" },
          "milestones[].due": { from: [A_PERSON], says: "The day each stage is promised for" },
          "budget.value": { from: [A_PERSON], says: "What the spare capacity, tools or second supplier may cost" },
          "budget.currency": { from: [A_PERSON], says: "The money that figure is in" },
          "benefits[].what": { from: ["continuity-plan.activity"], says: "Which part of the business comes back sooner or loses less" },
          "benefits[].target": { from: ["continuity-plan.rto_hours"], says: "The hours within which the service has to be back" },
        },
      }],
      inputs: [
        {
          record: ContinuityPlan, enough: { fields: ["activity", "rto_hours", "dependencies[].what"], says: "The plan says what must not stop, for how long at most, and what it leans on" },
          calls: { "dependencies[].single_point": true },
          missing: { does: "wait", says: "Nobody can say what is too slow without a limit, and the plan that sets it is already asked for where recovery is planned" },
          weak: { does: "ask", says: "The plan's owner is asked to list what the service leans on, because the weak point is found in that list" },
          changed: { does: "open again", says: "A tighter limit can turn a service that was fast enough into one that needs work" },
          takenBack: { does: "open again", says: "The sponsor is asked whether the service still needs strengthening at all" },
        },
        {
          record: Exercise, enough: { fields: ["steps[].outcome", "steps[].note"], says: "The trial says which recovery steps failed and what was seen" },
          calls: { "steps[].outcome": "failed" },
          missing: { does: "go on", says: "The project then rests on the plan alone and says that the weak point was never tried" },
          weak: { does: "go on", says: "The failed step is named, and the project says that nobody wrote down why it failed" },
          changed: { does: "open again", says: "The purpose is read again against the corrected outcome of the trial" },
          takenBack: { does: "open again", says: "The trial is no longer named as proof of the weak point" },
        },
        {
          record: Incident, enough: { fields: ["cause", "services[]"], says: "The outage says what went down and why" },
          missing: { does: "go on", says: "No outage has happened yet, which the project states so that its urgency is not overdrawn" },
          weak: { does: "go on", says: "An outage of unknown cause is mentioned but is not given as the reason for the work" },
          changed: { does: "open again", says: "A different cause can mean that this project would not have prevented the outage" },
          takenBack: { does: "open again", says: "The outage is struck from the purpose, and the plan's limit has to carry the case alone" },
        },
      ],
      done: "Each weak point that would keep a service down too long has a proposed project with a sponsor, a sum of money and a recovery trial at its end",
      waits: [{ type: "project-plan", says: "Which systems the work leaves alone, and what it takes for granted, such as a host keeping its promises" }],
    },
    {
      activity: E8_3_7_2,
      writes: [{
        act: "ask", record: ContinuityPlan, one: "one for each service whose loss would hurt the business within days",
        fields: {
          "activity": { from: ["service.name", "service.description"], says: "The service in the words of the people who use it" },
          "rto_hours": { from: [A_PERSON, "service.outage_impact[].after_hours"], says: "How long it may be down, chosen by a person who has seen when the losses begin" },
          "rpo_hours": { from: [A_PERSON], says: "How many hours of work may be lost for good" },
          "set_by": { from: [A_PERSON], says: "Who chose the two limits" },
          "dependencies[].id": { from: [THE_RUN], says: "A short name for each thing the service leans on" },
          "dependencies[].what": { from: ["configuration-item.name", "connection.system", A_PERSON], says: "Every system, account, key and outside company the service needs" },
          "dependencies[].kind": { from: ["configuration-item.kind", THE_RUN], says: "What sort of thing each one is" },
          "dependencies[].single_point": { from: ["connection.failure.blocks[]", THE_RUN], says: "Marked when the service stops without it and nothing can take its place" },
          "steps[].id": { from: [THE_RUN], says: "A short name that a trial of the plan can point at" },
          "steps[].step": { from: [THE_RUN, "configuration-item.defined_in"], says: "What to do in order, with a rebuild from a clean copy for the day an attacker has locked the files" },
          "steps[].who": { from: ["service.owner", A_PERSON], says: "Who does each step" },
          "steps[].needs": { from: [A_PERSON], says: "Which backup or sign-in the step takes and the place it is kept, never the secret itself" },
          "owner": { from: ["service.owner", A_PERSON], says: "Whoever answers for the service keeps the plan true" },
          "review_date": { from: [THE_CLOCK], says: "The next reading, and sooner once something the service leans on has changed" },
        },
      }],
      inputs: [
        {
          record: Service, enough: { fields: ["name", "description", "owner"], says: "The service says what it does for people and who answers for it" },
          missing: { does: "wait", says: "With no service named, there is nothing to bring back" },
          weak: { does: "go on", says: "The founder keeps the plan for a service that nobody else answers for" },
          changed: { does: "open again", says: "The limits and the people in the steps are gone through again" },
          takenBack: { does: "open again", says: "The plan for a service the business stopped is put up for retiring" },
        },
        {
          record: ConfigurationItem, enough: { fields: ["name", "kind"], says: "The parts the service runs on are listed by name and sort" },
          missing: { does: "go on", says: "The plan is written around the outside systems alone, and says that nobody has listed what else the service runs on" },
          weak: { does: "go on", says: "A part nobody has described is marked as having no stand-in, and the first step is to find out what it is" },
          changed: { does: "open again", says: "The steps that touch the changed part are written again" },
          takenBack: { does: "open again", says: "The part leaves the list of what the service leans on, and so do its steps" },
        },
        {
          record: Connection, enough: { fields: ["system", "failure.blocks[]"], says: "Each outside system says which work stops without it" },
          missing: { does: "go on", says: "The plan says that the service leans on no outside system" },
          weak: { does: "go on", says: "The outside system is listed as having no stand-in until somebody shows otherwise" },
          changed: { does: "open again", says: "What stops when that system fails is read again, and the mark for no stand-in with it" },
          takenBack: { does: "open again", says: "A step that used the lost connection gets another way or is marked as open" },
        },
      ],
      done: "Each service the business cannot lose for long has two limits set by a person and steps somebody else could follow",
      waits: [
        { type: "crisis-arrangement", says: "What sets the plan in motion, who leads, who steps in, and how people are reached when email is down" },
        { type: "continuity-plan", says: "What must be true before a service that came back is opened to customers again, which the plan has no field for" },
      ],
    },
    {
      activity: E8_3_7_3,
      writes: [{
        act: "ask", record: AuditFinding, one: "one for each release that went live without an approved change behind it",
        fields: {
          "title": { from: ["software-release.name"], says: "Which release went out without a yes" },
          "criterion": { from: ["policy.rules[].text", THE_RUN], says: "The rule on changes that was broken, such as no change going live before somebody has approved it" },
          "condition": { from: ["software-release.deployed_at", "software-release.changes[]", "change-request.status"], says: "When it went live, and that it names no change or names one nobody had approved by then" },
          "effect": { from: ["configuration-item.criticality", "software-release.services[]"], says: "What could have broken, by how much the business leans on the systems it touched" },
          "grade": { from: ["change-request.type", THE_RUN], says: "Lower for an urgent repair approved the next day, higher for an ordinary change nobody ever approved" },
          "owner": { from: ["configuration-item.owner", A_PERSON], says: "Whoever answers for the system that was changed" },
          "due": { from: [THE_CLOCK], says: "Within days, while people still remember what was done" },
        },
      }],
      inputs: [
        {
          record: SoftwareRelease, enough: { fields: ["name", "changes[]", "deployed_at"], says: "Each release says when it went live and which requests it carried" },
          calls: { "status": "completed" },
          missing: { does: "wait", says: "Nothing has gone live, so nothing can have gone live without a yes" },
          weak: { does: "go on", says: "A release that names no request is itself the breach that is reported, and one with no day is reported with the day unknown" },
          changed: { does: "open again", says: "The release is looked at once more with the requests it now names" },
          takenBack: { does: "open again", says: "The breach reported for it is put up for withdrawal" },
        },
        {
          record: ChangeRequest, enough: { fields: ["type", "status"], says: "Each request says what sort of change it is and how far it has come" },
          calls: { "status": "submitted" },
          missing: { does: "go on", says: "Every release that went live counts as unapproved, since nobody has written a request down" },
          weak: { does: "go on", says: "A request of no stated sort is treated as an ordinary one that still needs a yes" },
          changed: { does: "open again", says: "A yes that turns out to have been given in time clears the breach" },
          takenBack: { does: "open again", says: "A release that leaned on the withdrawn request is checked for another yes" },
        },
        {
          record: Policy, enough: { fields: ["rules[].text", "effective_from"], says: "The rules on changes are written down with the day they began" },
          missing: { does: "go on", says: "Releases are held to the one plain rule that a person says yes first, and the breach says that no written rule stands behind it" },
          weak: { does: "go on", says: "A rule with no first day is taken to hold from the day it was written" },
          changed: { does: "keep", says: "A release is judged by the rules that held when it went out" },
          takenBack: { does: "keep", says: "The breach happened while the rule was in force" },
        },
        {
          record: ConfigurationItem, enough: { fields: ["owner", "criticality"], says: "The changed systems have an owner and are marked for how much depends on them" },
          missing: { does: "go on", says: "The founder has to answer for the breach, which says that the changed system is on no list" },
          weak: { does: "go on", says: "A system of unknown weight is treated as one the business leans on" },
          changed: { does: "open again", says: "An open breach passes to the system's new owner" },
          takenBack: { does: "keep", says: "Switching the system off later does not undo the unapproved change to it" },
        },
      ],
      done: "Every release that went live in the period either names a change approved beforehand or has a breach reported against it with somebody to answer",
      waits: [
        { type: "system-test", says: "Proof that a change was tried before it went live" },
        { type: "change-assessment", says: "The look back at an emergency change or one that failed" },
      ],
    },
    {
      activity: E8_3_7_4,
      writes: [{
        act: "ask", record: Exercise, one: "one for each outside provider the business could not work without, played through again every year",
        fields: {
          "plan": { from: ["continuity-plan.id"], says: "The recovery plan of the service that leans on the provider" },
          "title": { from: ["connection.system", "supplier.name"], says: "The provider and the failure that is played, such as the payment service gone for a week" },
          "kind": { from: [THE_RUN], says: "A talk around the table or a walk through the steps, since nobody switches a real provider off" },
          "objective": { from: ["continuity-plan.rto_hours", "connection.failure.blocks[]"], says: "Whether the stopped work can go on another way within the time the business can bear" },
          "touches_live": { from: [THE_RUN], says: "No, unless a person allows a real switch to the stand-in" },
          "scheduled_for": { from: [THE_CLOCK, A_PERSON], says: "A day on which everybody named in the steps can be there" },
          "ran_on": { from: [THE_CLOCK], says: "The day it was played" },
          "met_rto": { from: [A_PERSON], says: "Whether those who played it judge that the work would have gone on within the limit, since nothing really went down and nothing was timed" },
          "steps[].id": { from: ["continuity-plan.steps[].id"], says: "The step of the plan that was played" },
          "steps[].outcome": { from: ["continuity-plan.steps[].step", THE_RUN], says: "Which steps still held with the provider out of reach" },
          "steps[].note": { from: ["supplier.single_source", THE_RUN], says: "Why a step failed, and whether anybody could take the provider's place" },
        },
      }],
      inputs: [
        {
          record: ContinuityPlan, enough: { fields: ["rto_hours", "dependencies[].what", "steps[].step"], says: "The plan has a time limit, the providers it leans on and the steps to play" },
          missing: { does: "wait", says: "A rehearsal without the steps of a plan is only a conversation, and the plan is on its way from where recovery is planned" },
          weak: { does: "ask", says: "The plan's owner is asked for the missing steps or the limit before a day is set" },
          changed: { does: "open again", says: "The provider's failure is played again when the steps that deal with it are new" },
          takenBack: { does: "keep", says: "The report still tells how the provider's failure was met on the day it was played" },
        },
        {
          record: Connection, enough: { fields: ["system", "failure.blocks[]"], says: "The connection says who the provider is and which work halts without it" },
          missing: { does: "wait", says: "A business that has joined no outside system has no provider failure to play" },
          weak: { does: "go on", says: "Finding out what halts becomes the first question of the rehearsal" },
          changed: { does: "keep", says: "The next yearly round is played with what the connection says by then" },
          takenBack: { does: "keep", says: "The provider has been left, and its last rehearsal stays as a record of that time" },
        },
        {
          record: Supplier, enough: { fields: ["name", "single_source"], says: "The supplier says whether anybody else could do the same" },
          missing: { does: "go on", says: "The provider is known only by its connection, and the notes say that no stand-in has been looked for" },
          weak: { does: "go on", says: "The rehearsal assumes that nobody can take the provider's place" },
          changed: { does: "keep", says: "A second supplier found later counts from the next round on" },
          takenBack: { does: "keep", says: "What was played with that supplier in mind still happened" },
        },
      ],
      done: "Each provider the business could not work without has been played as failed within the last year, with an outcome for every step",
    },
    {
      activity: E8_3_7_5,
      writes: [
        {
          act: "create", record: TrainingPlan, one: "one for each year, for the people who have a job to do when systems fail",
          fields: {
            "name": { from: [THE_RUN], says: "Learning to recover our systems, with the year" },
            "status": { from: [THE_RUN], says: "A draft until a person agrees to the hours" },
            "starts": { from: [THE_CLOCK], says: "The first day of the period" },
            "ends": { from: [THE_CLOCK], says: "The last day of the period" },
            "owner": { from: ["continuity-plan.owner"], says: "Whoever keeps the recovery plan, because the lessons follow its steps" },
            "needs[].id": { from: [THE_RUN], says: "A short name for each gap" },
            "needs[].competency": { from: ["skill.id", "continuity-plan.steps[].step"], says: "The skill a recovery step takes, such as restoring a backup or finding the stored keys, in plain words where the list of skills does not have it" },
            "needs[].people[]": { from: ["people.people[].id", "continuity-plan.steps[].who", "exercise.steps[].outcome"], says: "Who is named for that step and has not yet shown they can do it" },
            "actions[].id": { from: [THE_RUN], says: "A short name for each lesson" },
            "actions[].need": { from: [THE_RUN], says: "The gap the lesson closes" },
            "actions[].method": { from: [THE_RUN], says: "On the job wherever the step can be practiced safely" },
            "actions[].practised_on": { from: ["continuity-plan.steps[].step"], says: "The real recovery task, such as bringing back last night's copy into an empty place" },
            "actions[].starts": { from: [A_PERSON], says: "The day the lesson is given" },
            "actions[].hours": { from: [THE_RUN], says: "How long it takes each person" },
            "evaluation": { from: ["exercise.elapsed_minutes", THE_RUN], says: "The time the same step takes before and after the lesson" },
            "hours_allowed": { from: [A_PERSON], says: "How much working time the business gives to this over the year" },
          },
        },
        {
          act: "create", record: TrainingRecord, one: "one for each person and each lesson they took",
          onlyIf: "a lesson of the plan has been given",
          fields: {
            "person": { from: ["people.people[].id"], says: "Who took the lesson" },
            "title": { from: ["continuity-plan.steps[].step"], says: "The recovery step it was about" },
            "verb": { from: [THE_RUN], says: "Whether they passed, failed or only attended" },
            "completed_on": { from: [THE_CLOCK], says: "The day of the lesson" },
            "competency": { from: ["skill.id", "continuity-plan.steps[].step"], says: "The skill that was practiced, called what the plan calls it" },
            "result.success": { from: [THE_RUN], says: "Whether they did the step without help" },
            "evidence": { from: [THE_RUN], says: "What they brought back or built, and where it can be seen" },
          },
        },
      ],
      inputs: [
        {
          record: ContinuityPlan, enough: { fields: ["owner", "steps[].step", "steps[].who"], says: "The plan says which step falls to whom" },
          missing: { does: "wait", says: "The steps of the recovery plan are what people have to learn, so the lessons start once there is one" },
          weak: { does: "ask", says: "The plan's owner is asked who does each step, so that the right person is taught" },
          changed: { does: "open again", says: "Lessons for the new or changed steps are added, and the ones already taken stay as they were" },
          takenBack: { does: "open again", says: "The lessons not yet given for its steps are dropped" },
        },
        {
          record: People, enough: { fields: ["people[].id"], says: "The people who can be named for a step are listed" },
          missing: { does: "wait", says: "There is nobody to teach until the business says who is in it" },
          weak: { does: "wait", says: "A lesson has to be booked for a person the business can point to" },
          changed: { does: "open again", says: "Somebody who joins or takes over a step gets the lesson that goes with it" },
          takenBack: { does: "open again", says: "The step of the person who left goes to somebody else, who then needs the lesson" },
        },
        {
          record: Skill, enough: { fields: ["name", "held_by[].person"], says: "The skill list says who already has each skill" },
          missing: { does: "go on", says: "The plan names the skill in its own words and treats everybody named in a step as still having to learn it" },
          weak: { does: "go on", says: "A skill nobody is recorded as having is taught to everyone whose step takes it" },
          changed: { does: "open again", says: "Whoever has since shown the skill is taken off the list of people to teach" },
          takenBack: { does: "open again", says: "The need is tied to another skill or written out in plain words" },
        },
        {
          record: Exercise, enough: { fields: ["steps[].outcome", "elapsed_minutes"], says: "The last trial says which steps failed and how long recovery took" },
          missing: { does: "go on", says: "Nobody has tried a recovery yet, so the first lesson doubles as the measure to compare with later" },
          weak: { does: "go on", says: "The plan says that the starting time is unknown and takes it at the first lesson" },
          changed: { does: "open again", says: "The order of the lessons follows the steps that are now known to have failed" },
          takenBack: { does: "open again", says: "The needs that were seen only in that trial are checked with the people concerned" },
        },
      ],
      done: "Everybody named in a recovery step they have not yet shown they can do has a lesson with a day, and each lesson given says whether they managed it",
      waits: [{ type: "training-program", says: "What each lesson teaches, and after how long it has to be taken again" }],
    },
    {
      activity: E8_3_7_6,
      writes: [{
        act: "ask", record: Exercise, one: "one for each time a backup is brought back and opened to see whether it is whole",
        fields: {
          "plan": { from: ["continuity-plan.id"], says: "The recovery plan that counts on this backup" },
          "title": { from: ["configuration-item.name", "continuity-plan.activity"], says: "Which store was brought back, and from the copy of which day" },
          "kind": { from: [THE_RUN], says: "A restore test" },
          "objective": { from: ["continuity-plan.rto_hours", "continuity-plan.rpo_hours"], says: "That the data is back within the time allowed, with no more lost than allowed, and what the trial itself could break" },
          "touches_live": { from: [THE_RUN], says: "No when the copy is opened in an empty place, yes when it would land on real data, which a person has to allow first" },
          "scheduled_for": { from: ["configuration-item.criticality", THE_CLOCK], says: "The next turn, more often for a store the business leans on heavily" },
          "ran_on": { from: [THE_CLOCK], says: "The day the copy was brought back" },
          "elapsed_minutes": { from: [THE_RUN], says: "The time from starting to the moment the data could be used" },
          "data_lost_hours": { from: [THE_RUN], says: "How much newer the live store was than the copy" },
          "steps[].id": { from: ["continuity-plan.steps[].id"], says: "The step of the plan that the restore went through" },
          "steps[].outcome": { from: ["continuity-plan.steps[].step", THE_RUN], says: "Which steps worked. A file that came back but was never opened has not passed" },
          "steps[].note": { from: [THE_RUN], says: "Which copy it was, where it was kept, and what was opened and counted" },
        },
      }],
      inputs: [
        {
          record: ContinuityPlan, enough: { fields: ["rto_hours", "rpo_hours", "steps[].needs"], says: "The plan sets both limits and says where the backup is kept" },
          missing: { does: "wait", says: "A restore can only pass against the two limits of a recovery plan, so the first trial follows the first plan" },
          weak: { does: "ask", says: "The plan's owner is asked where the backup is, which may show that there is none" },
          changed: { does: "open again", says: "A tighter limit or a new place for the backup calls for a fresh restore" },
          takenBack: { does: "keep", says: "The restore did happen and still shows what that copy was worth" },
        },
        {
          record: ConfigurationItem, enough: { fields: ["name", "kind", "criticality"], says: "The stores are listed with how much is lost while each is down" },
          missing: { does: "go on", says: "The backup that the plan names is brought back all the same, and the title says which part of the business it is for" },
          weak: { does: "go on", says: "A store of unknown weight is tried as often as the most important ones" },
          changed: { does: "open again", says: "A new version of the store is tried, since an old copy may not open in it" },
          takenBack: { does: "keep", says: "The trials of a store that was switched off stay as they were written" },
        },
      ],
      done: "The newest copy of each store the plans count on has been opened and checked, and the report gives the minutes it took and the hours it was missing",
      waits: [
        { type: "it-calendar-entry", says: "Which backups and other standing jobs run, and how often" },
        { type: "job-run", says: "Whether each backup since the last trial ran and came out whole" },
      ],
    },
  ],
  left: [],
};
