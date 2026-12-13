import { record, prop, undef, str, enumOf, list, ptr, byRole, ROLES } from "../../../../model.ts"
import type { EntrySpec } from "../../../../model.ts"
import { claims, anticipatedMoves } from "./shared-types.ts"
import { int } from "../../../../model.ts"

// Record 1.1.1/company-relationship: ONE tenant record per company (decision of Dec 12, 2026; settles D1/T08).
// Stored at venture/<tenant>/strategy/business-concept/companies/<company-slug>.json.
// Keyed by (tenant, companyId); companyId points at the catalog company.
// relationships[]: one entry per tenant product, keyed by (product, company). Each entry has:
//   against  pointer to the tenant's product list (2.1.1/product-portfolio, the target claims[].against already used)
//   role     competitor | substitute (the old kind; "neither" is dropped: an untracked company simply has no entry)
//   the tenant-relative properties: status, dropped_reason, claims[], strategy.target_customers[], strategy.price_position
// There are no substitute-only tenant properties: the old substitute record had the same tenant properties as competitor.
//   company_version_at_entry  the catalog company version current when the entry was created (snapshot design)
//   each claim carries judged_against_company_version, the catalog company version the claim was judged against
// Writer by role: 1.1.1.1 writes competitor-role entries, 1.1.1.3 writes substitute-role entries.
const ROLE_WRITER = byRole("1.1.1.1", "1.1.1.3")

export const relationships: EntrySpec = {
  name: "relationships[]",
  keyedBy: ["against", "company"],
  roleField: "role",
  roles: ROLES,
  againstTarget: "2.1/product-portfolio",
  properties: {
    "against": prop({ type: ptr("2.1/product-portfolio"), writer: ROLE_WRITER, none: false, note: "the tenant product this relationship is about; key part (product, company)" }),
    "role": prop({ type: enumOf(["competitor", "substitute"]), writer: ROLE_WRITER, none: false, note: "the old kind. Written when the entry is created; the entry's role picks the writer of every cell in it" }),
    "status": prop({ type: enumOf(["tracked", "dropped"]), writer: ROLE_WRITER, none: false, note: "tracked or dropped. Not the repo's document status" }),
    "dropped_reason": prop({ type: str(), writer: ROLE_WRITER, none: true, note: "none when tracked" }),
    "claims[]": prop({ type: claims, writer: ROLE_WRITER, none: true, note: "strengths and weaknesses against the approved comparison dimensions" }),
    "strategy.target_customers[]": prop({ type: list(ptr(undef("G04", "pointer type is not decided; defined when 1.1.1.9 is reached", "1.1/demographic-segment"))), writer: ROLE_WRITER, none: true }),
    "strategy.price_position": prop({ type: enumOf(["premium", "mid", "low"]), writer: ROLE_WRITER, none: true, note: "relative to that tenant's tracked set" }),
    "anticipated_moves[]": prop({ type: anticipatedMoves, writer: "1.1.1.2", none: true, note: "anticipated moves: the company's expected next strategic moves, and how it is likely to respond to this venture's product (Porter's four corners). Judgments about this venture, so tenant. Written by 1.1.1.2 Analyze and evaluate competition, whatever the entry's role. Each item pins judged_against_company_version" }),
    "against_company_product": prop({ type: str(), writer: ROLE_WRITER, none: true, note: "optional (answer 9): the id of the competing product in the catalog company; must exist in the pinned company version (C22)" }),
    "company_version_at_entry": prop({ type: int(), writer: ROLE_WRITER, none: false, note: "the catalog company version (N of v<N>.json) that was current when this entry was created; only a number, never catalog fields" }),
  },
}

export const schema = record({
  id: "1.1/company-relationship",
  name: "Company relationship (tenant): roles per tenant product",
  owner: "1.1",
  ownerStatus: "decided",
  route: "strategy/business-concept/companies/[company]",
  keyedBy: null,
  properties: {},   // every tenant property sits inside a relationships[] entry
})
