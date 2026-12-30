// Record generator for customer merge (DAMA-DMBOK2 reference and master data (matching, merging and survivorship); APQC PCF 8.0 3.5.2.5.2), generated from packages/naive/src/functions/marketing-and-sales/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("customer-merge");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
