// Record generator for relationship (The relationships view (one relationship for each party in each role); ISO 44001:2017; ISO 9001:2015 clause 4.2; 29 CFR 1602.14; ISO 30405:2023), generated from packages/naive/src/functions/shared/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("relationship");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
