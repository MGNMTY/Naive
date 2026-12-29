// Record generator for bargaining round (APQC PCF 8.0, 10484 Manage collective bargaining process), generated from packages/naive/src/functions/human-capital/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("bargaining-round");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
