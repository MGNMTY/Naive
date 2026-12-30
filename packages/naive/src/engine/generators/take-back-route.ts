// Record generator for take-back route (Directive 2012/19/EU Article 5 separate collection and take-back; R2v3 responsible reuse and recycling; 40 CFR 273.13 universal waste management), generated from packages/naive/src/functions/assets/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("take-back-route");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
