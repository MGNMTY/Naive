// Written by packages/naive/importers/record-type-modules.ts from the data model and marketing-message.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { MarketingMessage as Record } from "./records.d.ts";

/** One element of the words a public page shows (EE-216): the tagline, a headline, the value proposition, a call to action with where it leads, a proof point, an objection answered, the contact line. Each element is its own record and cites the records its words come from, so a person approves the text element by element before any page is built, and the gap report says which element is missing and which upstream record a draft would come from (naive copy gaps). Owned by the marketing and sales function; the agent's write is held as a draft under public-commitment until a person accepts it. Route marketing/message/[id] */
export const MarketingMessage = recordType<Record>()({
  id: "marketing-message",
  function: "marketing-and-sales",
  data: "master",
  route: null,
  paths: ["instance/**/marketing/message/*.json"],
  schema: "marketing-message.schema.json",
});
export type MarketingMessage = Record;
