// Record generator for service solution (ISO/IEC 20000-1:2018 (a new or changed service is planned and designed from its requirements); ISO/IEC/IEEE 29148:2018 (the setting a solution works in and its limits); ISO 9001:2015 6.2.2, 8.3.6 and 10 (a plan, a change to a design, and correcting what fell short); APQC PCF 8.0 3.5.3.7, 5.4.2, 8.5.4.1.2 and 8.5.5.1.2), generated from packages/naive/src/functions/shared/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("service-solution");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
