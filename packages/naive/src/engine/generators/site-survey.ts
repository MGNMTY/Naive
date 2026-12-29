// Record generator for site survey (40 CFR 312.20 all appropriate inquiries; ASTM E1527-21 environmental site assessment; ASTM E2018-24 property condition assessment; 40 CFR 61.145 asbestos inspection before renovation), generated from packages/naive/src/functions/assets/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("site-survey");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
