// Record generator for damage study (IEC 62740:2015, root cause analysis; APQC PCF 8.0 element 11205), generated from packages/naive/src/functions/risk-and-compliance/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("damage-study");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
