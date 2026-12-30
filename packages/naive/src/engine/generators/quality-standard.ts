// Record generator for quality standard (ISO 9001:2015 clauses 6.2 and 8.6; ISO 2859-1 for samples by attributes), generated from packages/naive/src/functions/supply-chain/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("quality-standard");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
