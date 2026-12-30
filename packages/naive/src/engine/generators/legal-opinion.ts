// Record generator for legal opinion (ABA Model Rule 2.1; Federal Rule of Evidence 502; APQC PCF 8.0 elements 11204 and 11051), generated from packages/naive/src/functions/shared/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("legal-opinion");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
