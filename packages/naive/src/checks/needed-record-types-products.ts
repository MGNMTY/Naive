// The record type Products' register still needs, as a specification a check can read (open build
// products-record-types). Frozen: a builder builds to it and never edits it.
//
// Products' register (functions/products/document-contents.json) has one content no existing type can hold: the
// warranty claim codes with the repair time allowed for each, of 2.3.4.2.
//
// Each field has its shape and says whether a record must carry it. The type has right records with made-up values
// that together fill every field, and wrong records, each a copy of a right one with one fault. The rules work out
// many more wrong records from the right ones (wrongsOf). needed-record-types-spec-test.ts holds this file to itself,
// and needed-record-types-products-test.ts holds the repository to it.
//
// packages/naive/src/functions/products/record-types-needed.md says why the type is needed and why each shape is as it is.
import { changed, may, must, one, text, whole, without, type Example, type Needed } from "./needed-record-types.ts";

const repair: Example = { id: "r-204", code: "R-204", kind: "repair", means: "Replace the door seal", cover: "Body and seals, three years", repair_minutes: 45 };
const fault: Example = { id: "f-118", code: "F-118", kind: "fault", means: "The door seal leaks" };

export const NEEDED: readonly Needed[] = [
  {
    // One code a warranty claim is sorted by: a list claims are read against, so a reference record, one per code.
    // A code under no cover leaves the cover out, and a code with no repair, such as a fault, leaves the time out.
    // The time is whole minutes. The cover is words until the owner settles where the warranty's terms live.
    id: "warranty-claim-code", function: "products", data: "reference", writer: "2.3.4.2",
    fields: {
      code: must(text),
      kind: must(one("fault", "repair", "trouble")),
      means: must(text),
      cover: may(text),
      repair_minutes: may(whole(0)),
    },
    computed: [],
    holds: [
      {
        activity: "2.3.4.2",
        item: "The coverage list, and the fault, repair and trouble codes with the repair time allowed for each",
        fields: ["code", "kind", "means", "cover", "repair_minutes"],
      },
    ],
    right: [repair, fault],
    wrong: [
      { what: "a record with no code", record: without(repair, ["code"]) },
      { what: "a kind that is none of fault, repair and trouble", record: changed(repair, ["kind"], "recall") },
      { what: "a code that means nothing", record: without(fault, ["means"]) },
      { what: "a repair time in words", record: changed(repair, ["repair_minutes"], "three quarters of an hour") },
      { what: "a repair time of part of a minute", record: changed(repair, ["repair_minutes"], 45.5) },
      { what: "a repair time below nothing", record: changed(repair, ["repair_minutes"], -5) },
      { what: "a code that stores what a repairer is paid, which nobody specified", record: changed(repair, ["labour_rate"], 80) },
    ],
  },
];
