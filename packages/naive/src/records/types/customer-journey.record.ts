// Written by packages/naive/importers/record-type-modules.ts from the data model and customer-journey.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { CustomerJourney as Record } from "./records.d.ts";

/** How one kind of buyer moves from first hearing of the business to being a customer: the stages, what the person is trying to do at each, the page or person they meet, and the record that would show someone reached it. It names where the path breaks and the one change proposed. */
export const CustomerJourney = recordType<Record>()({
  id: "customer-journey",
  function: "marketing-and-sales",
  data: "master",
  route: "marketing/customer-journeys",
  paths: ["instance/**/marketing/customer-journeys/*.json"],
  schema: "customer-journey.schema.json",
});
export type CustomerJourney = Record;
