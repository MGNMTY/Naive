// What the silent activities of 13.8.8 "Review data models with stakeholders" are to write.
// A specification for a person to agree (../../specified.ts). No element or program reads it yet.

import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Meeting } from "../../../../records/types/meeting.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { VentureDataModel } from "../../../../records/types/venture-data-model.record.ts";
import { asks, type Specifications, type Unspecified } from "../../specified.ts";

export const writes: Specifications = {
  "13.8.8": {
    leaves: "One decision says whether the model can answer the question, naming the exact copy that was read, who decided, by what right and why. When more than one person has to look at it, a meeting is asked for.",
    writes: [
      {
        record: DecisionRecord, act: "create", one: "one decision for each model that is reviewed",
        fields: {
          id: { set: "the model and the word accepted" },
          question: { written: ["project.purpose", "venture-data-model.name"], saying: "whether this model can answer the question that was asked" },
          decides: { computed: ["venture-data-model.id"], by: "the record type and the file of the model that was read" },
          options: { set: "Accept the model, or send it back" },
          answer: { asked: "Do you accept this model, or send it back?" },
          reasons: { asked: "What can it answer, and what can it not? If you send it back, what must change?" },
          decided_by: { asked: "Who made this decision?" },
          decided_at: { set: "the day the person answered" },
          provenance: { computed: ["decision-rights.classes"], by: "who worded it, who approved it, when, and the right under which that person may decide" },
          status: { set: "decided" },
        },
        example: {
          id: "test-bookings-model-accepted", question: "Test value: can the bookings model tell us why clients leave after the first month?",
          decides: { record: "venture-data-model", path: "it/data-models/test-bookings-model.json" },
          options: ["Accept the model", "Send it back"], answer: "Send it back",
          reasons: [{ claim: "Test value: it holds one reason for each client, and some gave two", kind: "against", citations: [{ ref: "it/data-models/test-bookings-model.json", version: "0000000000000000000000000000000000000000000000000000000000000000" }] }],
          decided_by: "test-founder", decided_at: "2026-01-02T10:00:00Z",
          provenance: { drafted_by: { kind: "agent", id: "capabilities-agent" }, approved_by: "test-founder", approved_at: "2026-01-02T10:00:00Z", authority: "test-model-accepted" }, status: "decided",
        },
        closes: [1, 4, 6, 7],
      },
      asks({
        from: "13.8.8", wants: Meeting, only_when: "more than one person has to look at the model", closes: [2], drawn: ["project.sponsor", "project.manager", "venture-data-model.steward"], basis: ["project/why-do-clients-leave", "venture-data-model/test-bookings-model"],
        saying: "who should look at the model together, and what they must settle. Whoever asked the question is there, and ten minutes is enough for a small model",
        about: "Test value: the founder, who asked, and the operations lead, who built it, read the model through and settle whether it can answer the question.",
      }),
    ],
    reads: [
      {
        record: VentureDataModel, for: "the model under review, at the version that is read", needed: true,
        missing: { wait: "There is nothing to review. It opens once the model 13.8.7 asked for is written." },
        good: { id: "test-bookings-model", name: "Test bookings model", status: "in-review", steward: "test-operations", entities: [{ id: "leaving-answer", name: "Leaving answer", definition: "Test value: what one client said on leaving", attributes: [{ name: "reason", definition: "Test value: the reason given first" }] }] },
        poor: { when: "it names a thing and no fact about it", like: { entities: [{ id: "leaving-answer", name: "Leaving answer", definition: "Test value: what one client said on leaving" }] }, then: { wait: "Nobody can judge whether it answers the question. It opens once each thing has its facts." } },
        changed: { propose_again: "The decision was about one copy. The new version is put to the same person, with what changed since." },
        taken_back: { mark: "The decision is marked as being about a model that is gone. It is not turned round." },
      },
      {
        record: Project, for: "the question the model is judged against, and who asked it", needed: true,
        missing: { wait: "A model can only be judged against a question. It opens once the project is there." },
        good: { id: "why-do-clients-leave", status: "active", name: "Test value: why clients leave", purpose: "Test value: to know why clients leave after the first month", sponsor: "test-founder", manager: "test-operations" },
        poor: { when: "the project is on hold", like: { status: "on-hold" }, then: { wait: "Nobody's time is taken for work that has stopped. It opens when the project is taken up again." } },
        changed: { propose_again: "A model accepted for the old question may not answer the new one, so the decision is asked again when the purpose changes." },
        taken_back: { mark: "The decision is marked as answering a question nobody asks any longer." },
      },
      {
        record: DecisionRights, for: "who may accept a model, and by what right", needed: false,
        missing: { go_on: "The founder decides, and the result says no written right was found.", leaves: [] },
        good: { register: "decision-rights", classes: [{ id: "test-model-accepted", owner: "founder", level: "decide" }] },
        poor: { when: "no right on it covers a model", like: { classes: [{ id: "test-spending", owner: "founder", level: "decide" }] }, then: { go_on: "The founder decides, as when there is none.", leaves: [] } },
        changed: { go_on: "The person had the right on the day they decided. The new rights hold from the next review." },
        taken_back: { mark: "The decision is marked when the person who made it had no other right to." },
      },
    ],
    tries: [],
    left: [
      { contents: [3], why: "Evidence holds each point checked and whether it passed, and has no field to say the check was of a model." },
      { contents: [5], why: "A change request has no field for the person who asked for the change. 13.8.9 asks for the change itself." },
    ],
  },
};

export const unspecified: readonly Unspecified[] = [];
