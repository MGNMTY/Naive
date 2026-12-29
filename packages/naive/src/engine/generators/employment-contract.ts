// Record generator for employment contract (APQC PCF 8.0, 10443 Manage new hire/re-hire (job description, reporting line, salary, possible bonus, benefits and vacation) and 10484 Manage collective bargaining process; schema.org employmentType), generated from packages/naive/src/functions/human-capital/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("employment-contract");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
