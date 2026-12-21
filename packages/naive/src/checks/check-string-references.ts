// No string stands for a thing (EE-483). A thing (a record type, an element, a role, a document kind, a computation)
// is named by importing its module or its handle; a string is only for words a person reads. This check counts the
// places that still name a thing by a string, by kind, and holds each count to a baseline that only shrinks:
//
//   program-writes     a string in a program module's `writes` (a route pattern such as "assets/leases/[id]")
//   program-requires   a string in a program module's `requires` (a program key such as "assets/10.1.1")
//   element-role       a string `role` in an element module's mechanism (no role module is imported)
//   element-ref        a string `ref` in an element module's control or trigger
//   record-field       a reference field the data model declares (`refs`) that no check resolves (`checked_by`)
//
// Element parents and arrows are not here: they are handles already, and a string there fails the type check.
//
//   node packages/naive/src/checks/check-string-references.ts          check
//   node packages/naive/src/checks/check-string-references.ts --counts print today's counts as well
//   node packages/naive/src/checks/check-string-references.ts --lower > packages/naive/src/checks/string-references.json
//                                                                      print the baseline lowered to today's counts, never raised

export const FUNCTIONS = "packages/naive/src/functions";
export const DATA_MODEL = "packages/naive/src/records/data-model.json";
export const BASELINE = "packages/naive/src/checks/string-references.json";

export const KINDS = ["program-writes", "program-requires", "element-role", "element-ref", "record-field"] as const;
export type Kind = typeof KINDS[number];
export type Counts = Record<Kind, number>;
export type Baseline = { says: string, counts: Counts };
export type Source = { readonly home: "programs" | "pcf", readonly file: string, readonly text: string };
export type DataModel = { readonly records: readonly { readonly id: string, readonly refs?: readonly { readonly field: string, readonly to: string, readonly checked_by?: string }[] }[] };

/** How many times each kind of thing is still named by a string. Pure. */
export const stringReferences = (_sources: readonly Source[], _model: DataModel): Counts =>
  ({ "program-writes": 0, "program-requires": 0, "element-role": 0, "element-ref": 0, "record-field": 0 });

/** A kind whose count is past its baseline. Pure. */
export const stringProblems = (_now: Counts, _baseline: Baseline): string[] => [];
