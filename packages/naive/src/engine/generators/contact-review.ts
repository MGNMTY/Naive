// Record generator for contact review (ISO 18295-1:2017 customer contact centres (quality monitoring), coverage unproven), generated from packages/naive/src/functions/customer-service/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("contact-review");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
