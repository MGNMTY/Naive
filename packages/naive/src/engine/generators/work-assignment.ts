// Record generator for work assignment (APQC PCF 8.0, 17055 Relocate employees and manage assignments; ISO 3166-1 country codes), generated from packages/naive/src/functions/human-capital/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("work-assignment");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
