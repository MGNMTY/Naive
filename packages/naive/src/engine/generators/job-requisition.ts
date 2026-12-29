// Record generator for job requisition (schema.org JobPosting (title, employmentType, baseSalary, qualifications, experienceRequirements, datePosted, validThrough); ISO 30405:2023 recruitment (job description, person specification)), generated from packages/naive/src/functions/human-capital/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("job-requisition");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
