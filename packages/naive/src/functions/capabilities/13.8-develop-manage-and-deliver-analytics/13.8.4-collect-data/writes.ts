// What the silent activities of 13.8.4 "Collect data" are to write.
// What each activity of this process writes, as a specification (../../specified.ts). ./program.ts does what it says.

import { Connection } from "../../../../records/types/connection.record.ts";
import { DataSet } from "../../../../records/types/data-set.record.ts";
import { PreRegistration } from "../../../../records/types/pre-registration.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { VentureDataModel } from "../../../../records/types/venture-data-model.record.ts";
import { asks, type Specifications, type Unspecified } from "../../specified.ts";

export const writes: Specifications = {
  "13.8.4": {
    leaves: "Each figure the study needs has a named source, only what is needed may be read from it, and there is one rule for where the copy is kept and when it is deleted. A set that was gathered is on record, with what it covers, how it was gathered and how its sources were joined.",
    writes: [
      asks({
        from: "13.8.4", wants: PreRegistration, subject: "sources-of-study", of: { field: "project.id", id: "why-do-clients-leave" }, closes: [1], drawn: ["project.purpose", "pre-registration.measures", "connection.system"], basis: ["project/why-do-clients-leave", "pre-registration/test-price-plan", "connection/test-bookings"],
        saying: "which claim and which measure each set of data is for, and where each value will be read from. When the plan is already fixed, this is asked as a new version of it",
        about: "Test value: to know why clients leave, the count of clients who named the price first is read from the leaving form. The dates and prices of their bookings are read from the test booking system.",
      }),
      asks({
        from: "13.8.4", wants: Connection, subject: "reading-for-study", of: { field: "project.id", id: "why-do-clients-leave" }, only_when: "no outside source on record is connected, or a connected one may also be changed, which a study never needs", due: { in_order: true, by: "rule" }, closes: [2], drawn: ["connection.system", "connection.access", "project.deliverables"], basis: ["project/why-do-clients-leave", "connection/test-bookings"],
        saying: "each outside source to read, the least that must be read from it, and any right it does not need",
        about: "Test value: booking dates and prices may be read from the test booking system, and that is enough for a table of reasons. Bookings may be changed there too, which the study does not need. Please take that right away.",
      }),
      asks({
        from: "13.8.4", wants: VentureDataModel, subject: "deletion-for-study", of: { field: "project.id", id: "why-do-clients-leave" }, only_when: "no rule of the kind retention is on record", due: { in_order: false, by: "rule" }, closes: [7], drawn: ["venture-data-model.systems", "venture-data-model.constraints", "venture-data-model.entities", "project.ends"], basis: ["project/why-do-clients-leave", "venture-data-model/test-bookings-model"],
        saying: "the store the collected data sits in, and the day or event after which it is deleted",
        about: "Test value: what is held on bookings has no rule for deleting it. Keep the copy made for this study beside it, and delete the copy 90 days after the study ends on January 30.",
      }),
      {
        record: DataSet, act: "create", one: "one entry for each set of data gathered for a study. It never holds the data itself",
        only_when: "a person says that a set was gathered that is not on record yet", due: { in_order: true, by: "person" },
        fields: {
          id: { set: "the study it was gathered for, and the day it is put on record" },
          status: { set: "proposed" },
          title: { computed: ["project.name"], by: "that it was gathered, and the name of the study" },
          covers: { asked: "Which people or cases does it cover?" },
          period: { asked: "From which day to which?" },
          about_people: { asked: "Could somebody work out who a row is about, and what did those people agree to, or what law allows it? When nobody can tell, it is handled as if they could." },
          wanted: { asked: "How many rows were wanted?" },
          rows: { asked: "How many came?" },
          gathered: { asked: "How was it gathered, by whom and on what day?" },
          steps: { asked: "How were the sources joined, which duplicates came out and what was put into one format?" },
        },
        example: {
          id: "gathered-for-why-do-clients-leave-2026-01-02", status: "proposed", title: "Data gathered for: Test value: why clients leave",
          covers: "Test value: clients who left after the first month", period: { from: "2025-01-01", to: "2025-12-31" }, about_people: { identified: true, allowed_by: "Test value: the form says the answers are used to improve the service" },
          wanted: 40, rows: 36, gathered: { from: ["connection/test-bookings"], how: "Test value: a file from the booking system, and the answers on the leaving form", by: "test-operations", on: "2026-01-02" },
          steps: [{ did: "Test value: joined the form to the bookings by client number", why: "Test value: the form has no dates", rows_dropped: 0 }, { did: "Test value: took out answers given twice", why: "Test value: one client counts once", rows_dropped: 4 }],
        },
        closes: [3, 4, 5, 6],
      },
    ],
    reads: [
      {
        record: Project, for: "the study, which is a project that names the decision its answer is for: the question, what must be handed over and the day it ends", needed: true,
        missing: { wait: "Data is not gathered for no reason, least of all about people. It opens once a project says what it is for." },
        good: { id: "why-do-clients-leave", status: "active", name: "Test value: why clients leave", purpose: "Test value: to know why clients leave after the first month", sponsor: "test-founder", informs: ["offer-a-second-month-price"], deliverables: ["Test value: a table of reasons"], ends: "2026-01-30" },
        poor: { when: "the project was cancelled", like: { status: "cancelled" }, then: { wait: "Nothing more is gathered. It opens again only if a person takes the work up." } },
        changed: { propose_again: "The sources are asked for again when the question now needs other data. Data no longer needed is asked to be deleted." },
        taken_back: { mark: "The access and the copy are marked, so a person can close the one and delete the other." },
      },
      {
        record: PreRegistration, for: "the claims under test and the figures each one needs", needed: false,
        missing: {
          go_on: "The sources are chosen from the question alone, and the result says no plan was fixed before the data was gathered.",
          leaves: [
            { write: 0, is: { about: "Test value: to know why clients leave, their reasons are read from the leaving form, and the dates and prices of their bookings from the test booking system. No plan says yet which figures are needed.", basis: ["project/why-do-clients-leave", "connection/test-bookings"] } },
          ],
        },
        good: { id: "test-price-plan", status: "draft", thesis: { statement: "Test value: most clients who leave do so because of the price" }, measures: [{ id: "named-price-first", statement: "Test value: clients who left and named the price first" }] },
        poor: { when: "it measures nothing yet", like: { measures: [] }, then: {
          go_on: "The same as when there is none: the sources are chosen from the question.",
          leaves: [
            { write: 0, is: { about: "Test value: to know why clients leave, their reasons are read from the leaving form, and the dates and prices of their bookings from the test booking system. No plan says yet which figures are needed.", basis: ["project/why-do-clients-leave", "connection/test-bookings"] } },
          ],
        } },
        changed: { propose_again: "A new measure may need a new source, so the sources are asked for again. Data already gathered is kept if a measure still uses it." },
        taken_back: { mark: "The data gathered only for this plan is marked for a person to keep or delete." },
      },
      {
        record: Connection, for: "the outside sources there are and what may be read from each", needed: false,
        missing: {
          go_on: "The request asks for the source to be connected, and says none is there today.",
          leaves: [
            { write: 0, is: { about: "Test value: to know why clients leave, the count of clients who named the price first is read from the leaving form. No outside source is connected, so nothing is read from one.", basis: ["project/why-do-clients-leave", "pre-registration/test-price-plan"] } },
            { write: 1, is: { about: "Test value: no outside source is connected today. Please connect the one that holds booking dates and prices, for reading only, as the table of reasons needs them.", basis: ["project/why-do-clients-leave"] } },
          ],
        },
        good: {
          id: "test-bookings", system: "Test booking system", cluster: "test-cluster", status: "connected", authoritative_for: [], sync: { direction: "tool-to-repo", references_only: false },
          access: { reads: [{ what: "Test value: booking dates and prices", scope: "bookings.read" }], writes: [{ what: "Test value: bookings", scope: "bookings.write" }] }, events: [],
          external_id: { field: "booking_id", provenance: true, last_synced: null }, actions: [],
          idempotency: { key: "Test value: the booking id", retries: { max: 3 }, reconciliation: { cadence: "daily", compares: "Test value: the number of bookings" } },
          exit: { deletion: "Test value: delete the copy", export: "Test value: download a file", disconnect: "Test value: remove the key" },
          failure: { stale: ["Test value: bookings"], blocks: [], degrades: ["Test value: the weekly count"] },
        },
        poor: { when: "access was taken away", like: { status: "revoked" }, then: {
          go_on: "Nothing is read from it. The request says which figures are lost without it.",
          leaves: [
            { write: 0, is: { about: "Test value: to know why clients leave, the count of clients who named the price first is read from the leaving form. The dates and prices of their bookings are lost, because access to where they are kept was taken away.", basis: ["project/why-do-clients-leave", "pre-registration/test-price-plan"] } },
            { write: 1, is: { about: "Test value: access to the test booking system was taken away, so the dates and prices of bookings are lost to the table of reasons. Please give back the right to read them, and nothing else." } },
          ],
        } },
        changed: { mark: "Data gathered under the old access is marked when the new access would not have allowed it." },
        taken_back: { mark: "What was gathered through it is marked, for a person to say whether it may be kept." },
      },
      {
        record: VentureDataModel, for: "what the business holds itself, whether it is about people, and how long it may be kept", needed: false,
        missing: {
          go_on: "The request asks for the first rule on keeping and deleting this data, and says none was found.",
          leaves: [
            { write: 2, is: { about: "Test value: no rule on keeping or deleting this data was found, so this is the first. Keep the copy made for this study in one place, and delete it 90 days after the study ends on January 30.", basis: ["project/why-do-clients-leave"] } },
          ],
        },
        good: { id: "test-bookings-model", name: "Test bookings model", status: "approved", entities: [{ id: "client", name: "Client", definition: "Test value: a person who has paid once", personal_data: true }], constraints: [{ id: "client-kept", entity: "client", kind: "retention", rule: "Test value: deleted two years after the last booking" }] },
        poor: { when: "it holds data about people and no rule for deleting it", like: { constraints: [] }, then: { ask: "This is data about people. How long do you need it, and when is it deleted?" } },
        changed: { propose_again: "The day for deleting the copy is asked for again under the new rule. A shorter rule holds for data already gathered too." },
        taken_back: { mark: "The copy is marked, since nothing says any longer how long it may be kept." },
      },
    ],
    tries: [
      {
        when: "another study, with its own plan and source, and data on no person that has no rule",
        reads: {
          project: { id: "test-other-study", name: "Test value: another study" }, "pre-registration": { id: "test-other-plan" }, connection: { id: "test-other-source" },
          "venture-data-model": { id: "test-other-model", entities: [{ id: "room", name: "Room", definition: "Test value: a room that can be booked", personal_data: false }], constraints: [] },
        },
        leaves: [
          { write: 0, is: { id: "wants-pre-registration--pre-registration--sources-of-study-test-other-study", basis: ["project/test-other-study", "pre-registration/test-other-plan", "connection/test-other-source"] } },
          { write: 1, is: { id: "wants-connection--connection--reading-for-study-test-other-study", basis: ["project/test-other-study", "connection/test-other-source"] } },
          { write: 2, is: { id: "wants-venture-data-model--venture-data-model--deletion-for-study-test-other-study", basis: ["project/test-other-study", "venture-data-model/test-other-model"] } },
          { write: 3, is: { id: "gathered-for-test-other-study-2026-01-02", title: "Data gathered for: Test value: another study" } },
        ],
      },
      {
        when: "the source may be read and not changed",
        reads: { connection: { access: { reads: [{ what: "Test value: booking dates and prices", scope: "bookings.read" }], writes: [] } } },
        leaves: [
          { write: 1, not_written: true },
        ],
      },
    ],
    left: [],
  },
};

export const unspecified: readonly Unspecified[] = [];
