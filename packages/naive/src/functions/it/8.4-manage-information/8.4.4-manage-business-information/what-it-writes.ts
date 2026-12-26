// What the activities of 8.4.4 that write no record today are to write (../../writing.ts).
import { Audit } from "../../../../records/types/audit.record.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { KnowledgeSources } from "../../../../records/types/knowledge-sources.record.ts";
import { Permission } from "../../../../records/types/permission.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { TraceSpan } from "../../../../records/types/trace-span.record.ts";
import { VentureDataModel } from "../../../../records/types/venture-data-model.record.ts";
import { E8_4_4_1, E8_4_4_2, E8_4_4_3, E8_4_4_4 } from "../../handles.ts";
import { A_PERSON, type ProcessWriting, THE_CLOCK, THE_RUN } from "../../writing.ts";

export const writing: ProcessWriting = {
  writes: [
    {
      activity: E8_4_4_1,
      writes: [
        {
          act: "ask", record: AuditFinding, one: "one for each data rule that stored records were found to break",
          fields: {
            "title": { from: ["venture-data-model.entities[].name"], says: "The kind of record and what is wrong with it, such as orders with no customer" },
            "criterion": { from: ["venture-data-model.constraints[].rule"], says: "The data rule that was broken, in its own words" },
            "condition": { from: [THE_RUN, "connection.system"], says: "How many records broke it out of how many looked at, on which day and in which system, with one example by its number" },
            "cause": { from: [THE_RUN], says: "Where the wrong value came in, as far as it can be seen" },
            "effect": { from: [THE_RUN, A_PERSON], says: "What goes wrong when somebody acts on the bad data" },
            "grade": { from: [THE_RUN], says: "By the share that is wrong and the harm it does" },
            "owner": { from: ["knowledge-sources.rules[].owner", A_PERSON], says: "The role that answers for that kind of record" },
            "due": { from: [THE_CLOCK], says: "The day an answer is owed, before the data is next relied on" },
          },
        },
        {
          act: "ask", record: CorrectiveAction, one: "one for each broken data rule that a person says is worth mending",
          onlyIf: "a person says that mending the records is worth the work",
          fields: {
            "title": { from: ["venture-data-model.constraints[].rule"], says: "The rule that will hold again" },
            "trigger": { from: [THE_RUN], says: "A finding from the check of the data" },
            "root_cause": { from: [THE_RUN, "connection.sync.direction"], says: "What lets bad data in, such as a form that accepts an empty field or a feed that overwrites good values" },
            "containment[].id": { from: [THE_RUN], says: "A short name for each stopgap" },
            "containment[].step": { from: [THE_RUN], says: "How people are kept from using the wrong records until they are mended" },
            "containment[].owner": { from: ["knowledge-sources.rules[].owner", A_PERSON], says: "Whoever answers for those records" },
            "steps[].id": { from: [THE_RUN], says: "A short name for each piece of mending" },
            "steps[].step": { from: [THE_RUN], says: "First close the way the bad data came in, then mend what is already stored" },
            "steps[].owner": { from: ["knowledge-sources.rules[].owner", A_PERSON], says: "One role for the source and one for the stored records, which may be the same" },
            "steps[].due": { from: [A_PERSON], says: "A day for each repair" },
            "owner": { from: ["knowledge-sources.rules[].owner", A_PERSON], says: "The role that answers until the check comes back clean" },
            "target_date": { from: [A_PERSON], says: "The day the data is checked again" },
          },
        },
      ],
      inputs: [
        {
          record: VentureDataModel, enough: { fields: ["entities[].name", "constraints[].rule"], says: "The data model says what must hold for each kind of record" },
          missing: { does: "wait", says: "Data can only be called wrong against a rule, and none has been written" },
          weak: { does: "wait", says: "The person who keeps the definitions writes at least one rule for the records that matter most" },
          changed: { does: "open again", says: "The records are checked against the new rule" },
          takenBack: { does: "open again", says: "Faults that broke only the dropped rule are put up for withdrawal" },
        },
        {
          record: Connection, enough: { fields: ["system", "sync.direction"], says: "Each outside system says which way its data moves" },
          missing: { does: "go on", says: "Only the records in the business's own folder are checked, and the fault says so" },
          weak: { does: "go on", says: "The fault says that it is not known which side brought the wrong value in" },
          changed: { does: "open again", says: "Records that came through the changed system are checked again" },
          takenBack: { does: "keep", says: "The wrong records are still in store, so the fault stands without the system they came from" },
        },
        {
          record: KnowledgeSources, enough: { fields: ["rules[].record", "rules[].owner"], says: "The map says who answers for each kind of record" },
          missing: { does: "go on", says: "The founder is named as the one who has to answer" },
          weak: { does: "go on", says: "A fault in records nobody owns goes to the founder, which is noted as a fault of its own" },
          changed: { does: "open again", says: "An open repair is handed to the new owner" },
          takenBack: { does: "open again", says: "Open repairs go to the founder until the records have an owner again" },
        },
      ],
      done: "Every data rule has been checked, and each one that is broken has a count, an example, an owner and a day by which that owner answers",
      waits: [{ type: "ranking", says: "Which kinds of data do the most harm when they are wrong, so that those are checked first" }],
    },
    {
      activity: E8_4_4_2,
      writes: [{
        act: "modify", record: Connection, one: "each connection that brings data in or sends it out, gone through feed by feed",
        fields: {
          "interface_standards[]": { from: [THE_RUN], says: "The layout and version the feed really follows today, read from what arrived" },
          "idempotency.reconciliation.cadence": { from: [A_PERSON, THE_RUN], says: "How often both sides are compared, hourly, daily or weekly" },
          "idempotency.reconciliation.compares": { from: ["venture-data-model.entities[].identifier", "venture-data-model.entities[].attributes[].known_as[].name", "connection.external_id.field"], says: "What is matched on both sides, such as the number of orders and their totals" },
          "failure.stale[]": { from: ["venture-data-model.entities[].name", "connection.authoritative_for[].record", THE_RUN], says: "Which records grow old when the feed dries up" },
          "failure.blocks[]": { from: ["configuration-item.services[]", THE_RUN], says: "Which work has to stop until it is back" },
          "note": { from: ["configuration-item.support_ends", THE_RUN], says: "What was seen in the last delivery that needs care, such as a field that came empty or a store that will soon lose support, or that nothing was" },
        },
      }],
      inputs: [
        {
          record: Connection, enough: { fields: ["system", "sync.direction", "external_id.field"], says: "The connection names the outside system, which way data moves and how items are told apart there" },
          missing: { does: "wait", says: "No feed exists yet, so there is none to keep in order" },
          weak: { does: "wait", says: "Two sides cannot be compared until each item can be recognized on both" },
          changed: { does: "open again", says: "The layout and the comparison are read again for that feed" },
          takenBack: { does: "keep", says: "The last known layout stays on the closed connection, for anybody who has to read old deliveries" },
        },
        {
          record: VentureDataModel, enough: { fields: ["entities[].name", "entities[].identifier"], says: "The kinds of records are named, with what tells one from the next" },
          missing: { does: "go on", says: "The feed is described in the outside system's own words, and only the number of items is compared" },
          weak: { does: "go on", says: "Records that cannot be told apart are compared by their count and by nothing else" },
          changed: { does: "open again", says: "What is matched follows the new way of telling records apart" },
          takenBack: { does: "open again", says: "The list of what goes stale is written again in the outside system's words" },
        },
        {
          record: ConfigurationItem, enough: { fields: ["kind", "services[]"], says: "The stores the feeds land in are listed with the services that rest on them" },
          missing: { does: "go on", says: "The note says that the data lands in the business's own folder or in a store nobody has listed" },
          weak: { does: "go on", says: "The work that stops is told by whoever uses the feed, because nobody has written down which services rest on the store" },
          changed: { does: "open again", says: "The feed is tried against the new version of the store" },
          takenBack: { does: "open again", says: "The feed is pointed at the store that takes over, or marked as having nowhere to land" },
        },
      ],
      done: "Each feed states its layout, how the two sides are compared and what stops without it, as seen in a delivery that really arrived",
      waits: [{ type: "it-calendar-entry", says: "When each delivery is due, so that a late one is noticed" }],
    },
    {
      activity: E8_4_4_4,
      writes: [{
        act: "modify", record: VentureDataModel, one: "the business's description of its records, gone through for every kind that is about people",
        fields: {
          "entities[].allowed_uses[].use": { from: [A_PERSON, "policy.rules[].text", "connection.personal_data[].why"], says: "What the people concerned were told their details would be used for, one use per line, starting from what each outside system is given them for. A use they were never told of is put to a person and not added" },
          "entities[].allowed_uses[].ground": { from: [A_PERSON, "policy.rules[].basis"], says: "What allows that use, such as their consent or a contract with them" },
        },
      }],
      inputs: [
        {
          record: VentureDataModel, enough: { fields: ["entities[].name", "entities[].personal_data"], says: "Each kind of record says whether it is about people" },
          missing: { does: "wait", says: "Uses can be allowed only for records that have been named" },
          weak: { does: "go on", says: "A kind of record that does not say whether it is about people gets its uses written down as if it were" },
          changed: { does: "open again", says: "A kind of record that now holds details about people needs its uses written down" },
          takenBack: { does: "open again", says: "The allowed uses are carried over to the description that replaces it" },
        },
        {
          record: Connection, enough: { fields: ["personal_data[].what", "personal_data[].why"], says: "Each outside system says which facts about people reach it and why" },
          missing: { does: "go on", says: "Nothing about people leaves the business, so only uses inside it are written" },
          weak: { does: "go on", says: "Facts that cross for no stated reason are put to a person as a use nobody has allowed" },
          changed: { does: "open again", says: "A new fact sent outside is checked against what people were told" },
          takenBack: { does: "open again", says: "A use that only that system had is taken off the list" },
        },
        {
          record: Policy, enough: { fields: ["rules[].text", "rules[].basis"], says: "The privacy rules are written down with the law behind each" },
          missing: { does: "go on", says: "A person names the ground for each use, and none is assumed" },
          weak: { does: "go on", says: "A rule that cites no law is not taken as a ground for using people's details" },
          changed: { does: "open again", says: "Each use is held against the new rule and struck if it is no longer allowed" },
          takenBack: { does: "open again", says: "Uses that leaned on the dropped rule need another ground or have to stop" },
        },
      ],
      done: "Every kind of record about people lists the uses they were told of, each with what allows it, and any use seen without one has been put to a person",
      waits: [{ type: "permission", says: "Which roles may read each kind of record: a role's permission says only what it may change" }],
    },
    {
      activity: E8_4_4_3,
      writes: [
        {
          act: "ask", record: Audit, one: "one for each round of looking at how the business's information is really used, by people and by agents",
          fields: {
            "title": { from: [THE_CLOCK], says: "How our information was used, with the months it covers" },
            "kind": { from: [THE_RUN], says: "Internal, because only the business's own use is looked at" },
            "objective": { from: [THE_RUN], says: "To show that information was opened by those whose work needs it, for that work and no other" },
            "scope": { from: ["trace-span.name", "connection.title", THE_RUN], says: "Which logs were read, the agents' own and those the outside systems keep, and which systems keep none" },
            "criteria[]": { from: ["permission.id", THE_RUN], says: "What each role may use, or simply what its work needs where nothing is written" },
            "auditor": { from: [A_PERSON], says: "Who read the logs, and it is said openly when their own use is in them" },
            "period_start": { from: [THE_CLOCK], says: "The first day the logs were read for" },
            "period_end": { from: [THE_CLOCK], says: "The last day the logs were read for" },
            "conclusion": { from: [THE_RUN, A_PERSON], says: "Whether the information is used as it should be, in one sentence" },
          },
        },
        {
          act: "ask", record: AuditFinding, one: "one for each use that went beyond what a person's or an agent's work needs",
          onlyIf: "the logs show a use that somebody's work does not explain",
          fields: {
            "title": { from: [THE_RUN], says: "Who used what, in one line, such as the sales agent reading pay records" },
            "criterion": { from: ["permission.tooling.connections[]", "permission.writes[]", THE_RUN], says: "What that role was meant to use" },
            "condition": { from: ["trace-span.name", "trace-span.start", THE_RUN], says: "What was opened, how often and on which days, and where in the log it can be seen" },
            "effect": { from: [THE_RUN], says: "What came or could come of it, more when the records are about people" },
            "grade": { from: [THE_RUN, A_PERSON], says: "Light for a slip that hurt nobody, serious when private records were opened without reason" },
            "owner": { from: ["permission.activated_by", A_PERSON], says: "Whoever gave that role its reach, who narrows it or explains the use" },
            "due": { from: [THE_CLOCK], says: "The day the explanation is owed" },
          },
        },
      ],
      inputs: [
        {
          record: Permission, enough: { fields: ["role", "tooling.connections[]"], says: "It is written which systems each role may use" },
          missing: { does: "go on", says: "Each use is held against what the person or agent was working on that day" },
          weak: { does: "go on", says: "A role that names no system is asked about every system its log shows" },
          changed: { does: "keep", says: "Use is judged by the rights that held on the day of the use" },
          takenBack: { does: "keep", says: "Use from the time those rights were in force was allowed then and stays so" },
        },
        {
          record: TraceSpan, enough: { fields: ["name", "start", "status"], says: "Each step an agent took says what it did, to what, when and whether it was let through" },
          missing: { does: "go on", says: "No agent has worked yet, so only the logs of the outside systems are read" },
          weak: { does: "go on", says: "A step that does not say what it touched is counted, and the scope says how many there were" },
          changed: { does: "open again", says: "A log line that was altered is itself something to explain, so that stretch is read again" },
          takenBack: { does: "keep", says: "What was read in the log before it was cleared stays in the report" },
        },
        {
          record: Connection, enough: { fields: ["title", "access.reads[].what"], says: "Each outside system says what may be read from it" },
          missing: { does: "go on", says: "The report covers only what agents did in the business's own records" },
          weak: { does: "go on", says: "Everything read from a system that does not say what may be read is looked at" },
          changed: { does: "keep", says: "The next round reads the logs with what the system says by then" },
          takenBack: { does: "keep", says: "The report still tells how that system was used while the business had it" },
        },
      ],
      done: "The report names the logs that were read and the days they cover, each use that went too far has somebody to explain it, and one sentence says whether information is used as it should be",
      waits: [{ type: "access-event", says: "Each single opening by a person in an outside system, and each try that was refused: until it exists these are read in that system's own log" }],
    },
  ],
  left: [],
};
