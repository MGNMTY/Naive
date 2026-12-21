// Written by packages/naive/importers/record-type-modules.ts from the data model and exit.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Exit as Record } from "./records.d.ts";

/** Exit paths kept open and sale values to model; payouts computed by payouts.ts */
export const Exit = recordType<Record>()({
  id: "exit",
  function: "finance",
  data: "master",
  route: null,
  paths: ["instance/**/governance/exit.json"],
  schema: "exit.schema.json",
});
export type Exit = Record;
