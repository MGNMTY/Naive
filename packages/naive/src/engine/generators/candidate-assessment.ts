// Record generator for candidate assessment (ISO 30405:2023 4.5 (candidates assessed on the knowledge, skills and abilities the work needs); ISO 10667-1:2020 (what results may be used for); APQC PCF 8.0, Interview candidates and Test candidates), generated from packages/naive/src/functions/human-capital/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("candidate-assessment");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
