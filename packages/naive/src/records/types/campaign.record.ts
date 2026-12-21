// Written by packages/naive/importers/record-type-modules.ts from the data model and campaign.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Campaign as Record } from "./records.d.ts";

/** One promotion, launch, trade program or run of outreach: what it offers, who it goes to, which channels carry it, when it runs and what came back. A person activates it, because a campaign speaks in public and usually spends money. */
export const Campaign = recordType<Record>()({
  id: "campaign",
  function: "marketing-and-sales",
  data: "transactional",
  route: "marketing/campaigns",
  paths: ["instance/**/marketing/campaigns/*.json"],
  schema: "campaign.schema.json",
});
export type Campaign = Record;
