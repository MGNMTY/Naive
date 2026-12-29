// Record generator for it calendar entry (RFC 5545 iCalendar (DTSTART, DURATION and RRULE, read in a named time zone); ISO/IEC 20000-1:2018 clause 8.1, operational planning and control), generated from packages/naive/src/functions/it/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("it-calendar-entry");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
