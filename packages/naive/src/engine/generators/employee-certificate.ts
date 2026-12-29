// Record generator for employee certificate (1EdTech Open Badges 3.0 AchievementCredential (name, issuer, validFrom, validUntil, evidence, credentialStatus); ISO/IEC 17024:2026 certification of persons (renewal by stated rules, 9.6; appeals, 9.8)), generated from packages/naive/src/functions/human-capital/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("employee-certificate");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
