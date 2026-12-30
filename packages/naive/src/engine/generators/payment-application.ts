// Record generator for payment application (ISO 20022 camt.054 and remittance advice (remt.001); 12 Del. C. 1133 unclaimed property; COSO Internal Control 2013), generated from packages/naive/src/functions/finance/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("payment-application");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
