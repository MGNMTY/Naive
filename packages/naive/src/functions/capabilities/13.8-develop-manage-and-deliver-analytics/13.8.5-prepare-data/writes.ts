// What the silent activities of 13.8.5 "Prepare data" are to write.
// A specification (../../specified.ts) nobody has agreed yet: it was written with the activity. ./program.ts does what it says.

import { DataSet } from "../../../../records/types/data-set.record.ts";
import { versionOf } from "../../../../store/records.ts";
import type { Specifications, Unspecified } from "../../specified.ts";

const gathered = {
  id: "test-leaving-answers", title: "Test value: leaving answers", covers: "Test value: clients who left after the first month", status: "proposed", period: { from: "2025-01-01", to: "2025-12-31" },
  about_people: { identified: true, allowed_by: "Test value: the form says the answers are used to improve the service" }, rows: 36, gathered: { how: "Test value: the answers on the leaving form", by: "test-operations", on: "2026-01-01" },
};
const another = {
  id: "test-visit-counts", title: "Test value: visit counts", covers: "Test value: every room, week by week", period: { from: "2025-07-01", to: "2025-09-30" }, about_people: { identified: false, allowed_by: "Test value: nobody is counted by name" },
};

export const writes: Specifications = {
  "13.8.5": {
    leaves: "Each gathered set that was cleaned has a second entry beside it. That entry names the set and the version it was made from, each step taken and why, how many rows it holds and lost, how odd values were handled, and where the file is.",
    writes: [
      {
        record: DataSet, act: "create", one: "one prepared set for each gathered set. The gathered one stays as it is, and the data itself is in neither",
        fields: {
          id: { computed: ["data-set.id"], by: "that it is prepared, then the id of the set it was made from" },
          status: { set: "proposed" },
          title: { computed: ["data-set.title"], by: "that it is prepared, then the title of the set it was made from" },
          covers: { copied: "data-set.covers" },
          period: { copied: "data-set.period" },
          about_people: { copied: "data-set.about_people" },
          made_from: { computed: ["data-set.id"], by: "the set it was made from, with the version that was read" },
          rows: { asked: "How many rows does the finished set hold?" },
          columns: { asked: "How many variables does each row have?" },
          steps: { asked: "What was done to clean and reshape it, step by step, why, and how many rows did each step take out?" },
          odd_values: { asked: "How is a missing, doubtful or unusual value marked, and what was done with it?" },
          file: { asked: "Where is the finished file, and where is the code that made it?" },
        },
        example: {
          id: "prepared-from-test-leaving-answers", status: "proposed", title: "Prepared: Test value: leaving answers", covers: gathered.covers, period: gathered.period, about_people: gathered.about_people,
          made_from: [{ set: gathered.id, version: versionOf(gathered) }], rows: 34, columns: 3,
          steps: [{ did: "Test value: took out answers with no reason", why: "Test value: nothing can be counted from them", rows_dropped: 2 }, { did: "Test value: sorted each reason into one of four", why: "Test value: so that they can be counted", rows_dropped: 0 }],
          odd_values: [{ kind: "missing", marked: "Test value: left empty", treated: "Test value: not counted" }],
          file: { at: "Test value: the shared folder, leaving-answers-prepared.csv", code: "Test value: the same folder, prepare.sql" },
        },
        closes: [1, 2, 3, 5, 7],
      },
    ],
    reads: [
      {
        record: DataSet, for: "each set that was gathered, what it covers and whether it is about people", needed: true,
        missing: { wait: "There is nothing to clean. It opens once 13.8.4 has put a gathered set on record." },
        good: gathered,
        poor: { when: "the set is no longer used", like: { status: "retired" }, then: { wait: "Nobody cleans data that may no longer be used. It opens once a gathered set is in use." } },
        changed: { mark: "The prepared set is marked, because it names the version it was made from and that one has moved. Newer data is a new gathered set, and gets a prepared set of its own." },
        taken_back: { mark: "The prepared set and every result made from it are marked, and a person decides what is deleted." },
      },
    ],
    tries: [
      {
        when: "it is another set, and about nobody", reads: { "data-set": another },
        leaves: [{ write: 0, is: {
          id: "prepared-from-test-visit-counts", title: "Prepared: Test value: visit counts", covers: another.covers, period: another.period, about_people: another.about_people,
          made_from: [{ set: another.id, version: versionOf({ ...gathered, ...another }) }],
        } }],
      },
    ],
    left: [
      { contents: [4], why: "The data model holds each variable with its meaning and the values it may take. It has no field for the unit a value is in, and another function writes it." },
      { contents: [6], why: "Evidence holds each check and whether it passed, and has no field for the record the check ran on." },
    ],
  },
};

export const unspecified: readonly Unspecified[] = [];
