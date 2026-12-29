// Record generator for matter budget (LEDES budget format; UTBMS task codes; ABA Model Rule 1.5), generated from packages/naive/src/functions/external-relationships/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("matter-budget");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
