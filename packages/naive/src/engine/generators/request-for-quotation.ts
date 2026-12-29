// Record generator for request for quotation (UBL 2.3 Request For Quotation; ISO 9001:2015 clause 8.4.3), generated from packages/naive/src/functions/supply-chain/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("request-for-quotation");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
