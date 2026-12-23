// Written by packages/naive/importers/record-type-modules.ts from the data model and interaction.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Interaction as Record } from "./records.d.ts";

/** One dated exchange between the business and someone outside it: a call, a visit, an email, a post or a mention. It is appended once and never moved, and the pipeline, campaign and coverage counts are read from the interactions rather than stored. */
export const Interaction = recordType<Record>()({
  id: "interaction",
  function: "marketing-and-sales",
  data: "transactional",
  route: "customers/interactions",
  paths: ["instance/**/customers/interactions/*.json"],
  schema: "interaction.schema.json",
  needs: {"lookups":[{"by":["direction","channel"],"newestBy":"happened_at","personal":false}]},
});
export type Interaction = Record;
