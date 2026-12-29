// Record generator for user account (ISO/IEC 24760-1, identity management; ISO/IEC 27001:2022 Annex A 5.18, access rights; NIST SP 800-63B-4, authentication), generated from packages/naive/src/functions/it/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("user-account");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
