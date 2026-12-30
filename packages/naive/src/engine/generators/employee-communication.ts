// Record generator for employee communication plan (ISO 9001:2015 clause 7.4; APQC PCF 8.0 7.1.1.7, 7.8.1, 8.1.3.5 and 13.4.2.4), generated from packages/naive/src/functions/shared/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("employee-communication");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
