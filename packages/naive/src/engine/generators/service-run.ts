// Record generator for service run (ISO/IEC 20000-1:2018 service level management; ISO 8601-1:2019 dates and times), generated from packages/naive/src/functions/service-delivery/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("service-run");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
