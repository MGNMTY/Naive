// Record generator for emergency plan (29 CFR 1910.38 emergency action plans; ISO 45001:2018 8.2 emergency preparedness and response), generated from packages/naive/src/functions/capabilities/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("emergency-plan");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
