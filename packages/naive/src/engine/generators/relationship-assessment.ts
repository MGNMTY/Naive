// Record generator for relationship assessment (AA1000 Stakeholder Engagement Standard 2015, map stakeholders), generated from packages/naive/src/functions/external-relationships/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("relationship-assessment");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
