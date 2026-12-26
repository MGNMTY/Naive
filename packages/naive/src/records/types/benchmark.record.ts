// Written by packages/naive/importers/record-type-modules.ts from the data model and benchmark.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Benchmark as Record } from "./records.d.ts";

/** Raw outputs kept as evidence for a benchmark write-up beside them. The only ones left Naive (EE-581), and the type goes once a record type can be retired */
export const Benchmark = recordType<Record>()({
  id: "benchmark",
  function: null,
  data: "transactional",
  route: null,
  paths: [],
  schema: "benchmark.schema.json",
});
export type Benchmark = Record;
