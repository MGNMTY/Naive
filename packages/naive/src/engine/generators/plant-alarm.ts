// Record generator for plant alarm (ANSI/ISA-18.2 management of alarm systems for the process industries), generated from packages/naive/src/functions/supply-chain/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("plant-alarm");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
