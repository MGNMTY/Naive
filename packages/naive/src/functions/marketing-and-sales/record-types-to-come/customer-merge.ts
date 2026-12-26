// Customer merge: one time the business decided that several customer accounts were the same customer, and which one stays.
// Not built: a person has not agreed the type yet, and nothing reads or writes it.
import { E3_5_2_5 } from "../handles.ts";
import type { TypeToCome } from "./shape.ts";

const id = (description: string) => ({ type: "string", description, pattern: "^[a-z0-9-]+$" });
const text = (description: string) => ({ type: "string", description, minLength: 1 });

export const type: TypeToCome = {
  agreed: "not agreed yet",
  entry: {
    id: "customer-merge",
    title: "Customer merge",
    description: "One time customer accounts turned out to be the same customer and were joined: which were joined, which one stays, what showed it and which account was believed where they disagreed. An order that names a joined account is read as the one that stays. It is appended once and never moved; a merge that proves wrong is taken back by a later entry.",
    folder: "customers/customer-merges",
    data: "transactional",
    lifecycle: null,
    standard: "DAMA-DMBOK2 reference and master data (matching, merging and survivorship); APQC PCF 8.0 3.5.2.5.2",
    source_role: "of-record",
    decision_class: "irreversible-data-change",
    required: ["merged_on", "kept", "joined", "because"],
    properties: {
      merged_on: { type: "string", format: "date", description: "The day the accounts were joined, or set apart again when this entry takes a merge back" },
      kept: id("The customer account id that stays"),
      joined: { type: "array", minItems: 1, uniqueItems: true, description: "The customer accounts that were joined into it and are used no more", items: id("One customer account id") },
      because: { type: "array", minItems: 1, description: "What showed that they are the same customer, or that they are not when this entry takes a merge back", items: text("One thing that showed it, such as the same tax number or the customer's own word") },
      differences: {
        type: "array", description: "Where the accounts disagreed and which one was believed; both older values stay on the timeline",
        items: {
          type: "object", required: ["field", "taken_from", "why"], additionalProperties: false,
          properties: {
            field: text("The field of the customer account they disagreed on"),
            taken_from: id("The customer account id whose value was kept"),
            why: text("Why that value was believed"),
          },
        },
      },
      undoes: id("The customer merge id this entry takes back; it names the same accounts, which are apart again from this day"),
    },
    refs: [
      { field: "kept", to: "customer-account" },
      { field: "joined[]", to: "customer-account" },
      { field: "differences[].taken_from", to: "customer-account" },
      { field: "undoes", to: "customer-merge" },
    ],
    need_now: { discovery: 0, validation: 0, beachhead: 0.2, scale: 0.6, platform: 0.7 },
    why: "The same customer gets written down twice as soon as orders come in from more than one place, and once two accounts are joined someone must be able to see why, and find the old orders",
  },
  aFactBecause: "Code can point at two accounts that look alike, but that they are one customer, and which account is believed, is a judgment a person makes on one day. It cannot be worked out again from the account that is left.",
  nearest: [
    { type: "customer-account", differs: "The account that stays says nothing about the ones it took in. A field on each joined account could name the one that stays, but not what showed it or which value was believed." },
    { type: "party", differs: "party names a person or an organization once. Two accounts may name one party or two, and party has no place to say that records were joined." },
    { type: "decision-record", differs: "A decision record weighs candidates and gives an answer in words. A reader of an old order needs the account ids as references, to go from the joined one to the one that stays." },
    { type: "route-aliases", differs: "Route aliases follow a renamed route of Naive's own records for some releases. They say nothing about two records that were one customer." },
  ],
  writers: [
    {
      activity: E3_5_2_5, fills: ["merged_on", "kept", "joined", "because", "differences", "undoes"], reads: ["customer-account", "party", "sales-order"],
      missing: { answer: "stop", says: "A merge joins accounts that exist. With only one account there is nothing to join." },
      notGoodEnough: { answer: "ask-its-maker", days: 10, says: "A like name proves nothing and a wrong merge mixes two customers, so whoever knows them is asked, and the accounts stay apart until then." },
      changed: { answer: "go-on", says: "The entry says what showed it on that day. If later facts show two customers, a new entry takes the merge back and this one stays." },
      takenBack: { answer: "stop", says: "When one of the accounts is dropped before a person agreed, there is nothing left to join." },
    },
  ],
  closes: [
    { activity: E3_5_2_5, item: "Which records turned out to be the same customer, and which one was kept", fields: ["joined", "kept"] },
  ],
  waitingRefs: [],
  dropped: [
    { what: "How sure the match was", why: "An entry is written only once a person agreed that it is one customer. Until then the pair is a draft." },
    { what: "What moved over", why: "The timeline shows what changed on the account that stays, and orders keep the account they were placed under." },
    { what: "Who allowed it", why: "Only a person may accept a change of this class, and the timeline keeps that signed act with the name and the day." },
  ],
  examples: [
    { id: "test-merge-one", merged_on: "2031-03-04", kept: "test-account-two", joined: ["test-account-three"], because: ["Test evidence: both name the same test party"] },
    {
      id: "test-merge-two", merged_on: "2031-06-10", kept: "test-account-four", joined: ["test-account-five", "test-account-six"],
      because: ["Test evidence: the same test tax number", "Test evidence: the customer said so on a test call"],
      differences: [{ field: "segment", taken_from: "test-account-five", why: "Test reason: it was placed after the last test order" }],
      updated: "2031-06-10",
    },
  ],
};
