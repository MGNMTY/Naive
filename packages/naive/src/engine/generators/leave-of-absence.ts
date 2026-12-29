// Record generator for leave of absence (APQC PCF 8.0, 10513 Manage separation (leave of absence: paid and unpaid absence in which a person keeps the status of employee)), generated from packages/naive/src/functions/human-capital/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("leave-of-absence");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
