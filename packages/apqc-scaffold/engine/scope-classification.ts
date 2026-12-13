// Catalog vs tenant classification for the 1.1.1 scaffold. Design only.
//
// Decision (Torian, Dec 12, 2026): one shared catalog owned by Naive, where each real-world entity exists once.
// Each customer (tenant) has small tenant records that reference catalog ids and hold the customer-relative properties.
// The split test: a property goes in the tenant record if its value depends on which customer is asking. Otherwise it goes in the catalog.
//
// This file is the classification list. The checker compares the schemas and instances against it.
// Where the test cannot be applied from what is written down, the scope is UNDEFINED with a gap id (T01 to T07).
import { undef } from "./model.ts"
import type { RecordId, Scope, ScopeOrUndefined, Undefined } from "./model.ts"

export type Classified = { readonly scope: ScopeOrUndefined; readonly why: string }
const C = (why: string): Classified => ({ scope: "catalog", why })
const T = (why: string): Classified => ({ scope: "tenant", why })
const U = (gap: string, why: string): Classified => ({ scope: undef(gap, why), why })

export const classification: Readonly<Record<string, Readonly<Record<string, Classified>>>> = {
  // One catalog entity, company: the union of the old competitor and substitute catalog properties (D1/T08 settled).
  "1.1/company": {
    "id": C("decided by Torian: catalog"),
    "name": C("decided by Torian: catalog"),
    "domain": C("decided by Torian: catalog"),
    "last_checked": C("decided by Torian: catalog"),
    "products[]": C("decided by Torian: catalog"),
    "strategy.positioning": C("decided by Torian: catalog"),
    "strategy.go_to_market": C("decided by Torian: catalog"),
    "strategy.target_customer": C("decided by Torian: catalog"),
    "sources[]": C("decided by Torian: catalog"),
    "key_people[]": C("decided by Torian: catalog; names and titles only (answer 2)"),
  },
  // The tenant relationship record has no top-level properties: its properties sit inside relationships[] entries, all tenant.
  "1.1/company-relationship": {
    "relationships[].against": T("which of this tenant's products the company competes with or substitutes depends on the tenant"),
    "relationships[].role": T("the old kind: competitor or substitute depends on the tenant's offering (decided tenant)"),
    "relationships[].status": T("decided by Torian: tenant"),
    "relationships[].dropped_reason": T("decided by Torian: tenant"),
    "relationships[].claims[]": T("decided by Torian: tenant; verdicts against the tenant's own product"),
    "relationships[].strategy.target_customers[]": T("decided by Torian: tenant"),
    "relationships[].strategy.price_position": T("decided by Torian: tenant, relative to that tenant's tracked set"),
    "relationships[].anticipated_moves[]": T("approved by Torian: a judgment about this venture (expected moves and likely response to its product), so tenant; moved off the catalog from next_move"),
    "relationships[].against_company_product": T("which catalog product the company competes with depends on this tenant's product (answer 9)"),
    "relationships[].company_version_at_entry": T("which catalog version this tenant's entry was created against depends on when this tenant created it"),
  },
  "1.1/industry": {
    "id": C("identity of an industry; the same industry for every customer"),
    "rivalry": C("a fact about the industry, with public evidence"),
    "supplier_power": C("a fact about the industry, with public evidence"),
    "threat_of_substitutes": C("a fact about the industry, with public evidence"),
    "buyer_power": C("a fact about the industry, with public evidence"),
    "capital_intensity": C("a fact about the industry, with public evidence"),
    "time_to_revenue_days": C("a fact about the industry, with public evidence"),
    "clockspeed": C("a fact about the industry, with public evidence"),
    "threat_of_entrants": C("a fact about the industry, with public evidence"),
    "cost_of_error": C("failure severity of the industry's products (answer 3; IEC 61508, FDA classes); the same whoever asks"),
  },
  // T02 closed (Torian, Dec 12, 2026): each trend is a catalog entity; the venture holds a trend relationship that pins the catalog version.
  "1.1/trend": {
    "id": C("the trend slug; the same trend for every customer"),
    "category": C("which kind of trend it is, a public fact"),
    "text": C("the trend itself, a public fact"),
    "geography": C("where the trend holds; it varies by place, not by which customer asks"),
    "true_on": C("when the trend was true, a public fact"),
    "sources[]": C("public evidence"),
  },
  "1.1/trend-relationship": {
    "relevance": T("why the trend is relevant to this venture depends on the venture"),
    "impact": T("the impact judgment is about this venture"),
    "sources[]": T("the venture's sources for its own judgment"),
    "trend_version_at_entry": T("which catalog version this venture's relationship was created against depends on when this venture created it"),
  },
  // T03 closed: the landscape facts are per-company catalog facts on signals; the venture stores no landscape record.
  // T04 closed: each demographic segment is a catalog entity; the venture holds a targeted-segment relationship derived from its ICP.
  "1.1/demographic-segment": {
    "id": C("the segment slug; added as the catalog key"),
    "count": C("a count from a public dataset"),
    "query": C("the dataset query that defines the segment; the venture picks segments by its ICP in segment-relationship"),
    "dataset_id": C("a public dataset id"),
    "source": C("public source"),
    "date": C("the dataset date"),
  },
  "1.1/segment-relationship": {
    "icp": T("the ICP this targeting is derived from is this venture's"),
    "why_targeted": T("why this venture targets the segment depends on the venture"),
    "segment_version_at_entry": T("which catalog version this venture's relationship was created against depends on when this venture created it"),
  },
  "1.1/signals": {
    "competitor": C("pointer to the catalog competitor; the company is the same for every customer"),
    "first_seen": C("observations about one company, from public sources"),
    "last_seen": C("observations about one company, from public sources"),
    "rounds[]": C("funding rounds of one company; moved here from landscape (T03 closed)"),
    "funding[]": C("public facts about one company"),
    "p_raise_90d": C("a forecast about one company, the same whoever asks"),
    "launches[]": C("public facts about one company"),
    "prices[]": C("public facts about one company"),
    "hiring[]": C("public facts about one company"),
  },
  "1.1/comparison-dimensions": {
    "dimensions[]": T("the doc calls it a fixed per-venture set, proposed by 1.1.1.1 and approved by Torian; it depends on the customer"),
  },
  // Answer 4 (T07 closed): regulation is keyed by (industry, jurisdiction); a public fact, so catalog.
  "1.1/industry-regulation": {
    "id": C("<industry>--<jurisdiction>; the same for every customer"),
    "industry": C("the catalog industry"),
    "jurisdiction": C("a place, not a customer"),
    "regulation": C("how regulated the industry is in that place, a public fact"),
  },
  // Answer R4: the venture profile, owned by the venture, at the venture root. All parts depend on the venture, so tenant.
  "venture/venture-profile": {
    "name": T("the venture's name depends on the venture"),
    "legal_entity": T("the venture's legal entity depends on the venture"),
    "industry": T("which catalog industry (and version) the venture named depends on the venture"),
  },
  // Conventions, decision 12: failures of this venture's processes depend on the venture.
  "1.1/failures": {
    "failures[]": T("a failure of this venture's process run depends on the venture"),
  },
  "1.1/jurisdictions": {
    "jurisdictions[]": T("where this venture operates depends on the venture (answer 4)"),
  },
  // Answer 10 (T06 closed): the total market size is a public fact on the catalog market; the venture's numbers are tenant.
  "1.1/market": {
    "id": C("the market slug; the same for every customer"),
    "definition": C("what the market is, a public fact"),
    "total_market_size": C("total market size, from public sources"),
    "sources[]": C("public evidence"),
  },
  "1.1/market-analysis": {
    "segments[]": T("the segments follow the customer's ICP: they move when foundation/icp changes"),
    "serviceable_market": T("serviceable by this venture; it depends on the customer"),
    "obtainable_market": T("obtainable by this venture; it depends on the customer"),
    "market_version_at_entry": T("which catalog market version this analysis was created against depends on when this venture created it"),
  },
  "1.1/person": {},
}

// Records whose own scope is known although they have no classified property.
// person: the doc puts person records in the shared global company database, public and sourced.
export const recordScopeOverrides: Readonly<Record<string, { readonly scope: Scope; readonly why: string }>> = {
  "1.1/person": { scope: "catalog", why: "public, sourced person records in the shared global company database (doc, 1.1.1.1.N1)" },
  "1.1/company-relationship": { scope: "tenant", why: "one tenant record per company; it holds the tenant's roles and views, keyed by (tenant, companyId)" },
}

// A tenant record with no catalog properties of its own points at the catalog entity it is about.
// null = venture-wide with no catalog pointer: comparison-dimensions (answer 10, T05 closed) and jurisdictions (answer 4).
export const tenantPointsTo: Readonly<Record<string, RecordId | Undefined | null>> = {
  "1.1/comparison-dimensions": null,
  "1.1/jurisdictions": null,
  "1.1/failures": null,
  "venture/venture-profile": null,
  "1.1/market-analysis": "market.catalog" as RecordId,
  "1.1/company-relationship": "company.catalog" as RecordId,
  "1.1/trend-relationship": "trend.catalog" as RecordId,
  "1.1/segment-relationship": "demographic-segment.catalog" as RecordId,   // a stored record id, cast like in splitByScope
}

// Settled (Torian, Dec 12, 2026): competitor and substitute are roles, not entity types. One catalog entity, company (D1/T08 closed).

// Settled (Torian, Dec 12, 2026, t862u): T02 trends, T03 landscape and T04 demographic segments follow the company pattern.
// T02: trend is a versioned catalog entity; trend-relationship is the venture's judgment. T03: landscape is a derived view, not a stored record;
// its facts (rounds, launches, first_seen, last_seen) are on signals.catalog, keyed by company. T04: demographic-segment is a versioned catalog entity;
// segment-relationship is the venture's targeted-segment relationship.
