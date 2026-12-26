# Marketing and sales: the processes of 3.4 Develop sales strategy

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 3.4.1 Develop sales forecast (APQC 10129)

Definition: Computes what the business expects to sell in the period, from order history, the qualified pipeline and planned promotions. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 3.4.1.1 Gather current and historic order information | order history, read from sales orders (no record) |
| 3.4.1.2 Analyze sales trends and patterns | computed sales trends and patterns |
| 3.4.1.3 Generate sales forecast | the computed forecast: qualified opportunities weighted by stage, plus the run rate |
| 3.4.1.4 Analyze historical and planned promotions and events | computed effect of past and planned campaigns |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a period begins, or the pipeline changes past a line |
| End state | a forecast computed for the period, each figure citing the opportunities and orders it counts |
| Primary output | sales-forecast |
| Outputs | sales-forecast (Computed) |
| Inputs | opportunity (function); sales-order (function); campaign (function); segment (function); goal (boundary) |
| Controls | forecast qualification rule: only opportunities whose buyer, criteria and pain are known |
| Mechanisms | code (store, compute, compile) |
| Measures | forecast against actual by period |
| Done conditions | only qualified opportunities enter [code: rule]; every figure cites records [code: derivation] |

APQC note (verbatim): "Developing a sales forecast for the organization's portfolio of offerings, bearing in mind the effect of promotional events, and fine-tuning these in the context of the new forecast. Estimate the future demand for the organization's products/services by analyzing historical information and any promotional activity."

### 3.4.2 Develop sales partner/alliance relationships (APQC 10130)

Definition: Finds, selects and agrees terms with sales partners and alliances, sets trade programs, and plans the sale to major customers. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 3.4.2.1 Identify alliance opportunities | partner relationships proposed (role partner) |
| 3.4.2.2 Design alliance programs and methods for selecting and managing relationships | the alliance program (what the business offers and asks), as a decision |
| 3.4.2.3 Select alliances | selection: partner relationships accepted (a person's act) |
| 3.4.2.4 Develop customer trade strategy and customer objectives/targets | trade strategy and targets on each trade customer's account |
| 3.4.2.5 Define trade programs and funding options | trade programs as campaigns of kind trade-program |
| 3.4.2.6 Conduct planning activities for major trade customers | plans for major trade customers on their accounts |
| 3.4.2.7 Develop partner and alliance management strategies | the partner management strategy, as part of the alliance program decision |
| 3.4.2.8 Establish partner and alliance management goals | partner goals as targets on each partner agreement |
| 3.4.2.9 Establish partner and alliance agreements | partner agreements, signed by a person |
| 3.4.2.10 Develop promotional and category management calendars (trade marketing calendars) | the trade marketing calendar, compiled from campaigns |
| 3.4.2.11 Create strategic and tactical sales plans by customer | sales plans by customer on each customer account |
| 3.4.2.12 Communicate planning information to customer teams | planning information to customer teams, as the compiled account plan (no record) |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a partner channel is selected, or a major customer is named |
| End state | every selected partner has an accepted relationship and a signed agreement, and every major customer an account plan |
| Primary output | partner-agreement |
| Outputs | partner-agreement (Stored); relationship (Stored); customer-account (Stored); campaign (Stored); decision-record (Stored); meeting (Stored); interaction (Stored); decision: alliance program (Decision); trade calendar (Compiled) |
| Inputs | channel (function); segment (function); relationship (venture); product (boundary); competitor (boundary); obligation (boundary); risk (boundary); budget (boundary); partner (boundary); customer (function); sales-order (function); contract (boundary) |
| Controls | publication policy (venture, person-only): what each side may say; decision class legal-or-terms |
| Mechanisms | marketing and sales agent (generate, judge); founder (decide, person store, contact) |
| Measures | selected partners with a signed agreement; major customers with an account plan |
| Done conditions | every agreement names a partner relationship [code: reference check]; every agreement was signed by a person [person: signed act] |

APQC note (verbatim): "Cultivating an alliance of partners by identifying, analyzing, negotiating, and managing partnerships with other economic agents."

### 3.4.3 Establish overall sales budgets (APQC 10131)

Definition: Computes what the sales effort will bring in and cost, and asks Finance for the sales budget line. Finance owns the budget. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 3.4.3.1 Calculate product market share | computed market share per product |
| 3.4.3.2 Calculate product revenue | computed product revenue |
| 3.4.3.3 Determine variable costs | computed variable costs |
| 3.4.3.4 Determine overhead and fixed costs | computed overhead and fixed costs |
| 3.4.3.5 Calculate net profit | computed net profit |
| 3.4.3.6 Create budget | the budget proposal, and a request to Finance for the sales budget line |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the forecast is computed, or Finance opens a budget period |
| End state | a computed sales budget proposal and a request to Finance |
| Primary output | sales-budget-proposal |
| Outputs | request (Stored); sales-budget-proposal (Computed); request: sales budget line (Request) |
| Inputs | sales-order (function); product (boundary); budget (boundary); sales-forecast (computed); market-share (computed); money-summary (computed) |
| Controls | decision class spend-money |
| Mechanisms | code (store, compute, compile); marketing and sales agent (generate, judge); founder (decide, person store, contact) |
| Measures | proposal against actual |
| Done conditions | the proposal's lines sum to its total [code: invariant]; the request to Finance exists [code: request node exists] |

APQC note (verbatim): "Setting up a financial plan for the sales function. Calculate the estimated sales revenue and costs, which helps in calculating the overall net profit. Create a sound plan for resource outlay by comparing the forecast with historical data."

### 3.4.4 Establish sales goals and measures (APQC 10132)

Definition: Proposes the sales goals the forecast supports and decides how sales are measured. Strategy owns goals, so the goals are a request to 1.2. (drafted, person confirms)

APQC names no activities under this process; it is performed as one element.

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | Strategy's goals change, or the forecast is computed |
| End state | sales goals requested of Strategy, and the sales measures decided |
| Primary output | request: sales goals |
| Outputs | decision-record (Stored); request (Stored); request: sales goals (Request); decision: sales measures (Decision) |
| Inputs | goal (boundary); product (boundary); opportunity (function); sales-forecast (computed) |
| Controls | decision rights (venture) |
| Mechanisms | marketing and sales agent (generate, judge); founder (decide, person store, contact) |
| Measures | requested goals accepted by Strategy |
| Done conditions | every requested goal has a measure and a baseline [code: schema decode]; the measures are a person's decision [code: B6 decision check] |

APQC note (verbatim): "Establishing specific quantitative and qualitative measures of realizing sales targets. Create sales targets by analyzing historical sales data and comparing the forecasts to results, in light of customer and market intelligence. Examine the performance of sales personnel in light of market opportunities. Based on this review, establish sales targets along with metrics to quantify these goals, corresponding with the overall business strategy."

### 3.4.5 Establish customer management measures (APQC 10133)

Definition: Decides which measures show how well customers are kept (value, retention, satisfaction), and the line at which each calls for action. (drafted, person confirms)

APQC names no activities under this process; it is performed as one element.

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a segment becomes primary, or the customer measures stop explaining results |
| End state | a decision on the customer management measures and their lines |
| Primary output | decision: customer management measures |
| Outputs | decision-record (Stored); decision: customer management measures (Decision) |
| Inputs | segment (function); stakeholder-profile (boundary); support-case (boundary); product-market-fit (computed) |
| Controls | decision rights (venture) |
| Mechanisms | marketing and sales agent (generate, judge); founder (decide, person store, contact) |
| Measures | measures with a line |
| Done conditions | each measure names its computing function and its line [code: schema decode]; the decision is a person's signed act [code: B6 decision check] |

APQC note (verbatim): "Identifying the appropriate measures that can represent key attributes of the customer management function. Select measures to track customer activity, feedback, satisfaction, organizational responsiveness to customer needs, and general data on how the organization is managing customer accounts, leads, and contacts. Build on customer and market intelligence to identify metrics gauging aspects related to customer management. Select measures based on the nature of the business, the type and size of customer base, strategic goals, and the model used to structure sales and customer relationships."
