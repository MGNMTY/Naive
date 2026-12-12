// Baseline definition. Design only.
//
// Baseline (Torian, Dec 12, 2026): a process's complete, approved set of essential records at a point in time.
// Baselines are versioned (baseline 1, 2, ...), and feedback reads an earlier baseline.
// Each baseline has one or two standard reports that read only from that baseline's records.
// Custom reports, asked of the customer's harness, are not defined by us.
import type { Undefined } from "../model.ts"

export type EssentialRecord = {
  readonly record: string            // stored record id, or a logical record name when it has no stored record yet
  readonly why: string
}
export type UndecidedRecord = {
  readonly record: string
  readonly essential: Undefined      // not decided whether it is essential, or it has no stored record yet
}
export type BaselineDefinition = {
  readonly process: string           // "1.1.1"
  readonly version: number           // baseline 1, 2, ...
  readonly essential: readonly EssentialRecord[]
  readonly undecided: readonly UndecidedRecord[]
  readonly notEssential: readonly EssentialRecord[]
  readonly completeRule: "complete = every essential record exists and is approved"
  readonly standardReports: readonly string[]   // report skill ids, one or two
}

export const baseline111: BaselineDefinition = {
  process: "1.1.1",
  version: 1,
  essential: [
    { record: "company.catalog", why: "the public facts of each company; the assessment is about these companies" },
    { record: "company-relationship.tenant", why: "which companies this tenant tracks, in which role (competitor or substitute) against which of its products, and how it sees them" },
    { record: "comparison-dimensions.tenant", why: "the tenant's approved comparison set; claims are judged against it" },
    { record: "venture-profile.tenant", why: "the venture profile at the venture root: its industry pointer pins the catalog industry version (answers 11, R4)" },
    { record: "industry.catalog", why: "the industry anatomy cells of the venture's industry, written only by naive.catalog-writer (answer 11)" },
    { record: "jurisdictions.tenant", why: "where the venture operates; with the industry it selects the regulation records (answer 4)" },
    { record: "industry-regulation.catalog", why: "how regulated the venture's industry is in each of its jurisdictions (answer 4)" },
    { record: "market-analysis.tenant", why: "the venture's serviceable and obtainable market and segments (answer 1: essential; B01 closed)" },
    { record: "market.catalog", why: "the total market size of each market the venture's market analysis pins (answer 10)" },
    { record: "trend-relationship.tenant", why: "which trends matter to this tenant and its impact judgment (B02 closed, approved by Torian Dec 12, 2026)" },
    { record: "trend.catalog", why: "the public facts of the trends the tenant's trend relationships pin, as company.catalog is for companies" },
    { record: "segment-relationship.tenant", why: "which demographic segments this tenant targets, derived from its ICP (B04 closed, approved by Torian Dec 12, 2026)" },
    { record: "demographic-segment.catalog", why: "the public dataset facts of the segments the tenant's segment relationships pin, as company.catalog is for companies" },
    { record: "signals.catalog", why: "the landscape facts (rounds, launches, first_seen, last_seen) of each company this tenant tracks (B06 closed, approved by Torian Dec 12, 2026)" },
  ],
  undecided: [],
  notEssential: [
    { record: "person.catalog", why: "people stay out of the baseline for now; the catalog company's key_people carries names (answer 2; B05 closed)" },
    { record: "landscape", why: "not a stored record since T03 closed: the landscape is a derived view the report skill computes over the companies acme tracks" },
  ],
  completeRule: "complete = every essential record exists and is approved",
  standardReports: ["competitor-landscape"],
}

export const baselines: readonly BaselineDefinition[] = [baseline111]
