// What the activity of 8.5.4 that writes no record today is to write (../../writing.ts).
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { InstructionFile } from "../../../../records/types/instruction-file.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { VersionScope } from "../../../../records/types/version-scope.record.ts";
import { E8_5_4_1 } from "../../handles.ts";
import { A_PERSON, type ProcessWriting, THE_RUN } from "../../writing.ts";

export const writing: ProcessWriting = {
  writes: [
    {
      activity: E8_5_4_1,
      writes: [
        {
          act: "create", record: Handoff, one: "one for each piece of work the version is cut into, small enough for one holder to finish",
          fields: {
            "title": { from: ["version-scope.includes[].id", "requirement.statement"], says: "The piece of work, named by what works once it is done" },
            "role": { from: [THE_RUN], says: "The one role that holds this piece" },
            "brief": { from: [THE_RUN], says: "Where the page is that tells the holder what to make and why" },
            "inputs": { from: ["instruction-file.path"], says: "The files the holder reads before the first line is written, the building standards among them" },
            "decision_classes": { from: [A_PERSON], says: "What the holder may settle alone while building" },
            "done_criteria[].id": { from: [THE_RUN], says: "A short name for each check" },
            "done_criteria[].kind": { from: [THE_RUN], says: "Whether a machine checks it, the holder shows it working, or another role judges it" },
            "done_criteria[].check": { from: ["requirement.statement", "requirement.verified_by.ref"], says: "The command to run or the question to answer that shows the need is met" },
            "status": { from: [THE_RUN], says: "A draft at first, and done only when each check has passed" },
            "attempts": { from: [THE_RUN], says: "How many times the piece has been tried" },
            "max_attempts": { from: [A_PERSON], says: "How many tries it gets before a person looks at it" },
            "run_cap": { from: [A_PERSON], says: "The most time or money one try may use" },
            "evidence": { from: [THE_RUN], says: "Where the results of the checks are kept" },
          },
        },
        {
          act: "create", record: ChangeRequest, one: "one for each finished version, asking for it to be put into use",
          fields: {
            "title": { from: ["version-scope.version", "version-scope.summary"], says: "The version and what it is for, in a line" },
            "description": { from: ["version-scope.includes[].id", "version-scope.excludes[].why"], says: "What the version adds, and what people might expect in it that is not there" },
            "reason": { from: ["requirement.statement"], says: "Which needs go unmet for as long as it is not in use" },
            "type": { from: [THE_RUN], says: "Judged one at a time, as new software is never a routine change" },
            "status": { from: [THE_RUN], says: "A draft until every piece of the version is done, then put forward" },
          },
        },
      ],
      inputs: [
        {
          record: VersionScope, enough: { fields: ["version", "includes[].id", "status"], says: "The version has a number, a list of what goes in, and a word on whether somebody stands behind it" },
          calls: { "status": "committed" },
          shows: { "venture": "test-business" },
          missing: { does: "ask", says: "The products side is asked what this version is to carry, because the builders do not settle that" },
          weak: { does: "ask", says: "A list nobody stands behind is sent back to the products side before work is handed out" },
          changed: { does: "open again", says: "Pieces that are no longer in the version are stopped, and new ones are handed out" },
          takenBack: { does: "open again", says: "The unfinished pieces are stopped and the request to put the version into use is withdrawn" },
        },
        {
          record: Requirement, enough: { fields: ["statement"], says: "Each need is a sentence that a finished piece of work can be tried against" },
          missing: { does: "ask", says: "A builder cannot show that work is finished against a need nobody wrote, so it is asked for" },
          weak: { does: "ask", says: "The owner of an unclear need is asked what would count as meeting it" },
          changed: { does: "open again", says: "The checks of the pieces that serve the need are written again, also when those pieces were done" },
          takenBack: { does: "open again", says: "A piece that served only this need is stopped, or taken out if it was finished" },
        },
        {
          record: InstructionFile, enough: { fields: ["path"], says: "The builders can be sent to the file that holds the building standards" },
          missing: { does: "go on", says: "Each brief then tells the holder that there are no standards yet and asks for the plainest solution" },
          weak: { does: "go on", says: "The brief quotes the standards that matter for the piece instead of pointing at a file" },
          changed: { does: "keep", says: "Finished pieces stay as they are, and the next ones are built to the new standards" },
          takenBack: { does: "keep", says: "Work already done was right by the standards of its day" },
        },
      ],
      done: "Every piece of the version has passed its own checks with the results kept, and there is a request to put the version into use",
      waits: [{ type: "change-request", says: "The finished version made ready to put in: what is inside, the steps that install it, and what is known to be wrong with it" }],
    },
  ],
  left: [],
};
