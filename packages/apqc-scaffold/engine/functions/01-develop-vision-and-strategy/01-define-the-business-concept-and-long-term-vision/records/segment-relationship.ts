import { record, prop, str, int, ptr } from "../../../../model.ts"

// Record 1.1.1/segment-relationship: the venture's targeted-segment relationship, derived from its ICP (T04 closed).
// One file per segment: venture/<tenant>/strategy/business-concept/segments/<segment-slug>.json.
// Keyed by (tenant, segmentId); segmentId points at the catalog segment. The record is the relationship entry:
//   icp (pointer to the ICP the targeting follows), why_targeted, segment_version_at_entry.
// Writer: 1.1.1.9 Analyze demographics, which wrote segments before.
export const schema = record({
  id: "1.1/segment-relationship",
  name: "Targeted segment relationship (tenant)",
  owner: "1.1",
  ownerStatus: "proposed",
  route: "strategy/business-concept/segments/[segment]",
  keyedBy: null,
  properties: {
    "icp": prop({ type: ptr("3.1/icp"), writer: "1.1.1.9", none: false, note: "the ICP this targeting is derived from, written by 3.1.1.2" }),
    "why_targeted": prop({ type: str(), writer: "1.1.1.9", none: true, note: "why this venture targets the segment" }),
    "segment_version_at_entry": prop({ type: int(), writer: "1.1.1.9", none: false, note: "the catalog segment version (N of v<N>.json) current when the relationship was created; only a number" }),
  },
})
