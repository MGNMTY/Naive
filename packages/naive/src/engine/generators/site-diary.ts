// Record generator for site diary (UFGS 01 45 00 Quality Control (August 2023, Change 3), 1.12.2 and 1.12.3 daily records; 29 CFR 1926.20(b)(2) inspections and 1926.32(f) competent person), generated from packages/naive/src/functions/assets/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("site-diary");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
