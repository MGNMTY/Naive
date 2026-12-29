// Record generator for succession plan (ISO 30409:2016 workforce planning (critical roles planned for first); ISO/TS 30433:2021 succession planning metrics; APQC PCF 8.0, 21701 Establish succession plans), generated from packages/naive/src/functions/human-capital/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("succession-plan");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
