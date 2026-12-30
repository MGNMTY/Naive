// Record generator for site closure (29 CFR 1926.850 demolition survey and service lines; 40 CFR 61.145 asbestos inspection and notice; ISO 14001:2026), generated from packages/naive/src/functions/assets/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("site-closure");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
