// Record generator for market rate (ISO 4217 currency codes; Federal Reserve H.15 selected interest rates; DAMA-DMBOK2 reference data quality), generated from packages/naive/src/functions/finance/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("market-rate");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
