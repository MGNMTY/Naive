// Record generator for credit review (12 CFR 1002.9 (Regulation B) notices of action taken; ISO 31000:2018 risk monitoring and review; 15 U.S.C. 1681i disputed report accuracy), generated from packages/naive/src/functions/finance/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("credit-review");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
