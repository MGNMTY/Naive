// What the silent activities of 13.8.9 "Refine data models" are to write.
// What each activity of this process writes, as a specification (../../specified.ts). ./program.ts does what it says.

import { Artifact } from "../../../../records/types/artifact.record.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { VentureDataModel } from "../../../../records/types/venture-data-model.record.ts";
import { asks, type Specifications, type Unspecified } from "../../specified.ts";

// What the request says when no finished report rests on the model.
const noReport = {
  about: "Test value: let a leaving answer hold two reasons in order, because some clients gave two. No finished report was found that rests on the model. Keep the old model beside the new one until the figures match, and go back to it if they do not. A person approves the change and says how it went.",
  basis: ["decision-record/model-accepted-test-bookings-model", "venture-data-model/test-bookings-model"],
};

export const writes: Specifications = {
  "13.8.9": {
    leaves: "Each change the review asked for is requested from the function that makes changes, with why, how to go back and which reports it touches. The old model stands until the change is approved.",
    writes: [
      asks({
        from: "13.8.9", wants: ChangeRequest, subject: "model-sent-back", of: { field: "venture-data-model.id", id: "test-bookings-model" }, closes: [4, 7, 8], drawn: ["decision-record.answer", "decision-record.reasons", "venture-data-model.id", "venture-data-model.entities", "artifact.title", "artifact.built_from"],
        basis: ["decision-record/model-accepted-test-bookings-model", "venture-data-model/test-bookings-model", "artifact/test-december-report"],
        saying: "what changes in the model and why the review wanted it, which finished reports rest on the old one, or that none was found, how to go back and until when, and that a person approves it and says how it went",
        about: "Test value: let a leaving answer hold two reasons in order, because some clients gave two. The report for December rests on the old model. Keep the old model beside the new one until the figures match, and go back to it if they do not. A person approves the change and says how it went.",
      }),
    ],
    reads: [
      {
        record: DecisionRecord, for: "the review that sent the model back, and what it said must change", needed: true,
        missing: { wait: "A model is not changed because somebody feels like it. It opens once 13.8.8 has settled a review." },
        good: { id: "model-accepted-test-bookings-model", question: "Test value: can the bookings model tell us why clients leave?", decides: { record: "venture-data-model", path: "it/data-models/test-bookings-model.json" }, options: ["Accept the model", "Send it back"], answer: "Send it back", reasons: [{ claim: "Test value: it holds one reason for each client, and some gave two", kind: "against" }], decided_by: "test-founder", decided_at: "2025-12-30T10:00:00Z", status: "decided" },
        poor: { when: "the model was accepted", like: { answer: "Accept the model" }, then: { wait: "There is nothing to change. It opens when a review sends the model back." } },
        changed: { propose_again: "The changes are asked for again as the review now puts them. One already made is named, so it is not made twice." },
        taken_back: { mark: "The change request is marked, so that nobody makes a change the review no longer asks for." },
      },
      {
        record: VentureDataModel, for: "the model as it stands, which is also what to go back to", needed: true,
        missing: { wait: "There is no model to change. It opens once the one that was reviewed is on file." },
        good: { id: "test-bookings-model", name: "Test bookings model", status: "in-review", entities: [{ id: "leaving-answer", name: "Leaving answer", definition: "Test value: what one client said on leaving" }] },
        poor: { when: "a newer model has already taken its place", like: { status: "superseded" }, then: { ask: "The model that was reviewed has been replaced. Does the new one still need these changes?" } },
        changed: { propose_again: "The changes are worded again against the model as it now stands, and those already in it are left out." },
        taken_back: { mark: "The change request is marked, since what it would change is gone." },
      },
      {
        record: Artifact, for: "the finished reports built from this model, whose readers must be told", needed: false,
        missing: { go_on: "The request says no finished report was found that rests on the model.", leaves: [{ write: 0, is: noReport }] },
        good: { id: "test-december-report", kind: "document", title: "Test value: why clients leave, December", built_at: "2026-01-01T09:00:00Z", built_from: [{ record: "it/data-models/test-bookings-model.json" }] },
        poor: { when: "it was built from something else", like: { built_from: [{ record: "capabilities/projects/test-other-project.json" }] }, then: { go_on: "It does not rest on this model, so the request does not name it and says that no report was found.", leaves: [{ write: 0, is: noReport }] } },
        changed: { go_on: "The list of reports is worked out again each time it is shown. The change to the model is the same." },
        taken_back: { go_on: "One report fewer rests on the model. The change is still needed." },
      },
    ],
    tries: [
      {
        when: "another review sent another model back",
        reads: {
          "decision-record": { id: "model-accepted-test-visits-model", question: "Test value: can the visits model tell us why clients leave?", decides: { record: "venture-data-model", path: "it/data-models/test-visits-model.json" } },
          "venture-data-model": { id: "test-visits-model", name: "Test visits model" },
          artifact: { id: "test-november-report", title: "Test value: why clients leave, November", built_from: [{ record: "it/data-models/test-visits-model.json" }] },
        },
        leaves: [{
          write: 0, is: {
            id: "wants-change-request--change-request--model-sent-back-test-visits-model",
            about: "Test value: let a leaving answer hold two reasons in order, because some clients gave two. The report for November rests on the old model. Keep the old model beside the new one until the figures match, and go back to it if they do not. A person approves the change and says how it went.",
            basis: ["decision-record/model-accepted-test-visits-model", "venture-data-model/test-visits-model", "artifact/test-november-report"],
          },
        }],
      },
    ],
    left: [
      { contents: [1, 2, 3], why: "A change request has no field for the part of the model it is about, for who raised it and when, or for how soon it must be done." },
      { contents: [5], why: "The list is worked out from what each report was built from whenever it is shown. Nothing stores it." },
      { contents: [6], why: "Evidence holds each check and its result, and has no field to say the check was of a model." },
    ],
  },
};

export const unspecified: readonly Unspecified[] = [];
