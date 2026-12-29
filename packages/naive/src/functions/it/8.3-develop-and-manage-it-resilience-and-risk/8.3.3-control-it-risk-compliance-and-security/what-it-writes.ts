// What the activities of 8.3.3 that write no record today are to write (../../writing.ts).
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { ControlTest } from "../../../../records/types/control-test.record.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Incident } from "../../../../records/types/incident.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { SavedView } from "../../../../records/types/saved-view.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { Skill } from "../../../../records/types/skill.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import { Audit } from "../../../../records/types/audit.record.ts";
import { E8_3_3_1, E8_3_3_10, E8_3_3_2, E8_3_3_5, E8_3_3_6, E8_3_3_7, E8_3_3_8, E8_3_3_9 } from "../../handles.ts";
import { A_PERSON, type ProcessWriting, THE_CLOCK, THE_RUN } from "../../writing.ts";

export const writing: ProcessWriting = {
  writes: [
    {
      activity: E8_3_3_2,
      writes: [{
        act: "ask", record: Risk, change: true, one: "one for each risk already written down in which somebody attacks an important system, now that the harm has been worked through and priced",
        fields: {
          "consequence": { from: ["risk.cause", "configuration-item.depends_on[]", "process.functions[]"], says: "How far the harm travels from the system that is hit to the systems that rest on it, and which parts of the business stop" },
          "impact.low": { from: [A_PERSON], says: "What a mild case would cost, such as one day of lost work" },
          "impact.high": { from: [A_PERSON], says: "What a bad case would cost, such as lost customer files and the customers who leave over them" },
          "impact.currency": { from: [A_PERSON], says: "The currency both figures are in" },
          "impact.estimate.basis": { from: ["risk.impact.high", "configuration-item.criticality", "process.name", A_PERSON], says: "The sum behind the figures: which work stops, for how long, what an hour of it is worth, and why that differs from the first guess" },
          "impact.estimate.by": { from: [A_PERSON], says: "Whoever put the figures there, so a weak guess can be questioned" },
          "review_date": { from: [THE_CLOCK], says: "The day the figures are looked at again, sooner the larger the bad case" },
        },
      }],
      inputs: [
        {
          record: Risk, enough: { fields: ["title", "cause"], says: "The risk says what the attack is and by which way it would come in" },
          shows: { category: "security" },
          missing: { does: "wait", says: "With no attack written down there is no harm to work through" },
          weak: { does: "wait", says: "How far an attack reaches depends on where it starts, so the way in is written down first" },
          changed: { does: "open again", says: "A different way in reaches different systems, so the harm is worked through again" },
          takenBack: { does: "keep", says: "The figures stay as what was thought of that attack on that day" },
        },
        {
          record: ConfigurationItem, enough: { fields: ["criticality", "depends_on"], says: "Each system says how much is lost while it is down and what it needs to work" },
          shows: { criticality: "high" },
          missing: { does: "wait", says: "Without a list of systems nobody can say what an attacker would reach" },
          weak: { does: "go on", says: "A system that does not say what it rests on is counted alone, and the reasoning behind the figure says the harm may travel further" },
          changed: { does: "open again", says: "A new link between systems can carry an attack further, so the loss is priced again" },
          takenBack: { does: "open again", says: "A system that is gone can't be attacked, so its share comes out of the loss" },
        },
        {
          record: Process, enough: { fields: ["name", "functions"], says: "Each piece of recurring work says which parts of the business it runs through" },
          missing: { does: "go on", says: "No recurring work is written down yet, so the owner says in words who would be stopped" },
          weak: { does: "go on", says: "Work that does not say which parts of the business it crosses is named, and the parts are left for its owner to fill" },
          changed: { does: "open again", says: "The list of who would be stopped is read again" },
          takenBack: { does: "open again", says: "Work the business no longer does costs nothing to stop, so it comes out of the sum" },
        },
      ],
      done: "Each risk of an attack on an important system has a mild and a bad figure in money, with the reasoning beside them and the name of whoever gave them",
    },
    {
      activity: E8_3_3_5,
      writes: [{
        act: "create", record: TrainingPlan, one: "one for the coming year, covering everybody who uses the business's systems",
        fields: {
          "name": { from: [THE_RUN], says: "What the plan is called, with the year it is for" },
          "starts": { from: [THE_CLOCK, A_PERSON], says: "The day the first lesson can be given" },
          "ends": { from: [THE_CLOCK], says: "A year later, when it is due to come round again" },
          "owner": { from: ["people.people[].role"], says: "Whoever makes sure the lessons are really given" },
          "needs[].id": { from: [THE_RUN], says: "A short name for the need" },
          "needs[].competency": { from: ["skill.id", "risk.cause"], says: "What people have to be able to do so that the risk does not come true, such as spotting a fake invoice" },
          "needs[].people": { from: ["people.people[].id", "skill.held_by[].person"], says: "Who can't do it yet, which is everybody for the common risks and only whoever runs a system for the rest" },
          "actions[].id": { from: [THE_RUN], says: "A short name for the lesson" },
          "actions[].need": { from: [THE_RUN], says: "The need the lesson answers" },
          "actions[].method": { from: [A_PERSON], says: "How it is taught, where practice on the job is a fair answer in a team of two" },
          "actions[].practised_on": { from: ["risk.title", "policy.rules[].text"], says: "The real task it is tried on, such as handling a trick message sent on purpose" },
          "evaluation": { from: ["risk.title"], says: "What is measured before and after to see that people act differently, such as the share of trick messages that somebody reports" },
          "hours_allowed": { from: [A_PERSON], says: "The working hours the business gives to it" },
          "budget.value": { from: [A_PERSON], says: "The most it may cost, which can be nothing" },
          "budget.currency": { from: [A_PERSON], says: "The currency the most it may cost is in" },
        },
      }],
      inputs: [
        {
          record: Risk, enough: { fields: ["title", "cause"], says: "The risk says what could happen and what a person would do or fail to do that lets it" },
          missing: { does: "wait", says: "Lessons built on no real danger are the ones people forget, so a first risk is written down before a plan" },
          weak: { does: "go on", says: "A risk that names no cause can't tell anybody what to do differently, so it is left out of the lessons until it does" },
          changed: { does: "open again", says: "A lesson built on the old cause is looked at again" },
          takenBack: { does: "open again", says: "The need that rests on that risk alone is proposed for dropping" },
        },
        {
          record: People, enough: { fields: ["people[].id", "people[].role"], says: "Everybody in the business is listed with their role" },
          missing: { does: "ask", says: "A plan has to say who learns, so the list of people is asked for" },
          weak: { does: "wait", says: "Without a role nobody can tell who only uses the systems and who runs them" },
          changed: { does: "open again", says: "Somebody who joins or changes role is added to the needs that fit them" },
          takenBack: { does: "open again", says: "Somebody who has left comes out of the needs" },
        },
        {
          record: Skill, enough: { fields: ["name", "held_by[].person"], says: "The ability is named, and whoever has it is listed" },
          missing: { does: "go on", says: "No abilities are written down, so the plan counts everybody as not yet able" },
          weak: { does: "go on", says: "An ability nobody is listed for is treated as one everybody still has to learn" },
          changed: { does: "open again", says: "Whoever has shown the ability since then comes out of the need" },
          takenBack: { does: "open again", says: "The need is put in plain words until the ability is named again" },
        },
        {
          record: Policy, enough: { fields: ["rules[].text"], says: "The rules on using systems are written in sentences somebody could follow or break" },
          missing: { does: "go on", says: "There are no written rules yet, so lessons teach how to meet the danger and cite no rule" },
          weak: { does: "go on", says: "A policy with no rules in it adds nothing to a lesson and is left out" },
          changed: { does: "open again", says: "A lesson that teaches the old rule would teach people wrong, so it is rewritten" },
          takenBack: { does: "open again", says: "Practice on that rule comes out of the plan" },
        },
      ],
      done: "The plan has been asked for with every live risk that people can prevent turned into something named people will learn and try on a real task",
      waits: [
        { type: "training-material", says: "The lesson itself, with the live danger each part is built on" },
        { type: "training-program", says: "How often the training comes round again, and what calls for it sooner" },
      ],
    },
    {
      activity: E8_3_3_6,
      writes: [
        {
          act: "ask", record: Process, one: "one for the regular report on IT risk and one for the warning that can't wait for it",
          fields: {
            "name": { from: [THE_RUN], says: "What the report is called, such as the monthly look at IT risk" },
            "purpose": { from: [A_PERSON], says: "What its readers decide with it" },
            "owner": { from: ["people.people[].role"], says: "The one person or role that stands behind the report" },
            "trigger": { from: [A_PERSON, "policy.limits[].text"], says: "The day of the month it goes out, or for the warning, the loss that is too large to wait" },
            "outputs": { from: [THE_RUN], says: "The report itself, by name" },
            "customers": { from: ["people.people[].id", A_PERSON], says: "Who receives it, inside the business and outside it" },
            "steps[].id": { from: [THE_RUN], says: "A short name for each part of making the report" },
            "steps[].do": { from: [THE_RUN], says: "What is done: gather the facts, check them, send them, write down what the readers decided" },
            "steps[].by": { from: ["people.people[].role", A_PERSON], says: "Who does that step, which can be an agent for the gathering" },
            "steps[].control_point": { from: [THE_RUN], says: "Yes on the step where a person checks the facts before they go out" },
            "status": { from: [THE_RUN], says: "A draft until its owner agrees to it" },
          },
        },
        {
          act: "create", record: SavedView, one: "one, showing the IT risks straight from the live list so that nobody copies figures into a report",
          fields: {
            "title": { from: [THE_RUN], says: "What readers will see it called" },
            "record": { from: [THE_RUN], says: "The list of risks" },
            "scope": { from: [THE_RUN], says: "Shared by the IT function, so it does not vanish with one person" },
            "owner": { from: ["people.people[].id"], says: "Whoever stands behind the report" },
            "layout": { from: [A_PERSON], says: "A plain table unless the readers prefer another form" },
            "fields": { from: [A_PERSON], says: "What the readers need to see: the event, who owns it, what a bad case costs, what is being done and the day it is next looked at" },
            "filters[].field": { from: [THE_RUN], says: "The parts of a risk it is sorted out by, such as its category and whether it is closed" },
            "filters[].op": { from: [THE_RUN], says: "How each of those parts is compared" },
            "filters[].value": { from: ["risk.category"], says: "The values kept in, so only open operational, security and privacy risks show" },
            "sort[].field": { from: [THE_RUN], says: "What a bad case costs, so the largest stands on top" },
          },
        },
      ],
      inputs: [
        {
          record: People, enough: { fields: ["people[].id", "people[].role"], says: "The people who could receive or prepare the report are listed with their roles" },
          missing: { does: "ask", says: "A report needs a reader and somebody who stands behind it, so the list of people is asked for" },
          weak: { does: "wait", says: "The report can't be given to a role nobody has filled in" },
          changed: { does: "open again", says: "When a reader or the owner of the report leaves, somebody else is named" },
          takenBack: { does: "open again", says: "The report is given a new owner before the next one is due" },
        },
        {
          record: Risk, enough: { fields: ["category", "status"], says: "Each risk says what kind it is and whether it is still open" },
          missing: { does: "go on", says: "The rhythm and the readers can be settled before the first risk, and the first report then says none is written down" },
          weak: { does: "go on", says: "A risk of no stated kind would be missing from the view, so the step that checks the facts looks for such risks before the report goes out" },
          changed: { does: "keep", says: "The view always shows the risk as it stands, so nothing has to be set up again" },
          takenBack: { does: "keep", says: "It drops out of the view by itself" },
        },
        {
          record: Policy, enough: { fields: ["limits[].text"], says: "The business has said in a figure how much loss it can live with" },
          missing: { does: "go on", says: "The owner says how large a loss has to be before somebody is warned the same day, and that is marked as their own judgment" },
          weak: { does: "go on", says: "A limit with no figure can't set off a warning, so the owner's own judgment is used" },
          changed: { does: "open again", says: "The point where a warning can't wait moves with the limit" },
          takenBack: { does: "open again", says: "The owner is asked for a figure to stand in its place" },
        },
      ],
      done: "Somebody can open the view and see today's IT risks, and the regular report and the urgent warning each have a reader, an owner and a rhythm",
    },
    {
      activity: E8_3_3_7,
      writes: [{
        act: "ask", record: Policy, one: "one, on how IT news reaches the people it touches",
        fields: {
          "title": { from: [THE_RUN], says: "What the standard is called" },
          "topic": { from: [THE_RUN], says: "IT" },
          "purpose": { from: [THE_RUN], says: "That people hear about changes, dangers and breakdowns in time, in words they understand, and always the same way" },
          "scope": { from: ["service.users"], says: "Who writes and who receives, taken from the people each service has, and that marketing is left out" },
          "owner": { from: [A_PERSON], says: "Whoever makes sure messages go out this way" },
          "rules[].id": { from: [THE_RUN], says: "A short name for the rule" },
          "rules[].text": { from: ["service.support", "process.trigger", A_PERSON], says: "One sentence for each kind of news: how it is sent, who writes it, who agrees to it first, what it must say and where a reader can ask back" },
          "limits[].id": { from: [THE_RUN], says: "A short name for the promise" },
          "limits[].name": { from: [THE_RUN], says: "What the promise is about, such as notice before planned work" },
          "limits[].text": { from: [A_PERSON, "incident.impact"], says: "The figure people can count on, such as three days' notice before planned work and a message every hour while something is broken" },
          "effective_from": { from: [A_PERSON], says: "The day it begins to bind" },
          "review_date": { from: [THE_CLOCK], says: "A year on, or sooner after a breakdown that people heard about too late" },
        },
      }],
      inputs: [
        {
          record: Service, enough: { fields: ["users", "support"], says: "Each service says who uses it and where they turn for help" },
          missing: { does: "wait", says: "Until there is a service that somebody uses, there is no IT news to send" },
          weak: { does: "go on", says: "Where a service names no place to ask for help, the standard names one person for all of them" },
          changed: { does: "open again", says: "New users may need another way of being told, so the rules are read against them" },
          takenBack: { does: "open again", says: "Rules made only for that service come out" },
        },
        {
          record: Process, enough: { fields: ["trigger", "customers"], says: "The report on IT risk says when it goes out and who gets it" },
          missing: { does: "go on", says: "Nobody has settled the risk reports yet, so the standard covers planned work and breakdowns and says risk news is still to come" },
          weak: { does: "go on", says: "A report with no named readers is treated as going to the founder alone" },
          changed: { does: "open again", says: "The rule on urgent warnings is brought in line with the new rhythm" },
          takenBack: { does: "open again", says: "The rule that rested on that report is dropped" },
        },
        {
          record: Incident, enough: { fields: ["impact"], says: "The breakdown says who was touched and how badly" },
          missing: { does: "go on", says: "Nothing has broken yet, so how often people hear more during a breakdown is the owner's best guess" },
          weak: { does: "go on", says: "A breakdown that does not say whom it touched teaches nothing about whom to tell, so it is passed over" },
          changed: { does: "keep", says: "The standard is not rewritten for each correction to an old breakdown, and the yearly reading picks it up" },
          takenBack: { does: "keep", says: "The promise stands on its owner's say and not on that one breakdown" },
        },
      ],
      done: "For planned work, a danger and a breakdown, anybody can read in one place who tells them, how, how soon and where to ask back",
    },
    {
      activity: E8_3_3_9,
      writes: [{
        act: "create", record: DecisionRecord, one: "one for each tool or AI service that is in use and that nobody has cleared",
        fields: {
          "question": { from: ["configuration-item.name", "spend-register.vendor", "connection.system"], says: "Whether the business goes on using this tool, with its name and what people use it for" },
          "status": { from: [THE_RUN], says: "Open until a person answers, then decided" },
          "options": { from: [THE_RUN], says: "Allow it, allow it for a trial or for some uses only, replace it, or stop it" },
          "reasons[].claim": { from: ["configuration-item.data_class", "connection.access.writes[].what", "spend-register.purpose"], says: "What people get from it, the most secret data that has gone into it, and what it can change without asking anybody" },
          "reasons[].kind": { from: [THE_RUN], says: "Whether that speaks for the tool or against it" },
          "answer": { from: [A_PERSON], says: "The verdict, with the last day when it is a trial and the uses that are off limits when it is a limited one" },
          "provenance.approved_by": { from: [A_PERSON], says: "Who gave the verdict, which is never an agent" },
          "provenance.approved_at": { from: [THE_CLOCK], says: "When they gave it" },
        },
      }],
      inputs: [
        {
          record: ConfigurationItem, enough: { fields: ["name", "data_class"], says: "Each tool found in use is listed with the most secret data it holds, and at least one of them has no verdict yet" },
          missing: { does: "wait", says: "What people use is written down first, the free tools included, because there is no verdict to give on a tool nobody has named" },
          weak: { does: "go on", says: "Where nobody knows what data went into a tool, the reasons say so and count it as the most secret the business has" },
          changed: { does: "open again", says: "A tool that now holds more secret data than when it was allowed is judged again" },
          takenBack: { does: "keep", says: "The verdict stays, so the same tool is not argued over from nothing if it comes back" },
        },
        {
          record: Connection, enough: { fields: ["system", "access.writes[].what"], says: "Each outside system says what it may change" },
          missing: { does: "go on", says: "Nothing outside is connected, so a tool is judged on what people put into it by hand" },
          weak: { does: "go on", says: "A connection that does not say what it may change is treated as able to change everything it can see" },
          changed: { does: "open again", says: "A tool that gains the power to change more is put to a person again" },
          takenBack: { does: "keep", says: "The verdict was on the tool as it was then connected" },
        },
        {
          record: SpendRegister, enough: { fields: ["vendor", "purpose"], says: "Each regular payment says who is paid and what for" },
          missing: { does: "go on", says: "No payment stands behind any tool, so what people get from it is taken from their own words" },
          weak: { does: "go on", says: "A payment with no stated purpose is put to whoever made it" },
          changed: { does: "keep", says: "A new price does not change whether the tool is safe" },
          takenBack: { does: "keep", says: "People can go on using a tool after the payments stop, so the verdict holds" },
        },
      ],
      done: "Every tool found in use is either cleared already or has a verdict with a name and a day on it",
    },
    {
      activity: E8_3_3_10,
      writes: [{
        act: "ask", record: CorrectiveAction, one: "one for each risk to the systems whose safeguard was tried and did not hold, where no rule was broken along with it",
        fields: {
          "title": { from: ["risk.title"], says: "The weakness that is being closed, in one line" },
          "trigger": { from: ["control-test.result"], says: "That a safeguard failed when it was tried" },
          "risk": { from: ["control.risks[]", "risk.id"], says: "The risk that safeguard was there to keep down, which stays open until this is done" },
          "containment[].id": { from: [THE_RUN], says: "A short name for the stopgap" },
          "containment[].step": { from: [A_PERSON, "risk.treatment_plan"], says: "What holds the danger down until the real fix is in, such as shutting off an account" },
          "containment[].owner": { from: [A_PERSON], says: "The one person who puts the stopgap in place" },
          "containment[].due": { from: [A_PERSON], says: "When it has to be in place, in days and not months" },
          "root_cause": { from: ["control-test.evidence", "audit-finding.condition", A_PERSON], says: "Why the safeguard did not hold, without blaming a person" },
          "steps[].id": { from: [THE_RUN], says: "A short name for that piece of the fix" },
          "steps[].step": { from: ["risk.treatment_plan", A_PERSON], says: "One thing to do towards the lasting fix" },
          "steps[].owner": { from: [A_PERSON], says: "The one person who has promised that step" },
          "steps[].due": { from: [A_PERSON], says: "The day it is promised for" },
          "timeline[].at": { from: [THE_CLOCK], says: "The day the work was opened, and each day a promised date moved" },
          "timeline[].what": { from: [THE_RUN], says: "What moved and why, so the first promise can still be read under the newest" },
          "owner": { from: ["risk.owner"], says: "Whoever answers for the risk answers for bringing it down" },
          "target_date": { from: [A_PERSON], says: "The day the whole weakness should be closed" },
        },
      }],
      inputs: [
        {
          record: Risk, enough: { fields: ["owner", "treatment_plan"], says: "The risk names who answers for it and what the business means to do about it" },
          missing: { does: "wait", says: "With no risk written down nobody can say what the failed safeguard leaves open" },
          weak: { does: "go on", says: "Where the risk has no plan yet, the first step of the work is for its owner to make one" },
          changed: { does: "open again", says: "A new plan for the risk means new steps, and the old dates stay in the timeline" },
          takenBack: { does: "open again", says: "The work is proposed for stopping, since there is no longer a danger it serves" },
        },
        {
          record: ControlTest, enough: { fields: ["evidence"], says: "The trial says that the safeguard did not hold, or held only in part, and what was read to know it" },
          calls: { "result": "ineffective" },
          missing: { does: "wait", says: "No safeguard has been tried and found wanting, so there is nothing to mend" },
          weak: { does: "go on", says: "The stopgap goes in all the same, and the first step of the fix is to try the safeguard again and write down what is seen" },
          changed: { does: "open again", says: "A corrected result can mean that the weakness was never there, or that another one is" },
          takenBack: { does: "open again", says: "The weakness is checked again before more work goes into it" },
        },
        {
          record: Control, enough: { fields: ["risks"], says: "The safeguard says which risks it is there to keep down" },
          missing: { does: "wait", says: "A trial of a safeguard that is on no list can't be tied to a risk" },
          weak: { does: "wait", says: "A safeguard that names no risk is there for a rule, and its failure is followed up as a broken rule" },
          changed: { does: "open again", says: "If the safeguard now answers other risks, the work is tied to those" },
          takenBack: { does: "open again", says: "Mending a safeguard the business gave up makes no sense, so the owner of the risk says what takes its place" },
        },
        {
          record: AuditFinding, enough: { fields: ["condition"], says: "The finding says what is actually wrong" },
          missing: { does: "go on", says: "No review has written about it, so the cause rests on the trial alone" },
          weak: { does: "go on", says: "A finding that does not say what is wrong is sent back to whoever raised it, and the cause is taken from the trial" },
          changed: { does: "open again", says: "The steps are read against what the finding now says" },
          takenBack: { does: "open again", says: "Steps that answered only that finding are proposed for dropping" },
        },
      ],
      done: "Each open weakness has a stopgap, a lasting fix with a name and a date on every step, and a line for each date that slipped",
    },
    {
      activity: E8_3_3_8,
      writes: [
        {
          act: "ask", record: Audit, one: "one for each round of looking for what could attack, leak or fail in the systems",
          fields: {
            "title": { from: [THE_CLOCK], says: "The look for dangers, with the month it was made" },
            "kind": { from: [THE_RUN], says: "Internal, unless somebody outside was hired to look" },
            "objective": { from: ["configuration-item.data_class", A_PERSON], says: "What the business wants to be sure of, such as that nobody outside can reach customer data" },
            "scope": { from: ["configuration-item.name", "connection.title"], says: "The systems and outside links that were looked at, and by name the ones that were not" },
            "criteria": { from: ["policy.id", THE_RUN], says: "The business's own limits for risk, and the outside method the look followed" },
            "auditor": { from: [THE_RUN], says: "Who did the looking, person or agent" },
            "period_start": { from: [THE_CLOCK], says: "The first day of looking" },
            "period_end": { from: [THE_CLOCK], says: "The last day of looking" },
            "conclusion": { from: [A_PERSON], says: "Where the business is most open to harm, in one sentence" },
          },
        },
        {
          act: "ask", record: AuditFinding, one: "one for each weak point found in a system or on a link to the outside",
          onlyIf: "a weak point was found; the dangers themselves are written down as risks when risks are next worked through",
          fields: {
            "title": { from: [THE_RUN], says: "The weak point in a few words, such as a login page with no limit on guesses" },
            "criterion": { from: ["policy.rules[].text", THE_RUN], says: "The rule or common practice it falls short of" },
            "condition": { from: ["configuration-item.baseline", "connection.access"], says: "What is really there on that system or link" },
            "effect": { from: ["configuration-item.data_class"], says: "What somebody could reach or stop through it" },
            "grade": { from: [THE_RUN], says: "How badly it falls short" },
            "owner": { from: ["configuration-item.owner"], says: "Whoever looks after that system" },
            "due": { from: [A_PERSON], says: "The day by which that person has to answer for it" },
          },
        },
      ],
      inputs: [
        {
          record: ConfigurationItem, enough: { fields: ["name", "owner", "data_class"], says: "Each system says who looks after it and how sensitive its data is" },
          missing: { does: "wait", says: "Nobody can look for a way into systems that are not listed" },
          weak: { does: "go on", says: "A system with an unknown keeper or unknown data is treated as holding the most sensitive kind, and the founder answers for it" },
          changed: { does: "open again", says: "A system that now holds more sensitive data has its turn again" },
          takenBack: { does: "keep", says: "The round tells what was in use on those days, and an open weak point is closed as gone with the system" },
        },
        {
          record: Connection, enough: { fields: ["title", "access"], says: "Each link to the outside says what may pass through it" },
          missing: { does: "go on", says: "The scope says that no outside links were on record, so doors nobody listed may have been missed" },
          weak: { does: "go on", says: "A link that doesn't say what may pass is reported as a weak point itself" },
          changed: { does: "open again", says: "A link that now lets more through is looked at again" },
          takenBack: { does: "keep", says: "The result for a link that was cut stays part of that round" },
        },
        {
          record: Policy, enough: { fields: ["rules[].text"], says: "The rules on risk say what the business will not put up with" },
          missing: { does: "go on", says: "The look follows an outside method alone and says that the business has set no limit of its own" },
          weak: { does: "go on", says: "Where the rules name no limit, the conclusion leaves it to the founder whether it is too much" },
          changed: { does: "open again", says: "Weak points once found bearable are weighed by the new limit" },
          takenBack: { does: "keep", says: "The round goes on naming the rule it was held against" },
        },
      ],
      done: "Every system on the list was looked at or named as left out, each weak point has somebody who has to answer for it, and one sentence says where the business is most open to harm",
      waits: [{ type: "audit", says: "What was taken for granted, what could not be looked at, and how sure those who looked are" }],
    },
  ],
  left: [
    {
      activity: E8_3_3_1, because: "no record type yet", type: "obligation-assessment",
      says: "Judging a duty means saying why it holds this business and the worst that breaking it could bring. The list of duties can say that one does not apply, but it has no place for the reason or for the penalty",
    },
  ],
};
