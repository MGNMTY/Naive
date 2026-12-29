// Record generator for inclusion plan (ISO 30415:2021 (who answers for inclusion, actions and measures for each stage of a person's time at work); APQC PCF 8.0, 10427 and 21433 Develop and implement diversity, equity, and inclusion plan), generated from packages/naive/src/functions/human-capital/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("inclusion-plan");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
