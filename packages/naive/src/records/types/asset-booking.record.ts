// Written by packages/naive/importers/record-type-modules.ts from the data model and asset-booking.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { AssetBooking as Record } from "./records.d.ts";

/** One stretch of time in which one machine or one place is set aside for one use: which it is, from when to when, how often it comes back, who asked, what it clashed with and who gave way, and when it was really used. The people who work in that time are on the shift schedule. The job done in it is a work order or a production order. */
export const AssetBooking = recordType<Record>()({
  id: "asset-booking",
  function: "assets",
  data: "transactional",
  route: "assets/bookings",
  paths: ["instance/**/assets/bookings/*.json"],
  schema: "asset-booking.schema.json",
  sourceRole: "of-record",
});
export type AssetBooking = Record;
