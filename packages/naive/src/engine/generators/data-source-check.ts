// Record generator for data source check (ISO/IEC 25012:2008 data quality model (accuracy, credibility, currentness)), generated from packages/naive/src/functions/it/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("data-source-check");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
