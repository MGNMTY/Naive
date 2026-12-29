// Record generator for prioritization model (DCLG Multi-criteria analysis: a manual (2009), criteria, weights and scales with anchors), generated from packages/naive/src/functions/strategy/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("prioritization-model");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
