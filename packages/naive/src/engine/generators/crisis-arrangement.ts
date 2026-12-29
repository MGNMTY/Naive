// Record generator for crisis arrangement (ISO 22301:2019, clause 8.4.2 (response structure) and clause 8.4.3 (warning and communication)), generated from packages/naive/src/functions/it/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("crisis-arrangement");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
