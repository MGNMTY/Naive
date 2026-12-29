// Record generator for assessment tool (29 CFR Part 1607 (evidence that a tool measures the job, watching whether a group passes less often); ISO 10667-1:2020 (what an assessment is for, how, by whom and what the results are used for); APQC PCF 8.0, Identify and deploy candidate selection tools), generated from packages/naive/src/functions/human-capital/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("assessment-tool");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
