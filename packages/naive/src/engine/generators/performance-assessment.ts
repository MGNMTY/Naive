// Record generator for performance assessment (ISO 9004:2018 clause 10 (analysis and evaluation of an organization's performance)), generated from packages/naive/src/functions/capabilities/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("performance-assessment");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
