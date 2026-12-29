// What the activities of 8.3.6 that write no record today are to write (../../writing.ts).
import { Audit } from "../../../../records/types/audit.record.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { ControlTest } from "../../../../records/types/control-test.record.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { E8_3_6_1, E8_3_6_2, E8_3_6_3, E8_3_6_4, E8_3_6_5 } from "../../handles.ts";
import { A_PERSON, type ProcessWriting, THE_CLOCK, THE_RUN } from "../../writing.ts";

export const writing: ProcessWriting = {
  writes: [
    {
      activity: E8_3_6_1,
      writes: [{
        act: "create", record: Project, one: "one for each group of repairs to broken rules that is too big to finish inside a corrective action and that no project covers yet",
        fields: {
          "name": { from: [THE_RUN], says: "A few words that say what gets fixed, such as moving all sign-ins behind one directory" },
          "purpose": { from: ["corrective-action.root_cause", "audit-finding.effect"], says: "The weakness it removes, the repair plans it finishes, and what the business is spared" },
          "kind": { from: [THE_RUN], says: "An IT project, whichever function owns the broken rule" },
          "status": { from: [THE_RUN], says: "Proposed, because only a person commits the money and the people" },
          "sponsor": { from: [A_PERSON], says: "The one person who answers for the weakness being gone" },
          "manager": { from: ["corrective-action.owner"], says: "Whoever holds the largest of the repair plans, unless a person names somebody else" },
          "starts": { from: [A_PERSON], says: "The first day somebody can work on the repairs" },
          "ends": { from: ["corrective-action.target_date", "obligation.due_date"], says: "The latest day that still meets the rule and the dates the repair plans promised" },
          "deliverables[]": { from: ["corrective-action.steps[].evidence"], says: "What must be there for each repair to count as finished" },
          "milestones[].id": { from: [THE_RUN], says: "A short name for the stage, by which later reports refer to it" },
          "milestones[].name": { from: ["corrective-action.steps[].step"], says: "One for each large repair, and a last one for the new test of the mended control" },
          "milestones[].due": { from: ["corrective-action.steps[].due"], says: "The day each repair was promised for" },
          "budget.value": { from: [A_PERSON], says: "The most it may cost" },
          "budget.currency": { from: [A_PERSON], says: "The currency the most it may cost is counted in" },
          "benefits[].what": { from: ["audit-finding.title", "corrective-action.title"], says: "Which breach is closed for good, or which failed control works again" },
        },
      }],
      inputs: [
        {
          record: CorrectiveAction, enough: { fields: ["owner", "root_cause", "steps[].step"], says: "Each repair plan says why the fault happened, what has to be done and who answers for it" },
          missing: { does: "wait", says: "Nothing has been found that needs repair, so there is no project to plan" },
          weak: { does: "wait", says: "A repair with no known cause would be planned blind, so its owner writes the cause down first" },
          changed: { does: "open again", says: "The deliverables and dates taken from that repair plan are set again" },
          takenBack: { does: "open again", says: "Its repair is taken out, and the project is put up for cancelling when none is left" },
        },
        {
          record: AuditFinding, enough: { fields: ["title", "condition", "effect"], says: "The breach behind the repair says what was found and what it costs or risks" },
          missing: { does: "go on", says: "The purpose then rests on the repair plans alone and says that no written breach stands behind them" },
          weak: { does: "go on", says: "The project names the breach and says that its harm has not been worked out" },
          changed: { does: "open again", says: "The purpose and the benefits are read against what the breach now says" },
          takenBack: { does: "open again", says: "The sponsor is asked whether the work is still worth its cost" },
        },
        {
          record: Obligation, enough: { fields: ["due_date"], says: "The rule says by which day it has to be met" },
          missing: { does: "go on", says: "The end date then rests on the repair plans, and the project says that no law sets it" },
          weak: { does: "go on", says: "The project names the rule as having no date and keeps the dates of the repair plans" },
          changed: { does: "open again", says: "An earlier legal date pulls the end date and the milestones forward" },
          takenBack: { does: "open again", says: "The end date is set again from the repair plans alone" },
        },
      ],
      done: "Every repair plan that is too big to finish on its own sits in a proposed project with a sponsor, a budget and dates, and the project says what counts as finished",
      waits: [{ type: "project-dependency", says: "The steps that wait for an outside supplier, and the day that supplier promised" }],
    },
    {
      activity: E8_3_6_2,
      writes: [
        {
          act: "ask", record: Audit, one: "one for each round in which the controls over the systems and the bought services are looked at",
          fields: {
            "title": { from: [THE_RUN], says: "The round by its period, such as controls over our systems, first half of the year" },
            "kind": { from: [THE_RUN], says: "Internal, because the business looks at itself" },
            "objective": { from: ["control.objective"], says: "What the round has to show, written before the first control is tried" },
            "scope": { from: ["control.name", "supplier.name"], says: "Which of the business's own services and which bought ones are in, and which are left out" },
            "criteria[]": { from: ["control.obligations[]", "control.reference"], says: "The rules that the controls in this round are there to serve" },
            "auditor": { from: [A_PERSON], says: "Who looks, which can be an agent when the founder performs every control alone" },
            "period_start": { from: [THE_CLOCK], says: "The day after the last round's period ended, or the day the first control began" },
            "period_end": { from: [THE_CLOCK], says: "The last day looked at" },
            "conclusion": { from: [THE_RUN, A_PERSON], says: "Whether the controls as a whole can be relied on, in one sentence the auditor stands behind" },
          },
        },
        {
          act: "ask", record: ControlTest, one: "one for each control in the round that no other review has tried in the period, the ones that could not be tried included",
          onlyIf: "a control in the round has not been tried by another review in the period",
          fields: {
            "control": { from: ["control.id"], says: "The control that was tried" },
            "tested_on": { from: [THE_CLOCK], says: "The day it was tried" },
            "tested_by": { from: [A_PERSON, THE_RUN], says: "The person or agent who tried it, and not the one who performs it" },
            "method": { from: [THE_RUN], says: "Whether somebody was asked, the work was watched, its traces were read or it was done again" },
            "population": { from: ["control.frequency", "control.evidence"], says: "How many times it should have run in the period, counted from its traces where it runs only when something happens" },
            "sample": { from: [THE_RUN], says: "How many of those runs were looked at" },
            "exceptions": { from: [THE_RUN], says: "How many of the runs looked at had gone wrong or left no trace" },
            "result": { from: [THE_RUN], says: "Works, works in part, does not work, or was not tried" },
            "evidence": { from: ["control.evidence", "supplier.certifications[]"], says: "The log, record or supplier's certificate that was actually read" },
            "note": { from: [THE_RUN], says: "Why a control was not tried or was tried another way than planned" },
          },
        },
      ],
      inputs: [
        {
          record: Control, enough: { fields: ["objective", "frequency", "evidence"], says: "Each control says what it is for, how often it runs and what one run leaves behind" },
          missing: { does: "ask", says: "Risk and compliance is asked to list the controls, since there is nothing to try without them" },
          weak: { does: "go on", says: "A control that leaves no trace is tried by watching it or asking about it, and the note says that this proves less" },
          changed: { does: "keep", says: "The test tells how the control ran in the period it covers, and the new form is tried in the next round" },
          takenBack: { does: "keep", says: "The test stands as proof of how the control worked while the business still used it" },
        },
        {
          record: Supplier, enough: { fields: ["name", "certifications[]"], says: "The supplier names the outside certificates it holds for its own controls" },
          missing: { does: "go on", says: "The scope then says that only the business's own services were looked at" },
          weak: { does: "go on", says: "The controls that rest on that supplier are marked as not tried, because it shows no certificate" },
          changed: { does: "keep", says: "A certificate gained or lost later is read in the next round" },
          takenBack: { does: "keep", says: "The round says which supplier was looked at then, even if the business has left it since" },
        },
      ],
      done: "Every control in the scope has a dated test or a dated reason why it was not tried, and the round has one conclusion",
      waits: [{ type: "supplier", says: "What a supplier's own audit report covers, which exceptions it lists and what it leaves to its customers: the supplier record has only the names of certificates" }],
    },
    {
      activity: E8_3_6_4,
      writes: [
        {
          act: "ask", record: AuditFinding, one: "one for each law, contract term or rule of the business that is not met because the control behind it failed",
          fields: {
            "title": { from: ["control.name", "control-test.result"], says: "The fault in one line, such as leavers keep their accounts for weeks" },
            "criterion": { from: ["obligation.basis", "control.objective"], says: "The law or contract term that was broken, or the rule of the business that the control is there to keep" },
            "condition": { from: ["control-test.exceptions", "control-test.sample", "control-test.evidence"], says: "What was seen instead, with how many cases out of how many" },
            "cause": { from: ["control-test.note"], says: "The first view of why it happened, said as a condition and not as somebody's fault" },
            "effect": { from: ["obligation.cure", THE_RUN], says: "What the breach can cost if it stays as it is" },
            "grade": { from: [THE_RUN, A_PERSON], says: "How serious it is, from an observation to a major breach" },
            "control": { from: ["control-test.control"], says: "The control that failed" },
            "owner": { from: ["control.owner", A_PERSON], says: "Whoever performs the control, who now has to answer" },
            "due": { from: [THE_CLOCK, "obligation.due_date"], says: "The day an answer is owed, sooner for a serious breach or a near legal date" },
          },
        },
        {
          act: "ask", record: CorrectiveAction, one: "one for each breach of a rule that has to be put right. A safeguard that failed against a risk, with no rule broken, is followed up with that risk",
          onlyIf: "the breach has to be put right, which is so unless a person says that the business will live with it",
          fields: {
            "title": { from: [THE_RUN], says: "What will be true once it is put right" },
            "trigger": { from: [THE_RUN], says: "A control failure" },
            "containment[].id": { from: [THE_RUN], says: "A short name for each thing done today" },
            "containment[].step": { from: [THE_RUN], says: "What stops the harm today, such as closing the accounts that were found open" },
            "containment[].owner": { from: ["control.owner", A_PERSON], says: "The one person who does it today" },
            "root_cause": { from: ["control-test.note", A_PERSON], says: "The condition that let it happen, once somebody has looked for it" },
            "steps[].id": { from: [THE_RUN], says: "A short name for each part of the repair" },
            "steps[].step": { from: [THE_RUN], says: "What has to change so that it does not come back" },
            "steps[].owner": { from: [A_PERSON], says: "One name for each step" },
            "steps[].due": { from: ["obligation.due_date", A_PERSON], says: "A day before the rule has to be met again" },
            "steps[].evidence": { from: ["control.evidence"], says: "The trace that shows the step is done" },
            "owner": { from: [A_PERSON], says: "The person the breach is passed up to, who answers for the whole repair" },
          },
        },
      ],
      inputs: [
        {
          record: ControlTest, enough: { fields: ["control", "result", "evidence"], says: "The test names its control, how it came out and what was read to say so" },
          calls: { "result": "ineffective" },
          missing: { does: "wait", says: "Until a control has been tried, nobody knows of a breach to pass up" },
          weak: { does: "wait", says: "A failure with nothing read behind it is sent back to whoever ran the test" },
          changed: { does: "open again", says: "A corrected test can lower the grade or clear the breach" },
          takenBack: { does: "open again", says: "The breach that rested on it is put up for withdrawal" },
        },
        {
          record: Control, enough: { fields: ["owner", "objective"], says: "The control names who performs it and what it is meant to prevent" },
          missing: { does: "ask", says: "Risk and compliance is asked which control the test was of, because a breach needs somebody to answer it" },
          weak: { does: "go on", says: "The founder answers for the breach until the control has somebody who performs it" },
          changed: { does: "open again", says: "The breach is handed to the new owner if it is still open" },
          takenBack: { does: "open again", says: "A person says whether the repair still makes sense for a control the business gave up" },
        },
        {
          record: Obligation, enough: { fields: ["basis", "due_date"], says: "The duty cites its law or contract clause and gives a date" },
          missing: { does: "go on", says: "Only rules the business set for itself can then be broken, and the breach says that no law or contract stands behind the one it names" },
          weak: { does: "go on", says: "The breach names the duty and says that its source or its date is still open" },
          changed: { does: "open again", says: "The dates of the repair are moved if the duty now falls sooner" },
          takenBack: { does: "open again", says: "The grade is judged again without a legal duty behind it" },
        },
      ],
      done: "Every rule that a failed control left unmet has a breach with somebody to answer for it, and every breach that has to be put right has a repair with dated steps",
    },
  ],
  left: [
    { activity: E8_3_6_3, because: "worked out from other records", says: "Which rules are met, which controls failed, which exceptions run out and which breaches are late can all be counted from the duties, controls, tests and exceptions on any day" },
    { activity: E8_3_6_5, because: "no record type yet", type: "audit-request", says: "What the auditor asked for, who gathers it, when it is due and whether it was accepted has no record. The audit itself is there, but it holds the whole visit and not one request" },
  ],
};
