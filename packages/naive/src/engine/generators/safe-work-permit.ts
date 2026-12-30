// Record generator for safe work permit (HSE HSG250 permit-to-work systems, Figure 1; 29 CFR 1910.147(d) to (f) lockout, release and group lockout; 29 CFR 1910.146(f) entry permit), generated from packages/naive/src/functions/assets/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("safe-work-permit");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
