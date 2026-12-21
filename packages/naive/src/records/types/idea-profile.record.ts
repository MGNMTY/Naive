// Written by packages/naive/importers/record-type-modules.ts from the data model and idea-profile.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { IdeaProfile as Record } from "./records.d.ts";

/** What a conversation-first onboarding read out of a person's own words about one idea of theirs (EE-279), beside the idea at people/<person-id>/ideas/<id>.profile.json: ten slots, each with its value, how sure the reading is, whether the person or the model put it there, whether the person confirmed it, and the words it came from. Only a person confirms a slot, and no write path enforces that yet. The slots seed the business's own records when a person runs naive capture resolve */
export const IdeaProfile = recordType<Record>()({
  id: "idea-profile",
  function: "strategy",
  data: "transactional",
  route: null,
  paths: ["instance/people/*/ideas/*.profile.json"],
  schema: "idea-profile.schema.json",
});
export type IdeaProfile = Record;
