// Record generator for risk activity review (ISO 31000:2018 clause 6.6, monitoring and review; NIST IR 8286A, inherent and residual risk), generated from packages/naive/src/functions/risk-and-compliance/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("risk-activity-review");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
