// Record generator for a request (B8, EE-345): one element asking for a record type another element owns. It asks what
// the schema asks and says the route; the id is given, since a request has no name or title to take it from.
import { cli } from "./generate.ts";
import { catalogGenerator } from "./catalog-record.ts";

const gen = catalogGenerator("request");
export const { record, describe, draft } = gen;

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli(gen);
