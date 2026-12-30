// Record generator for payee account check (FBI guidance on business email compromise (verify a change by a known contact); COSO Internal Control 2013), generated from packages/naive/src/functions/finance/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("payee-account-check");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
