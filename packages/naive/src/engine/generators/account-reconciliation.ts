// Record generator for account reconciliation (26 CFR 1.6001-1 books of account; COSO Internal Control 2013 (reconciliations and segregation of duties)), generated from packages/naive/src/functions/finance/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("account-reconciliation");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
