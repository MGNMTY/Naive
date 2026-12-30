// Record generator for hedge designation (ASC 815 derivatives and hedging (formal designation and documentation at inception, effectiveness); 26 CFR 1.1221-2 hedge identification), generated from packages/naive/src/functions/finance/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("hedge-designation");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
