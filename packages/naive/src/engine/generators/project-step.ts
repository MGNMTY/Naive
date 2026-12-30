// Record generator for project step (ISO 21502:2020 project management guidance; ISO 21511:2018 work breakdown structures (work package)), generated from packages/naive/src/functions/capabilities/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("project-step");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
