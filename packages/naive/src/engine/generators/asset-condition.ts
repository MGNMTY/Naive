// Record generator for asset condition (ISO 17359:2018 condition monitoring and diagnostics of machines; ISO 55001:2024 asset management), generated from packages/naive/src/functions/assets/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("asset-condition");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
