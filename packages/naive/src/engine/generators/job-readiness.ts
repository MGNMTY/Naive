// Record generator for job readiness check (29 CFR 1926.20(b)(3) and (b)(4) unsafe tools and trained operators; ISO 9001:2015 7.2 competence), generated from packages/naive/src/functions/assets/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("job-readiness");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
