// Record generator for part disposition (ISO 22095:2020 chain of custody; R2v3 tracking of parts and materials; 40 CFR 262.11 waste determination), generated from packages/naive/src/functions/assets/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("part-disposition");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
