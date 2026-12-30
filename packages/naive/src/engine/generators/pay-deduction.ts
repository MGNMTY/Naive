// Record generator for pay deduction (26 U.S.C. 3402 income tax withholding; IRS Publication 15; 29 CFR 516.2 records of deductions from wages), generated from packages/naive/src/functions/finance/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("pay-deduction");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
