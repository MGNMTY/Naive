import { record, prop, undef, str, num, int, bool, date, datetime, enumOf, list, obj, ptr } from "../../../../model.ts"
import { source, sources, products, claims, anticipatedMoves, signalEntry, cell } from "./shared-types.ts"

// Record 1.1/person. Owned by L2 1.1 because its only writer, 1.1.1.1.N1, is in 1.1 (rule R1: every record has an owner; judgment call, Dec 12, 2026).
export const schema = record({
  id: "1.1/person",
  name: "Person (key people)",
  owner: "1.1",
  ownerStatus: "decided",
  route: undef("G42", "the route in the shared global company database is not named"),
  keyedBy: undef("G42", "the key of a person record is not named"),
  propertiesUndefined: undef("P05", "merged.json lists no property of person and the doc says only: public, sourced person records"),
  properties: {
  },
})
