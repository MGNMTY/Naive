import { record, prop, str, int, obj, vaultRef } from "../model.ts"

// Record venture/venture-profile (answer R4, Dec 12, 2026): the venture as a whole. The first record owned by "venture".
// One file at the venture root, venture/<tenant>/venture.json (reserved name), keyed by tenant alone.
// It replaces the pointer record platform/venture ("Venture (name, settings)", properties UNDEFINED P12).
// Each part names its single writer process; the writers sit in different L2 groups, which is why the record is the venture's.
// Add another venture-owned record only when a second function actually writes it.
export const schema = record({
  id: "venture/venture-profile",
  name: "Venture profile (tenant, venture root)",
  owner: "venture",
  ownerStatus: "decided",
  route: "venture.json",
  keyedBy: null,
  properties: {
    "name": prop({ type: str(), writer: "1.1.4.1", none: false, note: "the venture's name" }),
    "legal_entity": prop({ type: obj({ name: str(), jurisdiction: str(), form: str(), tax_id: vaultRef() }, ["form", "tax_id"]), writer: "1.2.5", none: true, note: "none while no entity exists yet; tax_id is sensitive: only a vault reference (conventions, decision 7c)" }),
    "industry": prop({ type: obj({ id: str(), version: int() }), writer: "1.1.1.2", none: false, note: "the industry pointer: a catalog industry id and the catalog version current when the venture named it; ids and a number only" }),
  },
})
