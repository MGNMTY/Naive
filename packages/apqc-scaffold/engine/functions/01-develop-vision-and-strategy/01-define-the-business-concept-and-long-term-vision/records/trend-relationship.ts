import { record, prop, str, int, enumOf } from "../../../../model.ts"
import { sources } from "./shared-types.ts"

// Record 1.1.1/trend-relationship: the venture's relationship to one catalog trend (T02 closed, Dec 12, 2026).
// One file per trend, like companies/: venture/<tenant>/strategy/business-concept/trends/<trend-slug>.json.
// Keyed by (tenant, trendId); trendId points at the catalog trend. The record is the relationship entry:
//   relevance        why the trend is relevant to this venture, or the geography that makes it relevant
//   impact           this venture's judgment of the trend's impact on it
//   sources[]        the venture's sources for its judgment
//   trend_version_at_entry   the catalog trend version current when the relationship was created (a number only)
// Writer: the activity that wrote that trend's category before, read from the pinned catalog trend version:
//   economic 1.1.1.4, political-regulatory 1.1.1.5, environmental 1.1.1.6, social-cultural 1.1.1.7, technology 1.1.1.8.
export const TREND_CATEGORIES = ["economic", "political-regulatory", "environmental", "social-cultural", "technology"] as const
export type TrendCategory = (typeof TREND_CATEGORIES)[number]
export const TREND_WRITER_BY_CATEGORY = {
  byCategory: { "economic": "1.1.1.4", "political-regulatory": "1.1.1.5", "environmental": "1.1.1.6", "social-cultural": "1.1.1.7", "technology": "1.1.1.8" },
} as const

export const schema = record({
  id: "1.1/trend-relationship",
  name: "Trend relationship (tenant)",
  owner: "1.1",
  ownerStatus: "proposed",
  route: "strategy/business-concept/trends/[trend]",
  keyedBy: null,
  properties: {
    "relevance": prop({ type: str(), writer: TREND_WRITER_BY_CATEGORY, none: false, note: "why the trend is relevant to this venture, or the geography that makes it relevant" }),
    "impact": prop({ type: enumOf(["positive", "neutral", "negative"]), writer: TREND_WRITER_BY_CATEGORY, none: true, note: "this venture's judgment of the trend's impact on it; the scale is a proposal" }),
    "sources[]": prop({ type: sources, writer: TREND_WRITER_BY_CATEGORY, none: true }),
    "trend_version_at_entry": prop({ type: int(), writer: TREND_WRITER_BY_CATEGORY, none: false, note: "the catalog trend version (N of v<N>.json) current when the relationship was created; only a number" }),
  },
})
