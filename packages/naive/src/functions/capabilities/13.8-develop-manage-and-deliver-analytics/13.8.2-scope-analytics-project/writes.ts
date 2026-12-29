// What the silent activities of 13.8.2 "Scope analytics project" are to write.
// What each activity of this process writes, as a specification (../../specified.ts). ./program.ts does what it says.

import { Connection } from "../../../../records/types/connection.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { VentureDataModel } from "../../../../records/types/venture-data-model.record.ts";
import { asks, type Specifications, type Unspecified } from "../../specified.ts";

export const writes: Specifications = {
  "13.8.2": {
    leaves: "The accepted project says what it will hand over, by when, with how much money and time, and what counts as a good enough answer. It says what is covered and left out, and who works on it. What could really stop it is asked of the function that keeps the risks.",
    writes: [
      {
        record: Project, act: "modify", one: "the accepted project, given its limits",
        fields: {
          purpose: { written: ["project.purpose", "venture-data-model.scope"], saying: "the same reason, narrowed to the part the data can answer" },
          scope: { asked: "What does it cover, and what does it leave out?" },
          roles: { asked: "Who else works on it, and who checks the result?" },
          manager: { asked: "Who does the work?" },
          deliverables: { written: ["project.deliverables", "venture-data-model.entities"], saying: "each thing asked for, said exactly enough to know when it is finished" },
          starts: { asked: "When can the work start?" },
          ends: { asked: "By which day must the answer be there to be of use?" },
          milestones: { asked: "By which day should the data be in, and by which day the figures?" },
          budget: { asked: "How much money may be spent on it? None is an answer." },
          hours_allowed: { asked: "How many working hours is the answer worth?" },
          acceptance: { asked: "What would make you say the answer is good enough, and who says so?" },
        },
        example: {
          purpose: "Test value: to keep more clients past the first month, as far as the bookings we hold can show why they leave",
          scope: { in: ["Test value: clients who left last year"], out: ["Test value: clients who moved away"] },
          roles: [{ role: "Test value: the one who checks the figures", answers_for: "Test value: that somebody else gets the same table" }],
          manager: "test-operations",
          deliverables: ["Test value: one page with a table of reasons, and how many clients gave each"],
          starts: "2026-01-05",
          ends: "2026-01-30",
          milestones: [{ id: "data-in", name: "The data is in", due: "2026-01-14" }, { id: "figures-done", name: "The figures are done", due: "2026-01-23" }],
          budget: { value: 0, currency: "USD" },
          hours_allowed: 12,
          acceptance: [{ test: "Test value: it covers at least 30 clients who left", accepted_by: "test-founder" }],
        },
        closes: [1, 2, 3, 5, 6, 8],
      },
      asks({
        from: "13.8.2", wants: Risk, subject: "sources-of-study", of: { field: "project.id", id: "why-do-clients-leave" }, only_when: "an outside source on record is not connected, or nothing has been read from it yet", due: { in_order: true, by: "rule" }, closes: [7],
        drawn: ["project.name", "connection.status", "connection.external_id", "connection.failure", "venture-data-model.entities"], basis: ["project/why-do-clients-leave", "connection/test-bookings", "venture-data-model/test-bookings-model"],
        saying: "what could stop this project, what would make it happen, and what will be done about it",
        about: "Test value: nothing has been read from the source of the bookings yet, so we may find that it does not show which clients left. We ask for a file in the first week, and use the copy we hold if it does not come.",
      }),
    ],
    reads: [
      {
        record: Project, for: "the question, whoever backs it and the decision waiting on it", needed: true,
        missing: { wait: "With no project there is nothing to set limits on. It opens once 13.8.1 has proposed one and a person has accepted it." },
        good: { id: "why-do-clients-leave", status: "active", name: "Test value: why clients leave", purpose: "Test value: to keep more clients past the first month", problem: "Test value: why do some clients not book again after the first month?", sponsor: "test-founder", deliverables: ["Test value: one page with a table"], informs: ["offer-a-second-month-price"] },
        poor: { when: "nobody has accepted the project yet", like: { status: "proposed" }, then: { wait: "No time is spent on limits for work that may be turned down. It opens once a person accepts the project." } },
        changed: { propose_again: "A new purpose or a new sponsor means new limits, so they are put to the sponsor again. A day that was met is left as it is." },
        taken_back: { mark: "The risk asked for is marked, since the work it could stop will not be done." },
      },
      {
        record: Connection, for: "which outside sources can be read now, and what stops when one fails", needed: false,
        missing: { go_on: "The project counts on what the business holds itself, and the result says no outside source was found.", leaves: [{ write: 1, not_written: true }] },
        good: {
          id: "test-bookings", cluster: "test-cluster", status: "connected", authoritative_for: [], sync: { direction: "tool-to-repo", references_only: false },
          access: { reads: [{ what: "Test value: booking dates and prices", scope: "bookings.read" }], writes: [] }, events: [],
          external_id: { field: "booking_id", provenance: true, last_synced: null }, actions: [],
          idempotency: { key: "Test value: the booking id", retries: { max: 3 }, reconciliation: { cadence: "daily", compares: "Test value: the number of bookings" } },
          exit: { deletion: "Test value: delete the copy", export: "Test value: download a file", disconnect: "Test value: remove the key" },
          failure: { stale: ["Test value: bookings"], blocks: [], degrades: ["Test value: the weekly count"] },
        },
        poor: { when: "the source is failing", like: { status: "failing" }, then: { go_on: "The failing source is named as a thing that could stop the project.", leaves: [{ write: 1, is: { about: "Test value: the source of the bookings is failing, so we may not see which clients left. We ask for a file in the first week, and use the copy we hold if it does not come." } }] } },
        changed: { mark: "The dates are marked when a source the project counts on gives less than it did." },
        taken_back: { mark: "The project is marked, because the answer may no longer be possible with what is left." },
      },
      {
        record: VentureDataModel, for: "what the business already stores, and so what it can answer", needed: false,
        missing: { go_on: "The purpose stays as it was asked, and the result says nobody has written down what data the business holds.", leaves: [
          { write: 1, is: { about: "Test value: nothing has been read from the source of the bookings yet, so we may find that it does not show which clients left. We ask for a file in the first week.", basis: ["project/why-do-clients-leave", "connection/test-bookings"] } },
          { write: 0, is: { purpose: "Test value: to keep more clients past the first month", deliverables: ["Test value: one page with a table of the reasons clients give"] } }] },
        good: { id: "test-bookings-model", name: "Test bookings model", scope: "Test value: bookings and clients", status: "approved", entities: [{ id: "client", name: "Client", definition: "Test value: a person who has paid once" }] },
        poor: { when: "a newer model has taken its place", like: { status: "superseded" }, then: { go_on: "The old model is not used, and the purpose is not narrowed by it.", leaves: [
          { write: 1, is: { about: "Test value: nothing has been read from the source of the bookings yet, so we may find that it does not show which clients left. We ask for a file in the first week.", basis: ["project/why-do-clients-leave", "connection/test-bookings"] } },
          { write: 0, is: { purpose: "Test value: to keep more clients past the first month", deliverables: ["Test value: one page with a table of the reasons clients give"] } }] } },
        changed: { go_on: "The limits were agreed with a person. What the new model holds is read when the data is collected." },
        taken_back: { mark: "The project is marked when what it hands over was described from this model." },
      },
    ],
    tries: [
      {
        when: "it is another project, and its source is not connected yet", reads: { project: { id: "test-why-clients-stop" }, connection: { id: "test-diary", status: "declared" } },
        leaves: [{ write: 1, is: { about: "Test value: the source of the bookings is not connected yet, so we may not see which clients left. We ask for a file in the first week, and use the copy we hold if it does not come.", id: "wants-risk-sources-of-study-test-why-clients-stop", basis: ["project/test-why-clients-stop", "connection/test-diary", "venture-data-model/test-bookings-model"] } }],
      },
      {
        when: "the source is connected and has been read", reads: { connection: { external_id: { field: "booking_id", provenance: true, last_synced: "2026-01-01T09:00:00Z" } } },
        leaves: [{ write: 1, not_written: true }],
      },
    ],
    left: [
      { contents: [4], why: "It waits for data-source-check, which would hold where the data comes from and whether it may be used. Data the business already holds would still have no place there." },
    ],
  },
};

export const unspecified: readonly Unspecified[] = [];
