// Written by packages/naive/importers/record-type-modules.ts from the data model and channel.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Channel as Record } from "./records.d.ts";

/** One way the business reaches people: a search listing, an email list, an event series, a reseller, a marketplace. It says who it reaches, who owns it, what it costs and what is counted on it, so channels are chosen on evidence instead of habit. */
export const Channel = recordType<Record>()({
  id: "channel",
  function: "marketing-and-sales",
  data: "master",
  route: "marketing/channels",
  paths: ["instance/**/marketing/channels/*.json"],
  schema: "channel.schema.json",
});
export type Channel = Record;
