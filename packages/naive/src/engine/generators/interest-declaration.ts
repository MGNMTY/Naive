// Record generator for interest declaration (ISO 37009:2025 conflict of interest; ABA Model Rule 1.7), generated from packages/naive/src/functions/external-relationships/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("interest-declaration");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
