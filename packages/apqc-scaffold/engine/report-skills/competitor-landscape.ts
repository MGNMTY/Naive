// Report skill contract: competitor landscape. Design only.
//
// A report is a skill: instructions served to the customer's harness through Naive's MCP, telling it how to render
// a document from records. Skills are shared, not per tenant, so they live in the engine, not in the customer tree.
// The contract is minimal: what it reads, the sections it must cover, and that it renders only approved records.
// Format and presentation are a suggestion, never a mandate. The format is UNDEFINED for now.
import { undef } from "../model.ts"
import type { Undefined } from "../model.ts"

export type ReportRead = {
  readonly record: string                 // stored record id: "<slug>.catalog" or "<slug>.tenant"
  readonly fields: readonly string[] | "*" // "*" = every field of that stored record
}
export type ReportSkill = {
  readonly id: string
  readonly owner: string                  // the L2 process group that owns the report: reports stay owned by their L2 group (Dec 12, 2026)
  readonly name: string
  readonly reads: readonly ReportRead[]
  readonly sections: readonly string[]
  readonly approvedOnly: true             // renders only approved records
  readonly formatSuggestion: string | Undefined
  readonly standard?: true                // a standard report of a baseline
  readonly baseline?: string              // the process whose baseline it reports, e.g. "1.1.1"
  readonly rendersFrom?: "baseline-pins"  // standard reports render catalog records from the versions pinned in the baseline manifest
}

export const reportSkill: ReportSkill = {
  id: "competitor-landscape",
  owner: "1.1",
  name: "Competitor landscape",
  reads: [
    { record: "company-relationship.tenant", fields: ["relationships[].against", "relationships[].role", "relationships[].status", "relationships[].dropped_reason", "relationships[].claims[]", "relationships[].strategy.price_position", "relationships[].strategy.target_customers[]", "relationships[].anticipated_moves[]"] },
    { record: "company.catalog", fields: ["name", "domain", "products[]", "strategy.positioning", "strategy.go_to_market", "strategy.target_customer", "last_checked"] },
    { record: "comparison-dimensions.tenant", fields: ["dimensions[]"] },
    { record: "signals.catalog", fields: ["competitor", "rounds[]", "launches[]", "first_seen", "last_seen"] },
  ],
  // The landscape is a derived view (T03 closed): there is no stored landscape record. The skill builds it from the companies
  // the tenant tracks (company-relationship.tenant) and their catalog facts, including the landscape facts on signals.catalog
  // (rounds, launches, first_seen, last_seen), which is in baseline 1.1.1 since B06 closed, so C10 allows this read.
  sections: [
    "the landscape: a derived view over the companies the tenant tracks, and which are competitors or substitutes",
    "each company's public profile from the catalog",
    "the tenant's comparison against its own offering",
    "changes since the last check",
  ],
  approvedOnly: true,
  standard: true,
  baseline: "1.1.1",
  rendersFrom: "baseline-pins",   // catalog records are read at the versions pinned in baselines/v<N>.json, never "latest"
  formatSuggestion: undef("F01", "the document format is a suggestion and is not decided; PDF is a likely default, and it depends on what is presented"),
}
