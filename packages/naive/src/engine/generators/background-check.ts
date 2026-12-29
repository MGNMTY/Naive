// Record generator for background check (US Fair Credit Reporting Act: 15 U.S.C. 1681b (notice, written yes, assurance to the firm, copy and rights before a no), 15 U.S.C. 1681m (notice after a no); 16 CFR 682.3 (destroying a report); 42 U.S.C. 12112 (medical questions only after an offer)), generated from packages/naive/src/functions/human-capital/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("background-check");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
