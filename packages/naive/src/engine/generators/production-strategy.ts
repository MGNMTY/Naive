// Record generator for production strategy (APQC PCF 8.0 process 4.1.1; ISO 9001:2015 clauses 4.4.1, 6.2, 7.1.3 and 7.1.4; SCOR plan), generated from packages/naive/src/functions/supply-chain/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("production-strategy");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
