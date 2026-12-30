// Record generator for distribution limit (APQC PCF 8.0 process 4.1.6; SCOR plan), generated from packages/naive/src/functions/supply-chain/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("distribution-limit");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
