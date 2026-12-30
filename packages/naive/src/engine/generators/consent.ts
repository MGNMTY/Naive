// Record generator for consent (47 CFR 64.1200; 15 U.S.C. 7704; Cal. Civ. Code 1798.140(h); W3C Data Privacy Vocabulary 2.0), generated from packages/naive/src/functions/shared/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("consent");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
