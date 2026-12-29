// What the activities of 8.4.2 that write no record today are to write (../../writing.ts).
import { ArchitecturePrinciple } from "../../../../records/types/architecture-principle.record.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { KnowledgeSources } from "../../../../records/types/knowledge-sources.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { VentureDataModel } from "../../../../records/types/venture-data-model.record.ts";
import { E8_4_2_3, E8_4_2_4, E8_4_2_5 } from "../../handles.ts";
import { A_PERSON, type ProcessWriting, THE_CLOCK, THE_RUN } from "../../writing.ts";

export const writing: ProcessWriting = {
  writes: [
    {
      activity: E8_4_2_4,
      writes: [{
        act: "modify", record: KnowledgeSources, one: "the business's map of where its records live, with a line for each kind of record",
        fields: {
          "rules[].record": { from: ["venture-data-model.entities[].name"], says: "The kind of record the line is about" },
          "rules[].attribute": { from: [THE_RUN], says: "The whole record, or one field when that field alone has another home" },
          "rules[].phase": { from: [THE_RUN], says: "Every phase of the business, unless the owner changes as it grows" },
          "rules[].product": { from: [THE_RUN], says: "Every product, unless one has records of its own" },
          "rules[].account": { from: [THE_RUN], says: "Every client account, unless one keeps its records apart" },
          "rules[].actor": { from: [THE_RUN], says: "People and agents alike" },
          "rules[].system_of_record": { from: ["knowledge-sources.sources[].id", THE_RUN], says: "The home the map gives it already, or the business's own folder when no line exists yet" },
          "rules[].owner": { from: ["people.people[].role", A_PERSON], says: "The one role that answers for it being true, complete and on time" },
        },
      }],
      inputs: [
        {
          record: KnowledgeSources, enough: { fields: ["sources[].id"], says: "The map names the places records are kept in" },
          missing: { does: "go on", says: "Every record then lives in the business's own folder, and the map is started with who answers for each kind" },
          weak: { does: "go on", says: "A line that names no other place is about records in the business's own folder" },
          changed: { does: "open again", says: "A record that has moved to another system may need another role to answer for it" },
          takenBack: { does: "open again", says: "The owners are entered again on whichever map takes its place" },
        },
        {
          record: VentureDataModel, enough: { fields: ["entities[].name", "entities[].definition"], says: "Each kind of record has a name and a meaning" },
          missing: { does: "wait", says: "Owners are given to kinds of records, and none has been named" },
          weak: { does: "wait", says: "Nobody can vouch for a record whose meaning is open, so its meaning is settled first" },
          changed: { does: "open again", says: "A new or split kind of record gets an owner of its own" },
          takenBack: { does: "open again", says: "The line of a kind of record the business no longer keeps is taken off the map" },
        },
        {
          record: People, enough: { fields: ["people[].role"], says: "It is known which roles somebody actually fills" },
          missing: { does: "go on", says: "The founder answers for every kind of record until there are others" },
          weak: { does: "go on", says: "Only roles that somebody fills are given records, and the founder answers for the remaining ones" },
          changed: { does: "open again", says: "Records are handed over when the person in the role changes jobs" },
          takenBack: { does: "open again", says: "Every record that has lost its owner is offered to a person who remains" },
        },
      ],
      done: "Every kind of record in the data model has a line on the map with one role that answers for it",
      waits: [{ type: "knowledge-sources", says: "Who looks after each kind of record from day to day, as against who answers for it" }],
    },
    {
      activity: E8_4_2_5,
      writes: [{
        act: "create", record: ChangeRequest, one: "one for each kind of record that should move to another home or stop being kept twice",
        fields: {
          "title": { from: ["knowledge-sources.rules[].record", "connection.authoritative_for[].record"], says: "The record and its new home, such as customers move from the spreadsheet to the sales tool" },
          "description": { from: ["knowledge-sources.rules[].system_of_record", "connection.authoritative_for[].record", THE_RUN], says: "Where it is kept now, where else it is stored, the home proposed for it, and the stores and tools the move touches" },
          "type": { from: [THE_RUN], says: "An ordinary change, weighed one at a time" },
          "status": { from: [THE_RUN], says: "A draft that a person still has to approve" },
          "reason": { from: ["architecture-principle.statement", "configuration-item.support_ends", "connection.failure.stale[]"], says: "The rule it breaks today, a store that is running out of support, or data that keeps going stale" },
          "risk_level": { from: ["connection.exit.export", THE_RUN], says: "Higher when the old home gives no clean copy of what it holds" },
          "window.starts": { from: [A_PERSON, THE_CLOCK], says: "The day it can begin, so that the moves stand in order" },
          "rollback": { from: ["connection.exit.export", THE_RUN], says: "How the old home is taken back into use if records go missing, and until when that is possible" },
        },
      }],
      inputs: [
        {
          record: Connection, enough: { fields: ["system", "exit.export"], says: "Each outside tool says how data gets out of it" },
          missing: { does: "wait", says: "While everything is kept in the business's own folder, no record has anywhere to move" },
          weak: { does: "wait", says: "Nobody moves records out of a tool before it is known how they come out" },
          changed: { does: "open again", says: "A new way to get the data out can make a move safer or no longer needed" },
          takenBack: { does: "open again", says: "Records that lived in the disconnected tool need a home at once" },
        },
        {
          record: KnowledgeSources, enough: { fields: ["rules[].record", "rules[].system_of_record"], says: "The map says where each kind of record is kept" },
          missing: { does: "go on", says: "The home of each record is read from what the connections claim, and the change says that no map confirmed it" },
          weak: { does: "go on", says: "The change begins by settling where the record really is today" },
          changed: { does: "open again", says: "Moves that have already happened are taken off the list" },
          takenBack: { does: "open again", says: "Drafts that named the old map as their starting point are checked against the tools themselves" },
        },
        {
          record: ConfigurationItem, enough: { fields: ["name", "kind"], says: "The stores the data sits in are known" },
          missing: { does: "go on", says: "The change names the outside tools and says that the stores beneath them were never listed" },
          weak: { does: "go on", says: "Without an end of support on file, the age of a store is not used as a reason" },
          changed: { does: "open again", says: "A store that now loses support sooner moves up in the order" },
          takenBack: { does: "open again", says: "A move into a store that has been given up is pointed somewhere else" },
        },
        {
          record: ArchitecturePrinciple, enough: { fields: ["statement", "domain"], says: "The rules for data, such as each fact kept once, are written down" },
          missing: { does: "go on", says: "The reason then speaks only of cost, age or stale data" },
          weak: { does: "go on", says: "A rule that does not say it is about data is quoted only when it plainly fits" },
          changed: { does: "open again", says: "Homes that kept to the old rule are held against the new one" },
          takenBack: { does: "open again", says: "Moves whose only reason was that rule are put up for cancelling" },
        },
      ],
      done: "Each kind of record that is kept twice, in the wrong place or in a store near its end has a drafted move with a day and a way back, or a stated reason to stay",
    },
  ],
  left: [
    { activity: E8_4_2_3, because: "no record type yet", type: "data-source-check", says: "How an outside source gathers its facts, how many were compared and found wrong, and what proves it is genuine have no record. A connection describes only a source the business has already joined" },
  ],
};
