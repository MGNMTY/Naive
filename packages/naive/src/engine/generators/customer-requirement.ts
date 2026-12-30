// Record generator for customer requirement (ISO 9001:2015 8.2.2 and 8.2.3 (settle what the customer requires, what they did not say and what the law asks, and check it can be met before promising it); ISO/IEC/IEEE 29148:2018 (each need is recorded with its source); APQC PCF 8.0 3.5.3.2, 5.4.1.2 and 5.4.2.1), generated from packages/naive/src/functions/shared/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("customer-requirement");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
