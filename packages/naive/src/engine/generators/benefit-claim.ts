// Record generator for benefit claim (APQC PCF, 10495 Manage and administer benefits; 29 CFR 2560.503-1 (the days to answer a claim, a no in writing with its reason, and the appeal)), generated from packages/naive/src/functions/human-capital/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("benefit-claim");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
