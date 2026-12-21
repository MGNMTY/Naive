// Written by packages/naive/importers/record-type-modules.ts from the data model and request.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Request as Record } from "./records.d.ts";

/** One request from an element for a record type another element owns (B8, EE-345): what it wants, what about, and who raised it. Any element writes one, so its owner is the venture; the owner of the record it wants answers it (not built) */
export const Request = recordType<Record>()({
  id: "request",
  function: null,
  data: "transactional",
  route: "operations/requests",
  paths: ["instance/**/operations/requests/*.json"],
  schema: "request.schema.json",
});
export type Request = Record;
