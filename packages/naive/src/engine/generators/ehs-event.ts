// Record generator for safety or environmental event (ISO 45001:2018 10.2 incident, nonconformity and corrective action; 29 CFR Part 1904 recording and reporting occupational injuries and illnesses), generated from packages/naive/src/functions/capabilities/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("ehs-event");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
