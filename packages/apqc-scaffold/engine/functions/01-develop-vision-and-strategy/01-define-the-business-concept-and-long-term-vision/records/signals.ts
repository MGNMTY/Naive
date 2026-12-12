import { record, prop, undef, str, num, int, bool, date, datetime, enumOf, list, obj, ptr } from "../../../../model.ts"
import { source, sources, products, claims, anticipatedMoves, signalEntry, cell } from "./shared-types.ts"

// Record 1.1.1/signals. Owner: 1.1.1. merged.json owner status: decided.
// Versioned like the other catalog entities (approved by Torian, Dec 12, 2026, t865u): engine/catalog/signals/<company>/v<N>.json,
// written only by naive.catalog-writer. The signal projector no longer writes it.
export const schema = record({
  id: "1.1/signals",
  name: "Competitor signals",
  owner: "1.1",
  ownerStatus: "decided",
  route: undef("G26", "today competitors/<id>/signals.json; the new route is not named", "competitors/<id>/signals.json"),
  keyedBy: "competitor",
  properties: {
    "competitor": prop({ type: ptr("1.1/company"), writer: "naive.catalog-writer", none: false, note: "enumerated from the repo schema competitor-signals.schema.json; merged.json has *" }),
    "first_seen": prop({ type: datetime(), writer: "naive.catalog-writer", none: false }),
    "last_seen": prop({ type: datetime(), writer: "naive.catalog-writer", none: false }),
    "rounds[]": prop({ type: list(signalEntry), writer: "naive.catalog-writer", none: true, note: "funding rounds of this company; moved here from landscape (T03 closed, Dec 12, 2026)" }),
    "funding[]": prop({ type: list(signalEntry), writer: "naive.catalog-writer", none: true }),
    "p_raise_90d": prop({ type: num(), writer: "naive.catalog-writer", none: true, note: "a forecast between 0 and 1" }),
    "launches[]": prop({ type: list(signalEntry), writer: "naive.catalog-writer", none: true }),
    "prices[]": prop({ type: list(signalEntry), writer: "naive.catalog-writer", none: true }),
    "hiring[]": prop({ type: list(signalEntry), writer: "naive.catalog-writer", none: true }),
  },
})
