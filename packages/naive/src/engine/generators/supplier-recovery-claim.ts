// Record generator for supplier recovery claim (established commercial usage: supplier warranty recovery), generated from packages/naive/src/functions/customer-service/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("supplier-recovery-claim");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
