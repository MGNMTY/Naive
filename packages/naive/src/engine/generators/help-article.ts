// Record generator for help article (Knowledge-Centered Service v6 (issue, environment, cause and resolution)), generated from packages/naive/src/functions/customer-service/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("help-article");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
