// Record generator for loyalty entry (Schema.org ProgramMembership (membershipPointsEarned); IFRS 15 B39 to B43 (credit a customer may use later is owed until it is used or lapses)), generated from packages/naive/src/functions/marketing-and-sales/record-types.json by packages/naive/importers/record-catalog.ts.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("loyalty-entry");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
