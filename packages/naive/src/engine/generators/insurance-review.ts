// Record generator for insurance review (ISO 31000:2018 clause 6.5, risk treatment; APQC PCF 8.0 element 18129), generated from packages/naive/src/functions/risk-and-compliance/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("insurance-review");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
