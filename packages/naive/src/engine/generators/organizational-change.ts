// Record generator for organizational change (ACMP Standard for Change Management (vision of the future state, impact, sponsorship, sustaining the change); Lewin's force field analysis for forces), generated from packages/naive/src/functions/capabilities/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("organizational-change");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
