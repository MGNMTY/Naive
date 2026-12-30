// Record generator for variance explanation (COSO Internal Control 2013 (performance reviews); GAO Cost Estimating and Assessment Guide (GAO-20-195G) variance analysis), generated from packages/naive/src/functions/finance/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("variance-explanation");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
