// Record generator for compensation plan (APQC PCF, 21438 Develop and manage reward, recognition, and motivation programs, and 21439 Manage employee assistance and retention; WorldatWork Total Rewards Model (read second hand): pay, benefits, well-being, development and recognition as one offer; 29 U.S.C. 1102 (what the written text of a benefit plan names)), generated from packages/naive/src/functions/human-capital/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("compensation-plan");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
