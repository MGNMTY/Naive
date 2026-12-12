import type { RecordSchema, StoredSchema } from "../../../../model.ts"
import { splitByScope } from "../../../../model.ts"
import { classification, recordScopeOverrides, tenantPointsTo } from "../../../../scope-classification.ts"
import { schema as s_company } from "./company.ts"
import { schema as s_company_relationship, relationships } from "./company-relationship.ts"
import { schema as s_industry } from "./industry.ts"
import { schema as s_trend } from "./trend.ts"
import { schema as s_trend_relationship } from "./trend-relationship.ts"
import { schema as s_segment_relationship } from "./segment-relationship.ts"
import { schema as s_signals } from "./signals.ts"
import { schema as s_comparison_dimensions } from "./comparison-dimensions.ts"
import { schema as s_market_analysis } from "./market-analysis.ts"
import { schema as s_market } from "./market.ts"
import { schema as s_industry_regulation } from "./industry-regulation.ts"
import { schema as s_venture_profile } from "../../../../venture-records/venture-profile.ts"
import { schema as s_jurisdictions } from "./jurisdictions.ts"
import { schema as s_demographic_segment } from "./demographic-segment.ts"
import { schema as s_person } from "./person.ts"
import { schema as s_failures } from "./failures.ts"

// Records owned by L2 1.1 (business-concept), and venture-profile, owned by the venture (answer R1, Dec 12, 2026).
// These are the LOGICAL records: properties, types and one writer each. They are unchanged by the catalog/tenant split.
export const schemas = [s_company, s_company_relationship, s_industry, s_trend, s_trend_relationship, s_demographic_segment, s_segment_relationship, s_signals, s_comparison_dimensions, s_market, s_market_analysis, s_industry_regulation, s_jurisdictions, s_venture_profile, s_person, s_failures] as const satisfies readonly RecordSchema[]

// The STORED records: each logical record split into a catalog part and a tenant part by scope-classification.ts.
// A property whose scope is UNDEFINED is in neither part.
export const stored: readonly StoredSchema[] = schemas.flatMap((s) =>
  splitByScope(
    s,
    (rid, name) => classification[rid]?.[name]?.scope,
    (rid) => recordScopeOverrides[rid]?.scope,
    (rid) => tenantPointsTo[rid],
  ),
).map((st): StoredSchema =>
  // The company relationship carries its role-keyed entries. They are all tenant: a role depends on the tenant's product.
  st.logical === "1.1/company-relationship" ? { ...st, entrySpec: relationships } : st,
)
