// Record generator for it customer need (ISO/IEC/IEEE 29148:2018 stakeholder needs; ISO/IEC 20000-1:2018 8.3.2 business relationship management), generated from packages/naive/src/functions/it/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("it-customer-need");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
