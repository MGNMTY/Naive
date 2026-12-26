// Record generator for returned item (ISO 9001:2015 clause 8.7; schema.org OfferItemCondition; APQC PCF 8.0 6.2.4.1, 6.2.4.2 and 6.3.2.3), generated from packages/naive/src/functions/customer-service/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("returned-item");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
