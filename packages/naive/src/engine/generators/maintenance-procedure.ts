// Record generator for maintenance procedure (29 CFR 1910.147(c)(4) energy control procedure; ISO 55001:2024 asset management, operational planning and control), generated from packages/naive/src/functions/assets/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("maintenance-procedure");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
