// Written by packages/naive/importers/record-type-modules.ts from the data model and marketing-design-system.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { MarketingDesignSystem as Record } from "./records.d.ts";

/** The design system in the marketing package: the ethos read from the strategy brief and every brand choice with why and the records it rests on (mission, ICP profiles, market, founders), inherited through marketing/design-system/inputs. The values stay in marketing/brand.json */
export const MarketingDesignSystem = recordType<Record>()({
  id: "marketing-design-system",
  function: "marketing-and-sales",
  data: "master",
  route: null,
  paths: ["instance/**/marketing/design-system.json"],
  schema: "marketing-design-system.schema.json",
});
export type MarketingDesignSystem = Record;
