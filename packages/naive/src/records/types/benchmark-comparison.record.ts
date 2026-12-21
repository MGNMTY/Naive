// Written by packages/naive/importers/record-type-modules.ts from the data model and benchmark-comparison.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { BenchmarkComparison as Record } from "./records.d.ts";

/** One comparison of one of the business's metrics with a peer figure, from public sources only: what the business reads, what the peer group reads, which peer group it is, and whether the two are comparable at all. It is appended once and dated, and a figure that is not comparable is marked so rather than adjusted into agreement. */
export const BenchmarkComparison = recordType<Record>()({
  id: "benchmark-comparison",
  function: "capabilities",
  data: "transactional",
  route: "capabilities/benchmarks",
  paths: ["instance/**/capabilities/benchmarks/*.json"],
  schema: "benchmark-comparison.schema.json",
});
export type BenchmarkComparison = Record;
