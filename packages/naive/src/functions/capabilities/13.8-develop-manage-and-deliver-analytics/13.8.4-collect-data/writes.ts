// What the silent activities of 13.8.4 "Collect data" are to write.
// A specification for a person to agree (../../specified.ts). No element or program reads it yet.

import { Connection } from "../../../../records/types/connection.record.ts";
import { PreRegistration } from "../../../../records/types/pre-registration.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { VentureDataModel } from "../../../../records/types/venture-data-model.record.ts";
import { asks, type Specifications, type Unspecified } from "../../specified.ts";

export const writes: Specifications = {
  "13.8.4": {
    leaves: "Each figure the study needs has a named source, only what is needed may be read from it, and there is one rule for where the copy is kept and when it is deleted. The collected set itself has no record yet.",
    writes: [
      asks({
        from: "13.8.4", wants: PreRegistration, closes: [1], drawn: ["project.purpose", "pre-registration.measures", "connection.system"], basis: ["project/why-do-clients-leave", "connection/test-bookings"],
        saying: "which claim and which measure each set of data is for, and where each value will be read from. When the plan is already fixed, this is asked as a new version of it",
        about: "Test value: the count of clients who named the price is read from the leaving form. The date they left is read from the booking system.",
      }),
      asks({
        from: "13.8.4", wants: Connection, only_when: "a figure must come from an outside source that is not connected, or that may be read more widely than needed", closes: [2], drawn: ["connection.system", "connection.access", "project.deliverables"], basis: ["project/why-do-clients-leave", "connection/test-bookings"],
        saying: "each outside source to read, and the least that must be read from it",
        about: "Test value: read booking dates and prices from the booking system for last year. Card details and messages are not needed and must not be read.",
      }),
      asks({
        from: "13.8.4", wants: VentureDataModel, only_when: "no rule on record says how long this data is kept and when it is deleted", closes: [7], drawn: ["venture-data-model.systems", "venture-data-model.constraints", "venture-data-model.entities", "project.ends"], basis: ["project/why-do-clients-leave", "venture-data-model/test-bookings-model"],
        saying: "the store the collected data sits in, and the day or event after which it is deleted",
        about: "Test value: keep the leaving answers in the client store. Delete the copy made for this study 90 days after the answer is accepted.",
      }),
    ],
    reads: [
      {
        record: Project, for: "the question, what must be handed over and the day it ends", needed: true,
        missing: { wait: "Data is not gathered for no reason, least of all about people. It opens once a project says what it is for." },
        good: { id: "why-do-clients-leave", status: "active", name: "Test value: why clients leave", purpose: "Test value: to know why clients leave after the first month", sponsor: "test-founder", deliverables: ["Test value: a table of reasons"], ends: "2026-01-30" },
        poor: { when: "the project was cancelled", like: { status: "cancelled" }, then: { wait: "Nothing more is gathered. It opens again only if a person takes the work up." } },
        changed: { propose_again: "The sources are asked for again when the question now needs other data. Data no longer needed is asked to be deleted." },
        taken_back: { mark: "The access and the copy are marked, so a person can close the one and delete the other." },
      },
      {
        record: PreRegistration, for: "the claims under test and the figures each one needs", needed: false,
        missing: { go_on: "The sources are chosen from the question alone, and the result says no plan was fixed before the data was gathered.", leaves: [] },
        good: { id: "test-price-plan", status: "draft", thesis: { statement: "Test value: most clients who leave do so because of the price" }, measures: [{ id: "named-price-first", statement: "Test value: clients who left and named the price first" }] },
        poor: { when: "it measures nothing yet", like: { measures: [] }, then: { go_on: "The same as when there is none: the sources are chosen from the question.", leaves: [] } },
        changed: { propose_again: "A new measure may need a new source, so the sources are asked for again. Data already gathered is kept if a measure still uses it." },
        taken_back: { mark: "The data gathered only for this plan is marked for a person to keep or delete." },
      },
      {
        record: Connection, for: "the outside sources there are and what may be read from each", needed: false,
        missing: { go_on: "The request asks for the source to be connected, and says none is there today.", leaves: [] },
        good: {
          id: "test-bookings", cluster: "test-cluster", status: "connected", authoritative_for: [], sync: { direction: "tool-to-repo", references_only: false },
          access: { reads: [{ what: "Test value: booking dates and prices", scope: "bookings.read" }], writes: [] }, events: [],
          external_id: { field: "booking_id", provenance: true, last_synced: null }, actions: [],
          idempotency: { key: "Test value: the booking id", retries: { max: 3 }, reconciliation: { cadence: "daily", compares: "Test value: the number of bookings" } },
          exit: { deletion: "Test value: delete the copy", export: "Test value: download a file", disconnect: "Test value: remove the key" },
          failure: { stale: ["Test value: bookings"], blocks: [], degrades: ["Test value: the weekly count"] },
        },
        poor: { when: "access was taken away", like: { status: "revoked" }, then: { go_on: "Nothing is read from it. The request says which figures are lost without it.", leaves: [] } },
        changed: { mark: "Data gathered under the old access is marked when the new access would not have allowed it." },
        taken_back: { mark: "What was gathered through it is marked, for a person to say whether it may be kept." },
      },
      {
        record: VentureDataModel, for: "what the business holds itself, whether it is about people, and how long it may be kept", needed: false,
        missing: { go_on: "The request asks for the first rule on keeping and deleting this data, and says none was found.", leaves: [] },
        good: { id: "test-bookings-model", name: "Test bookings model", status: "approved", entities: [{ id: "client", name: "Client", definition: "Test value: a person who has paid once", personal_data: true }], constraints: [{ id: "client-kept", entity: "client", kind: "retention", rule: "Test value: deleted two years after the last booking" }] },
        poor: { when: "it holds data about people and no rule for deleting it", like: { constraints: [] }, then: { ask: "This is data about people. How long do you need it, and when is it deleted?" } },
        changed: { propose_again: "The day for deleting the copy is asked for again under the new rule. A shorter rule holds for data already gathered too." },
        taken_back: { mark: "The copy is marked, since nothing says any longer how long it may be kept." },
      },
    ],
    tries: [],
    left: [
      { contents: [3, 4, 5], why: "They wait for analysis-data-set, which would hold what one collected set covers, how and when it was gathered, and how the sources were joined." },
      { contents: [6], why: "It waits for data-source-check, which would hold whether a source is about people and what may be done with it. What people agreed to when the business asked them itself would still have no place there." },
    ],
  },
};

export const unspecified: readonly Unspecified[] = [];
