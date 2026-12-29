// Record generator for customer account (APQC PCF 8.0 3.4.2, 3.5.2 and 3.5.4.2 (key accounts, customer plans and account details); schema.org ProgramMembership (program, membershipNumber); DAMA-DMBOK2 (one agreed record for each customer)), generated from packages/naive/src/functions/shared/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("customer-account");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
