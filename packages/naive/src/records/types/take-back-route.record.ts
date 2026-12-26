// Written by packages/naive/importers/record-type-modules.ts from the data model and take-back-route.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { TakeBackRoute as Record } from "./records.d.ts";

/** One way by which things at the end of their use are taken back: a maker's or a shop's scheme, a recycler, a public collection point, or a center the business runs itself. It holds what the route takes, what it pays or charges, what it asks for first, how each thing is judged there and who takes it on. An item that went by the route is on its own record, which names the route. */
export const TakeBackRoute = recordType<Record>()({
  id: "take-back-route",
  function: "assets",
  data: "master",
  route: "assets/take-back-routes",
  paths: ["instance/**/assets/take-back-routes/*.json"],
  schema: "take-back-route.schema.json",
  sourceRole: "of-record",
});
export type TakeBackRoute = Record;
