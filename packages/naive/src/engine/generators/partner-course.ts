// Record generator for partner course (Schema.org Course and CourseInstance (teaches, about, instructor); xAPI 1.0.3 statement (a person completed something on a day)), generated from packages/naive/src/functions/marketing-and-sales/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("partner-course");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
