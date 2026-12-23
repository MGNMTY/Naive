// Record generator for a delivery: one thing the business sends to someone outside it. It asks what the schema asks; the id is
// given, since a delivery has no name or title to take it from.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("delivery");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
