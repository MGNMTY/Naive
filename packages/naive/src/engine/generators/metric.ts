// Record generator for metric (ISO/IEC 15939:2017 measurement information model (information need, entity, attribute, base and derived measure, measurement function, indicator, decision criteria)), generated from packages/naive/src/functions/capabilities/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("metric");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
