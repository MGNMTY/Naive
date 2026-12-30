# Marketing and sales: the processes of 3.1 Understand markets, customers, and capabilities

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 3.1.1 Perform customer and market intelligence analysis (APQC 10106)

Definition: Finds out who buys in each market the business sells into, how they behave, how the markets move and how the business's offerings stand against competing ones. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 3.1.1.1 Conduct customer and market research | market studies, one per research question; the buyer behaviour model (3.1.1.1.1, 3.1.1.1.2) is a finding of a study |
| 3.1.1.2 Identify market segments | segments, and the computed market share gain or loss (3.1.1.2.1) |
| 3.1.1.3 Analyze market and industry trends | market and industry trends as cells of the market anatomy |
| 3.1.1.4 Analyze competing organizations, competitive/substitute products/services | the competitive analysis as a market study, and a request to Strategy to add a competitor it finds (1.1 owns competitor) |
| 3.1.1.5 Evaluate existing products/services | the position of the existing products as a market study |
| 3.1.1.6 Assess internal and external business environment | the business environment as cells of the market anatomy |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the customer stakeholder profile is approved, or a study's review date falls due |
| End state | every market the business sells into has a market anatomy with sourced cells, and every segment a definition a buyer can be placed by |
| Primary output | market-anatomy |
| Outputs | market-anatomy (Stored); market-study (Stored); segment (Stored); ranking (Stored); market-share (Computed); request: add competitor (Request) |
| Inputs | stakeholder-profile (boundary); market-analysis (boundary); industry-anatomy (boundary); competitor (boundary); product (boundary); validation-interview (boundary); sales-order (function) |
| Controls | publication policy (venture, person-only): sources must be public; consent: no personal data beyond what consent allows |
| Mechanisms | marketing and sales agent (generate, judge); code (store, compute, compile); founder (decide, person store, contact) |
| Measures | share of anatomy cells known or estimated with a source; days since the last study per market |
| Done conditions | every cell has a status and, unless unknown, a source [code: schema decode]; every segment names its basis and definition [code: schema decode]; the founder accepted the segments [person: signed act] |

APQC note (verbatim): "Gathering intelligence on the market and customers. Closely examine the inherent attributes and collective behavior of the various market and customer segments. Track trends in the market. Determine what drives the customers to make purchasing decisions in order to identify opportunities in the market."

### 3.1.2 Evaluate and prioritize market opportunities (APQC 10107)

Definition: Sizes each segment, decides which to pursue in light of the business's capabilities and strategy, and tests the chosen ones with buyers before full commitment. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 3.1.2.1 Quantify market opportunities | size and first-sale value on each segment, and the computed opportunity value |
| 3.1.2.2 Determine target segments | target segments, including under-served and saturated ones (3.1.2.2.1), as priority on each segment |
| 3.1.2.3 Prioritize opportunities consistent with capabilities and overall business strategy | the ranking against capabilities and strategy (priority primary, secondary or out of scope; a person's act) |
| 3.1.2.4 Validate opportunities | validation tests as market studies; confirming capabilities reads Products' capability record (3.1.2.4.2) |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a segment is added or its size changes, or Strategy's goals change |
| End state | every segment has a priority the founder accepted, and every primary segment cites a validating study |
| Primary output | segment |
| Outputs | segment (Stored); market-study (Stored); ranking (Stored); opportunity-value (Computed) |
| Inputs | segment (own); market-study (own); market-anatomy (own); goal (boundary); long-term-strategy (boundary); constraints (boundary); product-capability (boundary); product-market-fit (computed) |
| Controls | decision rights (venture) |
| Mechanisms | marketing and sales agent (generate, judge); code (store, compute, compile); founder (decide, person store, contact) |
| Measures | primary segments validated by a study; segments with a counted size |
| Done conditions | every primary segment cites a validating study [code: reference check]; the founder accepted the priorities [person: signed act] |

APQC note (verbatim): "Appraising market opportunities by quantifying and subjecting them to prioritization, as well as validation tests. Closely examine the market opportunities that have been identified by Perform customer and market intelligence analysis [10106]. Triangulate those opportunities to capitalize by finding a fit between identified opportunities and the composite of organizational capabilities and business strategy."
