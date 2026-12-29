// Record generator for waste stream (40 CFR 262.11 hazardous waste determination; 40 CFR 262.16 marking and limits for waste held on site; Decision 2000/532/EC list of waste; ISO 14001:2026), generated from packages/naive/src/functions/assets/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("waste-stream");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
