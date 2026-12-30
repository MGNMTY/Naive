// Record generator for obligation assessment (ISO 37301:2021 clauses 4.5 and 4.6), generated from packages/naive/src/functions/risk-and-compliance/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("obligation-assessment");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
