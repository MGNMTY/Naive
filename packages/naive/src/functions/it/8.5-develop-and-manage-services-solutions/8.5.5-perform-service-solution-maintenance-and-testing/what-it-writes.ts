// What the activity of 8.5.5 that writes no record today is to write (../../writing.ts).
import { Bug } from "../../../../records/types/bug.record.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { E8_5_5_1 } from "../../handles.ts";
import { A_PERSON, type ProcessWriting, THE_RUN } from "../../writing.ts";

export const writing: ProcessWriting = {
  writes: [
    {
      activity: E8_5_5_1,
      writes: [
        {
          act: "create", record: Handoff, one: "one for each fault in software that is taken up for repair, the most harmful first, and one for each update of software that stays in use",
          fields: {
            "title": { from: ["bug.title", "configuration-item.name"], says: "The fault to be mended or the part to be brought up to date" },
            "role": { from: ["configuration-item.owner"], says: "The role that mends it, which is the one that looks after the software unless they pass it on" },
            "brief": { from: ["bug.repro", "support-case.summary"], says: "Where the page is that tells how to make the fault happen and whom it troubles" },
            "decision_classes": { from: [A_PERSON], says: "What the mender may settle without coming back, which leaves out any change to customers' data" },
            "done_criteria[].id": { from: [THE_RUN], says: "A short name for each proof of the repair" },
            "done_criteria[].kind": { from: [THE_RUN], says: "A machine check that the fault stays away, or the repair shown working for real" },
            "done_criteria[].check": { from: ["bug.repro"], says: "The steps that used to bring the fault out, run again after the repair" },
            "status": { from: [THE_RUN], says: "In progress while it is being mended, done when the fault no longer comes back" },
            "attempts": { from: [THE_RUN], says: "How many repairs of this fault have been tried" },
            "max_attempts": { from: [A_PERSON], says: "After how many failed repairs somebody else must look" },
            "run_cap": { from: ["bug.severity", A_PERSON], says: "The time or money one repair may take, with more allowed for a fault that stops people working" },
          },
        },
        {
          act: "create", record: ChangeRequest, one: "one for each finished repair or update of software, or for several that go into use together; replacing what the software runs on is planned elsewhere",
          fields: {
            "title": { from: ["bug.title", "configuration-item.name"], says: "What is mended or updated, in words its users would know" },
            "description": { from: ["configuration-item.version", THE_RUN], says: "What is altered in the software, and the version it starts from" },
            "reason": { from: ["bug.severity", "support-case.summary", "configuration-item.support_ends"], says: "Whether it mends a fault, heads one off, follows a change from outside or makes the software work better" },
            "type": { from: ["bug.severity"], says: "Routine for a small update done many times before, urgent when people cannot work, and otherwise judged by itself" },
            "configuration_items": { from: ["configuration-item.id"], says: "Each piece of software the repair touches" },
            "status": { from: [THE_RUN], says: "Put forward as soon as the proof of the repair is there" },
          },
        },
      ],
      inputs: [
        {
          record: ConfigurationItem, enough: { fields: ["name", "version", "owner"], says: "The software is on the list with the version in use and who looks after it" },
          shows: { "venture": "test-business" },
          missing: { does: "wait", says: "There is no software in use yet, so there is none to keep in repair" },
          weak: { does: "wait", says: "A repair made to the wrong version does harm, so the version in use is looked up first" },
          changed: { does: "open again", says: "The repair is tried again on the version that is now in use" },
          takenBack: { does: "open again", says: "Repairs to software that is gone are stopped" },
        },
        {
          record: Bug, enough: { fields: ["title", "severity", "repro"], says: "The fault says how bad it is and how to make it happen" },
          calls: { "status": "open" },
          missing: { does: "go on", says: "With no known fault the work is only updates, and each request says that nothing was broken" },
          weak: { does: "go on", says: "The first task on a fault nobody can repeat is to find out how it happens, and the work given out says that" },
          changed: { does: "open again", says: "A fault that turns out worse moves to the front, and its request is marked urgent" },
          takenBack: { does: "open again", says: "The repair is stopped if the fault was no fault or was reported before" },
        },
        {
          record: SupportCase, enough: { fields: ["summary"], says: "The customer's trouble is told in a sentence" },
          shows: { "bug": "test-bug" },
          missing: { does: "go on", says: "The reason rests on what the team found itself, and says no customer has complained" },
          weak: { does: "go on", says: "A complaint with no words is counted as one more person troubled and is not used to describe the fault" },
          changed: { does: "open again", says: "What the customer adds is held against the repair while it is still in hand" },
          takenBack: { does: "keep", says: "The repair goes on, since the fault is there whether or not this customer still minds" },
        },
      ],
      done: "Each fault that harms people has a repair in hand or a finished one put forward for use, and so has each piece of software whose maker is about to stop mending the version in use",
    },
  ],
  left: [],
};
