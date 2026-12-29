// Record generator for performance review (APQC PCF 8.0, 10470 Manage employee performance; ISO 9001:2015 7.3 awareness and 7.5.3 control of documented information; ISO 10018:2020 people engagement), generated from packages/naive/src/functions/human-capital/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("performance-review");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
