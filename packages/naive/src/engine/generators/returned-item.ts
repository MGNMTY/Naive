// Record generator for returned item (ISO 9001:2015 clause 8.7 (goods that fall short are marked, kept apart and decided on); schema.org OfferItemCondition; coverage unproven), generated from packages/naive/src/functions/customer-service/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("returned-item");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
