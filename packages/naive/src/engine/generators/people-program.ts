// Record generator for people program (IRS Publication 15-B; APQC PCF 8.0 7.1.2.4, 7.1.2.9, 13.3.4.6 and 13.4.2.6), generated from packages/naive/src/functions/shared/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("people-program");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
