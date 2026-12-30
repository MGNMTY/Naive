// Record generator for construction plan (ISO 21502:2020 planning, schedule, resource and quality management; IEC 60300-3-3:2017 life cycle costing; International Building Code 2024; 28 CFR 36.401 and 36.402 access for people with disabilities), generated from packages/naive/src/functions/assets/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("construction-plan");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
