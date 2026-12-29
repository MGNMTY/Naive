// Record generator for cost estimate (GAO-20-195G Cost Estimating and Assessment Guide; International Cost Management Standard, 3rd edition (2021), life cycle cost categories), generated from packages/naive/src/functions/assets/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("cost-estimate");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
