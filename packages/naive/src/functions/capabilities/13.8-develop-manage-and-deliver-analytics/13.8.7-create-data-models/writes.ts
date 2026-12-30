// What the silent activities of 13.8.7 "Create data models" are to write.
// What each activity of this process writes, as a specification (../../specified.ts). ./program.ts does what it says.

import { Bet } from "../../../../records/types/bet.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { VentureDataModel } from "../../../../records/types/venture-data-model.record.ts";
import { asks, type Specifications, type Unspecified } from "../../specified.ts";

export const writes: Specifications = {
  "13.8.7": {
    leaves: "The function that keeps the data model is asked to define each thing the answer is made of, what is known about it and how the things relate. The calculation stays on the measure.",
    writes: [
      asks({
        from: "13.8.7", wants: VentureDataModel, subject: "parts-for-study", of: { field: "project.id", id: "why-do-clients-leave" }, closes: [2, 3, 4], drawn: ["project.purpose", "project.deliverables", "bet.claim", "venture-data-model.entities", "venture-data-model.constraints"],
        basis: ["project/why-do-clients-leave", "bet/test-price-drives-leaving", "venture-data-model/test-bookings-model"],
        saying: "each thing the model must describe with what tells one from another, each fact about it with its type and allowed values, how the things relate, and the rules that must always hold. Things already defined are used as they are, and only what is missing is asked for",
        about: "Test value: add a leaving answer. One client gives at most one, and it is told apart by the client and the day. It holds the reason, which is price, hours, moved away or other, and the day it was given. Every leaving answer belongs to one client.",
      }),
    ],
    reads: [
      {
        record: Project, for: "the study, which is a project that names the decision its answer is for: the question the model must answer and what must come out of it", needed: true,
        missing: { wait: "A model of everything answers nothing. It opens once a project says which question it is for." },
        good: { id: "why-do-clients-leave", status: "active", name: "Test value: why clients leave", purpose: "Test value: to know why clients leave after the first month", sponsor: "test-founder", informs: ["offer-a-second-month-price"], deliverables: ["Test value: a table of reasons, with how many clients gave each"] },
        poor: { when: "it does not say what will be handed over", like: { deliverables: [] }, then: { ask: "What must come out of this: which figure or table, split by what?" } },
        changed: { propose_again: "The request is made again when the new question needs a thing or a fact the model does not have." },
        taken_back: { mark: "What was added to the model only for this question is marked for its keeper to drop or keep." },
      },
      {
        record: Bet, for: "whom the claim is about and what is measured, which the model must be able to tell apart", needed: false,
        missing: { go_on: "The things are taken from the question alone, and the request says no claim was read.", leaves: [{ write: 0, is: { about: "Test value: add a leaving answer. One client gives at most one, and it is told apart by the client and the day. It holds the reason, which is price, hours, moved away or other, and the day it was given. Every leaving answer belongs to one client. No claim was read, so all of this comes from the question alone.", basis: ["project/why-do-clients-leave", "venture-data-model/test-bookings-model"] } }] },
        good: { id: "test-price-drives-leaving", kind: "empirical", statement: "Test value: most clients who leave do so because of the price", status: "proposed", claim: { population: "Test value: clients who left last year", measure: "Test value: the first reason they gave" } },
        poor: { when: "it does not say whom it is about or what is measured", like: { claim: {} }, then: { go_on: "The things are taken from the question alone, as when there is no claim, and the request says what the claim lacks.", leaves: [{ write: 0, is: { about: "Test value: add a leaving answer. One client gives at most one, and it is told apart by the client and the day. It holds the reason, which is price, hours, moved away or other, and the day it was given. Every leaving answer belongs to one client. The claim does not say whom it is about or what is measured, so all of this comes from the question alone.", basis: ["project/why-do-clients-leave", "venture-data-model/test-bookings-model"] } }] } },
        changed: { propose_again: "The model is checked against the new claim, and asked for again only if it cannot tell the new groups apart." },
        taken_back: { go_on: "The model describes the business and not the claim, so it still holds." },
      },
      {
        record: VentureDataModel, for: "the things already defined, so that none is defined twice", needed: false,
        missing: { go_on: "Every thing is asked for as new, and the request says the business had no model yet.", leaves: [{ write: 0, is: { about: "Test value: add a client, who is told apart by a number of their own, and a leaving answer. One client gives at most one, and it is told apart by the client and the day. It holds the reason, which is price, hours, moved away or other, and the day it was given. Every leaving answer belongs to one client. The business has no model yet, so all of it is new.", basis: ["project/why-do-clients-leave", "bet/test-price-drives-leaving"] } }] },
        good: { id: "test-bookings-model", name: "Test bookings model", status: "approved", entities: [{ id: "client", name: "Client", definition: "Test value: a person who has paid once", identifier: "client number" }], constraints: [{ id: "client-number-once", entity: "client", kind: "unique", rule: "Test value: no two clients share a number" }] },
        poor: { when: "a newer model has taken its place", like: { status: "superseded" }, then: { go_on: "Nothing is added to the old one. The request is written as if there were none, and says a newer one stands.", leaves: [{ write: 0, is: { about: "Test value: add a client, who is told apart by a number of their own, and a leaving answer. One client gives at most one, and it is told apart by the client and the day. It holds the reason, which is price, hours, moved away or other, and the day it was given. Every leaving answer belongs to one client. The model read is an old one and a newer one stands, so its keeper checks first which of these the newer one has.", basis: ["project/why-do-clients-leave", "bet/test-price-drives-leaving"] } }] } },
        changed: { propose_again: "The request is made again for whatever the new version still lacks." },
        taken_back: { mark: "The request is marked, since it asked for additions to a model that is gone." },
      },
    ],
    tries: [
      {
        when: "another project, claim and model are read",
        reads: { project: { id: "test-why-clients-go" }, bet: { id: "test-price-comes-first" }, "venture-data-model": { id: "test-client-model" } },
        leaves: [{ write: 0, is: { id: "wants-venture-data-model--venture-data-model--parts-for-study-test-why-clients-go", basis: ["project/test-why-clients-go", "bet/test-price-comes-first", "venture-data-model/test-client-model"] } }],
      },
    ],
    left: [
      { contents: [1, 8], why: "The measure holds them: its question, the claim it was worked out to test, how it is worked out and what it cannot show. Another activity writes the measure." },
      { contents: [5, 6, 7], why: "The data model says whether a value is typed, sent or worked out, and how secret each kind of data is. This activity asks for the model and does not write it. The model has no field for the tables that carry a value." },
    ],
  },
};

export const unspecified: readonly Unspecified[] = [];
