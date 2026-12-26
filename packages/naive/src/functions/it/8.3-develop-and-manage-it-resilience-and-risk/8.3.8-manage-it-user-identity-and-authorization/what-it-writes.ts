// What the activities of 8.3.8 that write no record today are to write (../../writing.ts).
import { Audit } from "../../../../records/types/audit.record.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Permission } from "../../../../records/types/permission.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { E8_3_8_5, E8_3_8_7, E8_3_8_8 } from "../../handles.ts";
import { A_PERSON, type ProcessWriting, THE_CLOCK, THE_RUN } from "../../writing.ts";

export const writing: ProcessWriting = {
  writes: [
    {
      activity: E8_3_8_5,
      writes: [
        {
          act: "ask", record: Audit, one: "one for each round in which the accounts and rights people and agents hold are gone through one by one",
          fields: {
            "title": { from: [THE_CLOCK], says: "Who can get into our systems, with the month of the round" },
            "kind": { from: [THE_RUN], says: "Internal, since nobody outside asked for it" },
            "objective": { from: [THE_RUN], says: "To show that every account belongs to somebody who still needs it and opens no more than their work takes" },
            "scope": { from: ["connection.title", "permission.role", THE_RUN], says: "Which systems and roles had every one of their accounts looked at, and which wait for another round" },
            "auditor": { from: [A_PERSON], says: "Who went through the accounts, with a plain word when it is also the one who hands them out" },
            "period_end": { from: [THE_CLOCK], says: "The day the lists of accounts were read" },
            "conclusion": { from: [THE_RUN, A_PERSON], says: "Whether the way access is given and taken away can be relied on. An account in the scope with nothing written against it was found right and stays" },
          },
        },
        {
          act: "ask", record: AuditFinding, one: "one for each account or right that should be cut back or closed",
          onlyIf: "an account or a right was found that its holder should not have, or not in full",
          fields: {
            "title": { from: ["people.people[].id", "permission.role", "connection.title"], says: "Whose account it is and in which system" },
            "criterion": { from: ["people.people[].role", "permission.tooling.connections[]", "permission.writes[]"], says: "What the holder's role is meant to reach" },
            "condition": { from: ["people.people[].id", THE_RUN], says: "What was found, such as an account of somebody who has left or a right kept from an earlier job" },
            "effect": { from: [THE_RUN], says: "What could be read, changed or sent with it" },
            "grade": { from: [THE_RUN], says: "Serious when somebody who has left can still get in, lighter for a right nobody has used" },
            "owner": { from: ["permission.activated_by", A_PERSON], says: "The person who gave the right, who now takes it back or says why it stays" },
            "due": { from: [THE_CLOCK], says: "The same day for somebody who has left, and within weeks for the others" },
          },
        },
      ],
      inputs: [
        {
          record: Permission, enough: { fields: ["role", "writes[]", "tooling.connections[]"], says: "Each role says what it may change and which systems it may use" },
          missing: { does: "go on", says: "No role has rights of its own written down, so each account is held against what its holder really does" },
          weak: { does: "go on", says: "Where a role's rights are only half written, the person who gave them says what was meant" },
          changed: { does: "open again", says: "Accounts of a role whose rights were cut are gone through again to see that the cut arrived" },
          takenBack: { does: "keep", says: "The round tells who could reach what on the day the lists were read" },
        },
        {
          record: People, enough: { fields: ["people[].id", "people[].role"], says: "It is written who is in the business today and in which role" },
          missing: { does: "wait", says: "Without a list of who is in the business, nobody can say which account belongs to nobody" },
          weak: { does: "go on", says: "A person with no role is asked what they use each account for" },
          changed: { does: "open again", says: "The accounts of somebody who has left or moved to other work are looked at the same day, without waiting for the next round" },
          takenBack: { does: "keep", says: "The round was held with the people who were there at the time" },
        },
        {
          record: Connection, enough: { fields: ["title"], says: "The outside systems in which accounts are held are listed" },
          missing: { does: "go on", says: "Only the rights in the business's own records are gone through, and the scope says that no outside system is in use" },
          weak: { does: "go on", says: "A system without a clear name is described by what it is used for" },
          changed: { does: "keep", says: "What changed in the system is seen when its accounts are next gone through" },
          takenBack: { does: "keep", says: "The accounts were looked at while the business still used that system" },
        },
      ],
      done: "The round names the systems whose accounts were all looked at, each account that is wrong has somebody who takes it away and a day, and one sentence says whether the way access is handed out holds",
      waits: [{ type: "user-account", says: "The answer for each single account, keep, change or remove, on the day it was given: today the round holds only the ones that are wrong" }],
    },
    {
      activity: E8_3_8_8,
      writes: [
        {
          act: "ask", record: Audit, one: "one for each time the joined sign-in is gone through from end to end",
          fields: {
            "title": { from: [THE_RUN], says: "How our systems share one sign-in, with the month it was looked at" },
            "kind": { from: [THE_RUN], says: "An internal look" },
            "objective": { from: [THE_RUN], says: "To show that closing one account shuts its holder out everywhere and that no system lets people in by a side door" },
            "scope": { from: ["connection.title", "configuration-item.name"], says: "Which systems were gone through, and which still keep their own list of users and were left out" },
            "criteria[]": { from: ["policy.rules[].text", THE_RUN], says: "The rules about access that the joined sign-in has to keep, or the one aim that a closed account opens nothing" },
            "auditor": { from: [A_PERSON], says: "Who tried the doors, which is said openly when that person also set the sign-in up" },
            "period_end": { from: [THE_CLOCK], says: "The day the settings were read" },
            "conclusion": { from: [THE_RUN, A_PERSON], says: "Whether the business can count on one closed account being enough" },
          },
        },
        {
          act: "ask", record: AuditFinding, one: "one for each joined system that lets somebody in who should be out, or in by a side door",
          onlyIf: "a system was found that does not follow the shared sign-in; where all of them did, the conclusion says so",
          fields: {
            "title": { from: ["connection.title"], says: "The system and its side door, in one line" },
            "criterion": { from: ["policy.rules[].text", "configuration-item.sign_in_level", THE_RUN], says: "The rule, the strength of sign-in or the plain aim of one door for everybody that it was held against" },
            "condition": { from: ["connection.protection", "connection.access.writes[].scope", "permission.tooling.connections[]"], says: "What was found: local passwords that still work, rights wider than needed, or a closed account that could still get in" },
            "effect": { from: ["configuration-item.data_class", THE_RUN], says: "What somebody could reach through the gap, by how secret the data behind it is" },
            "grade": { from: [THE_RUN], says: "Worth watching, or a small or serious breach" },
            "owner": { from: ["configuration-item.owner", A_PERSON], says: "Whoever looks after that system" },
            "due": { from: [THE_CLOCK], says: "The day an answer is owed, at once when a former member can still get in" },
          },
        },
      ],
      inputs: [
        {
          record: Connection, enough: { fields: ["title", "protection"], says: "Each joined system says how sign-in to it is done" },
          missing: { does: "wait", says: "With no outside system joined, there is no shared sign-in to go through" },
          weak: { does: "go on", says: "Not knowing how people get into a system is written up as something wrong with it" },
          changed: { does: "open again", says: "The changed system is gone through again on its own" },
          takenBack: { does: "keep", says: "What was found while the system was joined stays on file" },
        },
        {
          record: ConfigurationItem, enough: { fields: ["name", "owner", "sign_in_level"], says: "Each system names its keeper and the weakest sign-in it may accept" },
          missing: { does: "go on", says: "The founder is asked to close each gap, because no one else is listed as looking after the systems" },
          weak: { does: "go on", says: "Where no strength of sign-in was ever set, the report says so and judges by the access rules alone" },
          changed: { does: "open again", says: "A stricter sign-in level can turn a system that passed into one that does not" },
          takenBack: { does: "keep", says: "The report still describes the systems as they stood on the day" },
        },
        {
          record: Permission, enough: { fields: ["role", "tooling.connections[]"], says: "Each role says which joined systems it may use" },
          missing: { does: "go on", says: "The report states that nobody has set who may use what, so rights could not be compared with a rule" },
          weak: { does: "go on", says: "A role with no systems listed is taken to need none, and any access it has is reported" },
          changed: { does: "keep", says: "Rights given or taken since are seen in the next look" },
          takenBack: { does: "keep", says: "The look compared the systems with the rights in force at that time" },
        },
        {
          record: Policy, enough: { fields: ["rules[].text"], says: "The access rules are written down as sentences a system can break" },
          missing: { does: "go on", says: "The systems are held only to the aim that one closed account closes them all" },
          weak: { does: "go on", says: "The report lists the points on which the access rules are silent" },
          changed: { does: "open again", says: "Systems that passed under the old rules are held against the new ones" },
          takenBack: { does: "keep", says: "The report names the rules it used, though the business has dropped them" },
        },
      ],
      done: "The look names every joined system it tried, each gap has somebody to close it and a day, and one sentence says whether closing an account works everywhere",
      waits: [{ type: "user-account", says: "Which directory each person's sign-in is kept in and which systems it opens" }],
    },
  ],
  left: [
    { activity: E8_3_8_7, because: "no record type yet", type: "penetration-test", says: "The written leave to attack, the systems that were off limits, the ways in by how dangerous they are and the day the testers' access was cleared have no record. The faults alone would lose the leave, without which the test may not start" },
  ],
};
