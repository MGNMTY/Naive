// Record generator for recall holder (21 CFR part 7 (recall effectiveness checks); ISO 10393:2013 consumer product recall, coverage unproven), generated from packages/naive/src/functions/customer-service/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("recall-holder");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
