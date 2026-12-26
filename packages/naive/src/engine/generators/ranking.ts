// Record generator for ranking (ISO 21504:2022; NIST CSWP 29 ID.RA-06; Multi-criteria analysis: a manual (UK government, 2009)), generated from packages/naive/src/functions/shared/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("ranking");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
