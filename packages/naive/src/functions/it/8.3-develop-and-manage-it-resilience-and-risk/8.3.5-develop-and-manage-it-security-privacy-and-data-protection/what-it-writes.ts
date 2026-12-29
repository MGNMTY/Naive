// What the activities of 8.3.5 that write no record today are to write (../../writing.ts).
import { AccessGrant } from "../../../../records/types/access-grant.record.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { Audit } from "../../../../records/types/audit.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { ControlTest } from "../../../../records/types/control-test.record.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Permission } from "../../../../records/types/permission.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { E8_3_5_1, E8_3_5_2, E8_3_5_4, E8_3_5_5, E8_3_5_6, E8_3_5_7 } from "../../handles.ts";
import { A_PERSON, type ProcessWriting, THE_CLOCK, THE_RUN } from "../../writing.ts";

export const writing: ProcessWriting = {
  writes: [
    {
      activity: E8_3_5_2,
      writes: [
        {
          act: "create", record: DecisionRecord, one: "one, on how the business governs the safety of its systems and of the data it holds about people",
          fields: {
            "question": { from: [THE_RUN], says: "Who answers for security and privacy as a whole, who checks them, and how the two of them work together" },
            "status": { from: [THE_RUN], says: "Open until the founder answers, then decided" },
            "options": { from: [THE_RUN, "people.people[].role"], says: "The ways that fit a business of this size, such as the founder holding both, one named person holding both, or an outside adviser who checks" },
            "reasons[].claim": { from: ["obligation.basis", "policy.rules[].text"], says: "What the laws, contracts and own rules ask for, such as a named person for data protection, and what each way would cost in time" },
            "reasons[].kind": { from: [THE_RUN], says: "Whether that speaks for a way or against it" },
            "answer": { from: [A_PERSON], says: "The way that was chosen, with the person who answers and the person who checks" },
            "provenance.approved_by": { from: [A_PERSON], says: "The founder, or whoever they gave this to" },
            "provenance.approved_at": { from: [THE_CLOCK], says: "When they chose it" },
          },
        },
        {
          act: "modify", record: DecisionRights, one: "the entries on living with a security risk and on loosening a safeguard",
          fields: {
            "classes[].id": { from: ["decision-rights.classes[].id", THE_RUN], says: "The entry that is there already, or a short name for one that has to be added" },
            "classes[].description": { from: [THE_RUN], says: "What is decided, such as leaving a known weakness as it is" },
            "classes[].condition": { from: [A_PERSON], says: "How large a risk may be, or how long a safeguard may be off, before it goes to somebody higher" },
            "classes[].owner": { from: [A_PERSON, "people.people[].role"], says: "The role that holds this kind of decision under the way that was chosen" },
            "classes[].level": { from: [A_PERSON], says: "Whether that role decides alone, decides and tells others, only recommends, or passes it up. An agent never loosens a safeguard by itself" },
            "classes[].decision": { from: [THE_RUN], says: "The decision above, so anybody who meets the rule can find out why it is so" },
          },
        },
      ],
      inputs: [
        {
          record: DecisionRights, enough: { fields: ["classes[].id", "classes[].description"], says: "The list of who may decide what is there, and each kind of decision is described" },
          missing: { does: "wait", says: "Every business starts out with this list, so if it is not there it has to be put back before anybody's say can be changed" },
          weak: { does: "wait", says: "Nobody can be given a decision that is not described" },
          changed: { does: "open again", says: "A change made elsewhere to one of these entries is held against the way that was chosen" },
          takenBack: { does: "open again", says: "The entries are proposed again, so the choice does not hang in the air" },
        },
        {
          record: People, enough: { fields: ["people[].id", "people[].role"], says: "The people who could answer for security and privacy are listed with their roles" },
          missing: { does: "ask", says: "Somebody has to answer for this by name, so the list of people is asked for" },
          weak: { does: "wait", says: "A decision is given to a role, so the roles have to be filled in" },
          changed: { does: "open again", says: "When whoever answers for security leaves or changes role, the question is put again" },
          takenBack: { does: "open again", says: "The founder answers for it until somebody else is named" },
        },
        {
          record: Obligation, enough: { fields: ["title", "basis"], says: "Each duty says what it asks and which law or contract it comes from" },
          missing: { does: "go on", says: "No duty is written down yet, so the reasons say that no law has been checked for a named person" },
          weak: { does: "go on", says: "A duty with no law or contract behind it is mentioned and carries no weight in the choice" },
          changed: { does: "open again", says: "A law that now asks for a named person or an outside check can overturn the choice" },
          takenBack: { does: "keep", says: "A good way of governing does not become wrong because one duty fell away" },
        },
        {
          record: Policy, enough: { fields: ["topic", "rules[].text"], says: "The rules on security and privacy are written down under their topic" },
          missing: { does: "go on", says: "The rules can be written after somebody answers for them, and the reasons say there are none yet" },
          weak: { does: "go on", says: "A policy that holds no rules asks for nothing, so it plays no part" },
          changed: { does: "keep", says: "Who decides stays the same when a rule under them is reworded" },
          takenBack: { does: "keep", says: "Whoever answers for security still does, and now has a rule to replace" },
        },
      ],
      done: "One person is named who answers for security and privacy, it is said who checks them or that nobody else is there to, and the list of who may decide what says the same",
    },
    {
      activity: E8_3_5_4,
      writes: [
        {
          act: "ask", record: ControlTest, one: "one for each lock, sign-in rule or access rule that was tried in this review",
          fields: {
            "control": { from: ["control.id"], says: "The safeguard that was tried" },
            "tested_on": { from: [THE_CLOCK], says: "The day of the review on which somebody tried it" },
            "tested_by": { from: [A_PERSON], says: "Who tried it, and not whoever runs it where there is anybody else" },
            "method": { from: [THE_RUN], says: "Whether somebody was asked, watched it work, read its settings or tried to get past it" },
            "population": { from: ["access-grant.holder", "permission.role"], says: "How many keys, roles or stores the safeguard should have covered" },
            "sample": { from: [THE_RUN], says: "How many of those were looked at, which in a small business is all of them" },
            "exceptions": { from: [THE_RUN], says: "How many were wrong, such as a key still held by somebody who has left or a role that can reach more than its work needs" },
            "result": { from: [THE_RUN, A_PERSON], says: "Whether the safeguard holds, holds in part or does not hold" },
            "evidence": { from: ["access-grant.holder", "permission.writes[]", "control.evidence"], says: "The lists and settings that were really read" },
          },
        },
        {
          act: "modify", record: ConfigurationItem, one: "each store, device or account that holds data the business would not show to a stranger",
          fields: {
            "encryption": { from: [A_PERSON, THE_RUN], says: "How the data is scrambled where it rests and on its way, as found by looking at the settings, or that it is not scrambled at all" },
          },
        },
      ],
      inputs: [
        {
          record: Control, enough: { fields: ["objective", "evidence"], says: "Each safeguard says what it should stop and what it leaves behind that can be looked at" },
          missing: { does: "ask", says: "Nothing can be tried until somebody has said which safeguards there are, so the first ones are asked for" },
          weak: { does: "go on", says: "A safeguard that leaves nothing to look at is tried by asking, and the result says that this is the weakest way" },
          changed: { does: "open again", says: "A safeguard that now works another way is tried again" },
          takenBack: { does: "keep", says: "The trial says how things stood on that day" },
        },
        {
          record: ConfigurationItem, enough: { fields: ["kind", "data_class"], says: "Each store and device says what it is and how secret the data on it is" },
          shows: { kind: "data-store", data_class: "restricted" },
          missing: { does: "wait", says: "Until the places where data sits are listed, nobody can check how it is protected there" },
          weak: { does: "go on", says: "A store that does not say how secret its data is gets looked at as if it held the most secret kind" },
          changed: { does: "open again", says: "A store that now holds more secret data has its protection looked at again" },
          takenBack: { does: "keep", says: "How its data was protected stays readable after the store is gone" },
        },
        {
          record: Permission, enough: { fields: ["role", "writes"], says: "Each role says what it can change" },
          missing: { does: "go on", says: "No role has written limits, so each has the reach it starts with, and the trial says that is what was looked at" },
          weak: { does: "go on", says: "A role that lists nothing it may change is checked for what it can really do" },
          changed: { does: "open again", says: "A role that can reach more than before is held against its work again" },
          takenBack: { does: "keep", says: "What the role could reach on the day of the review stays as it was read" },
        },
        {
          record: AccessGrant, enough: { fields: ["holder", "kind"], says: "Each key, badge or door code says who holds it" },
          missing: { does: "go on", says: "The business has handed out no keys, so only sign-in and access rules are tried" },
          weak: { does: "go on", says: "A key with no known holder counts as one that is wrong" },
          changed: { does: "open again", says: "A key that went to somebody new is looked at in the next review, which is brought forward if the holder is from outside" },
          takenBack: { does: "keep", says: "The count of keys was right on the day it was taken" },
        },
      ],
      done: "Every safeguard on data has a trial from this review, and every store that holds private data says how it is scrambled or that it is not",
      waits: [{ type: "user-account", says: "Each sign-in account with its one holder, how they prove who they are, and whether it was kept, cut back or closed" }],
    },
    {
      activity: E8_3_5_5,
      writes: [
        {
          act: "ask", record: Audit, one: "one for each application that was looked at",
          fields: {
            "title": { from: ["configuration-item.name"], says: "The security look at that application, with its version" },
            "kind": { from: [THE_RUN], says: "Internal, or external when somebody outside does it" },
            "objective": { from: ["control.objective"], says: "What the look has to show, written before it starts" },
            "scope": { from: ["configuration-item.version", "connection.endpoints[].host", A_PERSON], says: "Which version and which outside addresses are in, and what was left out" },
            "criteria": { from: ["control.reference", A_PERSON], says: "The published security standard the application is held against, by the parts that were used" },
            "auditor": { from: [A_PERSON], says: "Who looked, and it is said openly when that is also whoever built it" },
            "period_start": { from: [THE_CLOCK], says: "The first day of the look" },
            "period_end": { from: [THE_CLOCK], says: "The last day of it" },
            "conclusion": { from: [THE_RUN, A_PERSON], says: "In a sentence, whether the application is safe enough to go on using as it is" },
          },
        },
        {
          act: "ask", record: ControlTest, one: "one for each protection of the application that was tried, whether or not it held",
          fields: {
            "control": { from: ["control.id"], says: "The protection that was tried, such as sign-in or checking what people type in" },
            "tested_on": { from: [THE_CLOCK], says: "The day of the attempt" },
            "tested_by": { from: [A_PERSON], says: "The person or the scanning tool that made the attempt" },
            "method": { from: [THE_RUN], says: "By reading the code and settings, by watching it run or by trying to break it" },
            "result": { from: [THE_RUN], says: "Whether it held, held in part, did not hold or could not be tried" },
            "evidence": { from: ["configuration-item.version", THE_RUN], says: "What the attempt gave back, with the version it was made on" },
          },
        },
        {
          act: "ask", record: AuditFinding, one: "one for each weakness found",
          onlyIf: "a protection did not hold or a weakness came to light",
          fields: {
            "title": { from: [THE_RUN, "configuration-item.name"], says: "The weakness in one line, with the application or library it sits in" },
            "criterion": { from: ["control.reference"], says: "The part of the standard it falls short of" },
            "condition": { from: [THE_RUN], says: "What is actually wrong, in words the founder understands" },
            "effect": { from: ["configuration-item.data_class", THE_RUN], says: "What an attacker could do to this business with it, which weighs more than a score" },
            "grade": { from: [A_PERSON], says: "How serious it is here, which sets the order of the fixes" },
            "control": { from: ["control.id"], says: "The protection that did not hold" },
            "owner": { from: ["configuration-item.owner"], says: "Whoever answers for the application" },
            "due": { from: [A_PERSON], says: "The day it must be fixed by, soonest for the most serious" },
          },
        },
      ],
      inputs: [
        {
          record: ConfigurationItem, enough: { fields: ["version", "owner"], says: "The application is listed with the version in use and who answers for it" },
          missing: { does: "wait", says: "Until an application is listed there is nothing to look at" },
          weak: { does: "go on", says: "An application that is only rented shows no version, so the day of the look stands in for it, and where nobody answers for the application the founder does" },
          changed: { does: "open again", says: "A new version can close a weakness or bring one, so the protections are tried again" },
          takenBack: { does: "keep", says: "What was found in the application stays, in case it is brought back" },
        },
        {
          record: Control, enough: { fields: ["objective"], says: "Each protection says what it should stop" },
          missing: { does: "ask", says: "The protections an application needs are asked for, since a trial has to be a trial of something" },
          weak: { does: "wait", says: "A protection that does not say what it should stop can't pass or fail" },
          changed: { does: "open again", says: "The protection is tried against what it should now stop" },
          takenBack: { does: "keep", says: "The attempt was made and its result stands for that day" },
        },
        {
          record: Connection, enough: { fields: ["endpoints[].host"], says: "Each connected system says which outside address it is reached at" },
          missing: { does: "go on", says: "The application talks to nothing outside, and the scope says so" },
          weak: { does: "go on", says: "A connection with no known address is named as something that was not looked at" },
          changed: { does: "open again", says: "A new outside address is a new way in, so it is tried" },
          takenBack: { does: "keep", says: "The address was open on the day of the look" },
        },
      ],
      done: "For each application somebody can read which version was tried, which protections held, and who fixes each weakness by when, or that none was found",
      waits: [{ type: "audit-finding", says: "A finding has no field for the application or library the weakness sits in, so for now only its title says it" }],
    },
  ],
  left: [
    {
      activity: E8_3_5_1, because: "no record type yet", type: "obligation-assessment",
      says: "For each rule on keeping data private, this judges which data, systems and people the rule reaches, whether a written rule of the business answers it, and how far it is met. The list of duties holds only the duty and its date",
    },
    {
      activity: E8_3_5_6, because: "no record type yet", type: "workplace-check",
      says: "What this leaves is one walk round one place where equipment is kept, with the day, what was found at each door, lock and alarm, and what could damage the equipment there. Today only a trial of one lock or a repair job could be written down, and neither says that the place was walked",
    },
    {
      activity: E8_3_5_7, because: "no record type yet", type: "security-alert",
      says: "Most of this work is reading warnings and saying which were real and how that was known. A false alarm has nowhere to be written, because an incident begins only once something is truly wrong. Without the false ones nobody can see whether the watching works",
    },
  ],
};
