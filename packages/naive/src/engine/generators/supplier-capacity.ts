// Record generator for supplier capacity (APQC PCF 8.0 4.1.3.3 and 5.2.2.5 (the average, peak and lowest capacity of each supplier, and the supply that can be relied on); ISO 20400:2017 clauses 7.2.4, 7.2.5 and 7.4.1 as the elements cite them), generated from packages/naive/src/functions/supply-chain/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("supplier-capacity");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
