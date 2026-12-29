// Record generator for workplace layout (29 CFR 1910.36 (exit routes); 42 U.S.C. 12183, 28 CFR 36.401 and 28 CFR 36.402 (new and altered places can be used by people with disabilities); schema.org FloorPlan; APQC PCF 8.0 5.1.2.7, 10.1.2 and 10.1.3), generated from packages/naive/src/functions/assets/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("workplace-layout");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
