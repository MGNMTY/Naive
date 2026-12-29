// Record generator for recruiting event (schema.org Event (name, startDate, endDate, location); ISO 30405:2023 4.3, 4.4 and 5 (attracting, sourcing and learning from the result); APQC PCF 8.0, Perform recruiting activities/events), generated from packages/naive/src/functions/human-capital/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("recruiting-event");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
