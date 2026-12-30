// Record generator for counsel work (ISO 9001:2015 clause 8.4 on what outside parties provide; UTBMS task codes), generated from packages/naive/src/functions/external-relationships/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("counsel-work");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
