// Record generator for benefit enrollment (APQC PCF, 10495 Manage and administer benefits; 29 CFR 2590.701-6 (the days to join a group health plan after a change in life)), generated from packages/naive/src/functions/human-capital/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("benefit-enrollment");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
