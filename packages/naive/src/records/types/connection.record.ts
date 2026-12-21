// Written by packages/naive/importers/record-type-modules.ts from the data model and connection.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Connection as Record } from "./records.d.ts";

/** One outside system a venture connects, under the thesis's eight-point connection contract: authoritative records and fields as source map rules, sync direction, scoped reads and writes, signed events, the external id with provenance and last-synced time, actions with their approval class, idempotency and reconciliation, and the exit plan, plus what goes stale, blocks or degrades when it fails. Owned by the it function. It says what is allowed and authoritative; the app's connectors act (lead agents design, build plan item 7) */
export const Connection = recordType<Record>()({
  id: "connection",
  function: "it",
  data: "master",
  route: null,
  paths: ["instance/**/it/connections/*.json"],
  schema: "connection.schema.json",
});
export type Connection = Record;
