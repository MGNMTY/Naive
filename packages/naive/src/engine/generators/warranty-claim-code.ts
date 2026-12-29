// Record generator for warranty claim code (Prevost warranty procedure, April 2026, claim codes with allowed repair times), generated from packages/naive/src/functions/products/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("warranty-claim-code");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
