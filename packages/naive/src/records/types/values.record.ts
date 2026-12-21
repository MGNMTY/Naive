// Written by packages/naive/importers/record-type-modules.ts from the data model and values.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Values as Record } from "./records.d.ts";

/** What the business holds to and what it will not do (EE-283): the one home of will_not, which constraints.must_not and core.must_not each held; a strategy statement, gated */
export const Values = recordType<Record>()({
  id: "values",
  function: "strategy",
  data: "master",
  route: null,
  paths: ["instance/**/strategy/values.json"],
  schema: "values.schema.json",
});
export type Values = Record;
