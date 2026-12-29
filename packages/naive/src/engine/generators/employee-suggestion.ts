// Record generator for employee suggestion (APQC PCF 8.0, 10530 Manage/Collect employee suggestions and perform employee research; ISO 10018:2020 people engagement; ISO 20252:2019 (who sees an answer is told)), generated from packages/naive/src/functions/human-capital/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("employee-suggestion");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
