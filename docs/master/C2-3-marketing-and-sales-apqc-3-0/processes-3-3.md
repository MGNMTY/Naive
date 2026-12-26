# Marketing and sales: the processes of 3.3 Develop and manage marketing plans

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 3.3.1 Establish goals, objectives, and measures for products/services by channel/segment (APQC 10148)

Definition: Sets what marketing must achieve in the period for each product, channel and segment, each objective tied to one of Strategy's goals. (drafted, person confirms)

APQC names no activities under this process; it is performed as one element.

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | Strategy's goals change, or a period begins |
| End state | the period's marketing plan has objectives, each tied to a goal and a segment or channel, with a measure and a target |
| Primary output | marketing-plan |
| Outputs | marketing-plan (Stored) |
| Inputs | goal (boundary); segment (function); channel (function); product (boundary); channel-performance (computed); customer-measures (computed) |
| Controls | decision rights (venture) |
| Mechanisms | marketing and sales agent (generate, judge); founder (decide, person store, contact) |
| Measures | objectives with a target; objectives tied to a goal |
| Done conditions | every objective names a goal and a measure [code: schema decode and reference check]; the founder approved the objectives [person: signed act] |

APQC note (verbatim): "Determining what to achieve by marketing. Create qualitative and quantitative targets. Establish metrics to track performance (for individual Market segments [10109] and Channels for target segments [10129]). Enlist the head of marketing to determine marketing priorities and the related measures. (The decision in establishing these goals, objectives, and metrics is founded in Develop marketing strategy [10102] and takes cues from current priorities and organizational strategy.)"

### 3.3.2 Establish marketing budgets (APQC 10149)

Definition: Works out what the plan's marketing will cost and return, and asks Finance for the money. Finance owns the budget. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 3.3.2.1 Confirm marketing alignment to business strategy | a computed check that the plan's objectives serve Strategy's goals |
| 3.3.2.2 Determine costs of marketing | computed costs of marketing, from channel costs and money summary |
| 3.3.2.3 Create marketing budget | the budget request on the marketing plan, and a request to Finance for the budget line |
| 3.3.2.4 Determine projected ROI for marketing investment | computed projected return on the marketing investment |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the plan's objectives are approved, or Finance opens a budget period |
| End state | the plan carries a budget request and Finance holds a request for it |
| Primary output | marketing-plan |
| Outputs | marketing-plan (Stored); decision-record (Stored); marketing-costs (Computed); marketing-roi (Computed); request: marketing budget line (Request) |
| Inputs | marketing-plan (own); goal (boundary); budget (boundary); channel (function); campaign (function); money-summary (computed) |
| Controls | decision class spend-money; decision rights (venture) |
| Mechanisms | code (store, compute, compile); marketing and sales agent (generate, judge); founder (decide, person store, contact) |
| Measures | projected against actual return |
| Done conditions | the request to Finance equals the plan's budget request [code: compare]; the founder approved the request [person: signed act] |

APQC note (verbatim): "Creating a budget for the organization's marketing efforts, in line with the business-wide strategic outlook. Create a plan to distribute resources for achieving the marketing strategy in light of the overall business strategy. Make cost assumptions; calculate the estimated total revenue from the marketing activities against the costs/expenses of these activities. Forecast the return on investment. Attribute costs to the appropriate marketing activities such as promotional campaigns, advertising, marketing communications, PR campaigns, personnel, and office space. Enlist the financial and marketing functions."

### 3.3.3 Develop and manage pricing (APQC 20593)

Definition: Sets the prices the business charges within the pricing strategy, puts them into effect, watches how they perform and changes them. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 3.3.3.1 Understand resource requirements for each product/service and delivery channel/method | computed resource requirements per product and channel, read from Products and Service delivery |
| 3.3.3.2 Determine corporate incentives | corporate incentives as discounts on the price list |
| 3.3.3.3 Determine pricing based on volume/unit forecast | price lines from the volume forecast |
| 3.3.3.4 Execute pricing plan | the price list put into effect (valid from) |
| 3.3.3.5 Evaluate pricing performance | computed pricing performance |
| 3.3.3.6 Refine pricing as needed | refinements as a new price list that supersedes the last |
| 3.3.3.7 Implement promotional pricing programs | promotional price lines valid for a campaign |
| 3.3.3.8 Implement other retail pricing programs | other retail pricing programs as lines and discounts |
| 3.3.3.9 Communicate and implement price changes | a compiled price change notice from the superseding list, sent by a person |
| 3.3.3.10 Achieve regulatory approval for pricing | regulatory approval, as a request to Risk and compliance |
| 3.3.3.11 Conduct competitive pricing review (online, offline etc.) | a computed competitive pricing review citing each published price and the date it was read |
| 3.3.3.12 Determine customer segment specific pricing | segment-specific price lists |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the pricing strategy decision is taken, or pricing performance crosses a line |
| End state | a price list approved by the founder and in effect |
| Primary output | price-list |
| Outputs | price-list (Stored); interaction (Stored); request (Stored); pricing-performance (Computed); competitive pricing review (Computed); price change notice (Compiled); request: regulatory approval (Request) |
| Inputs | product (boundary); service-offer (boundary); validation-pricing (boundary); competitor (boundary); segment (function); campaign (function); sales-order (function); sales-forecast (computed); money-summary (computed) |
| Controls | the pricing strategy decision (3.2.3.4); decision class strategy-or-constitution |
| Mechanisms | marketing and sales agent (generate, judge); code (store, compute, compile); founder (decide, person store, contact) |
| Measures | quotes priced off the list; margin by line |
| Done conditions | every line names a product or an offer [code: reference check]; every line's currency is the list's currency [code: invariant]; the founder approved the list [person: signed act] |

APQC note (verbatim): "Determining and maintaining a pricing mechanism based on forecasted sales and that enables a pricing equilibrium for the lifecycles of products/services. Create a pricing mechanism, factoring in attributes relating to the market, customers, sales, and the cost of production. Implement this pricing mechanism over all products/services. Analyze its performance, and adjust accordingly."

### 3.3.4 Develop and manage promotional activities (APQC 20010)

Definition: Conceives, tests and runs promotions, writes their messages, and learns from what came back. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 3.3.4.1 Define promotional concepts and objectives | the campaign: concept, objectives and offer |
| 3.3.4.2 Develop marketing messages | marketing messages for the campaign |
| 3.3.4.3 Define target audience | the target audience (segment) on the campaign |
| 3.3.4.4 Plan and test promotional activities | the plan and test: dates, channels, budget and UTM parameters |
| 3.3.4.5 Execute promotional activities | execution: a person activates the campaign; what went out is recorded on it |
| 3.3.4.6 Evaluate promotional performance metrics | computed promotional performance, counted from interactions and opportunities |
| 3.3.4.7 Refine promotional performance metrics | refined measures on the campaign |
| 3.3.4.8 Incorporate learning into future/planned consumer promotions | lessons on the campaign, read by the next one |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the plan names a campaign, Strategy asks to communicate, or the daily review during an open campaign |
| End state | the campaign closed with its counted result, or cancelled by a person |
| Primary output | campaign |
| Outputs | campaign (Stored); marketing-message (Stored); promotion-performance (Computed) |
| Inputs | marketing-plan (own); price-list (own); segment (function); channel (function); marketing-brand (function); publish-terms (function); interaction (function); opportunity (function); goal (boundary); budget (boundary) |
| Controls | publication policy (venture, person-only); decision class spend-money; the publish gate (person, one-way door) |
| Mechanisms | marketing and sales agent (generate, judge); code (store, compute, compile); founder (decide, person store, contact) |
| Measures | cost per opportunity; replies against the goal's pace |
| Done conditions | every link carries the campaign's UTM parameters [code: link check]; the result is counted from records, not estimated [code: derivation]; a person activated the campaign [person: signed act] |

APQC note (verbatim): "Conceptualizing, testing, and executing product/service/brand promotions. Once a promotion has launched, this process continues as the organization tweaks parts of the promotion or chooses to use ideas or lessons learned during the promotion in future activities. The promotion's performance according to organizational measures is also evaluated in this process. Determine early on whether you need third party help with promotion. Purchase lists, consult with social media experts, hire seasonal staff, or pay for additional research."

### 3.3.5 Track customer management measures (APQC 10153)

Definition: Computes what each customer is worth, how revenue and retention move, and revises customer plans when a measure crosses its line. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 3.3.5.1 Determine customer lifetime value | computed customer lifetime value |
| 3.3.5.2 Analyze customer revenue trend | computed revenue trend per customer, from sales orders |
| 3.3.5.3 Analyze customer attrition and retention rates | computed attrition and retention, from customer relationship states |
| 3.3.5.4 Analyze customer metrics | other computed customer metrics |
| 3.3.5.5 Revise customer strategies, objectives, and plans based on metrics | revisions: objectives on the marketing plan, and account plans on customer accounts |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a period ends, or an order or a customer relationship changes state |
| End state | measures computed for every customer, and a revision written wherever a measure crossed its line |
| Primary output | customer-measures |
| Outputs | customer-measures (Computed); marketing-plan (Stored); customer-account (Stored) |
| Inputs | sales-order (function); relationship (venture); customer-account (function); support-case (boundary); product-market-fit (computed); money-summary (computed) |
| Controls | the customer management measures decision (3.4.5) |
| Mechanisms | code (store, compute, compile); marketing and sales agent (generate, judge); founder (decide, person store, contact) |
| Measures | customers with current measures |
| Done conditions | every measure is computed by its declared function [code: derivation]; every revision cites the measure that caused it [code: reference check] |

APQC note (verbatim): "Collating all customer-centered metrics. The objective is to create a big-picture view of the customers' mindset and their behavior pertaining to the organization's offerings."

### 3.3.6 Analyze and respond to customer insight (APQC 16613)

Definition: Reads what customers say and do (feedback, social posts, site visits, purchases), answers them, tailors offers, and asks the owning function to fix or build what they need. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 3.3.6.1 Monitor and respond to social media activity | replies to social posts as interactions, drafted by an agent and sent by a person |
| 3.3.6.2 Analyze customer website activity | computed site activity per page and step |
| 3.3.6.3 Analyze customer purchase patterns | computed purchase patterns |
| 3.3.6.4 Develop business rules to provide personalized offers | personalised offer rules as discounts on the price list |
| 3.3.6.5 Monitor effectiveness of personalized offers and adjust offers accordingly | computed offer effectiveness; tickets (APQC's definition) as requests to Customer service and Products |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | feedback, a post or a period's site data arrives |
| End state | every piece of feedback answered or routed by a request |
| Primary output | customer-insight |
| Outputs | decision-record (Stored); request (Stored); customer-insight (Computed); interaction (Stored); price-list (Stored); request: fix or feature (Request) |
| Inputs | interaction (function); sales-order (function); customer-journey (function); marketing-sitemap (function); price-list (own); support-case (boundary); validation-feedback (boundary); site-presence (computed) |
| Controls | publication policy (venture, person-only): replies are public; consent (C5) |
| Mechanisms | code (store, compute, compile); marketing and sales agent (generate, judge); founder (decide, person store, contact) |
| Measures | feedback items with no reply or request (should be 0) |
| Done conditions | every item has a reply interaction or a request [code: reference check]; every public reply was sent by a person [person: signed act] |

APQC note (verbatim): "Reviewing and responding to customer feedback. Create tickets to initiate bug fixes or to propose feature updates. Monitor and track progress."

### 3.3.7 Develop and manage packaging strategy (APQC 10154)

Definition: Decides how the product is packaged and presented to buyers, tests it, and asks Products to carry it out. Packaging is product data, so Products writes it. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 3.3.7.1 Plan packaging strategy | the packaging strategy, as evidence on the decision |
| 3.3.7.2 Test packaging options | packaging tests, as evidence on the decision |
| 3.3.7.3 Execute packaging strategy | execution, as a request to Products to carry the packaging on the product record |
| 3.3.7.4 Refine packaging | refinements, as a new decision |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a product is added, or a test or feedback says the packaging fails |
| End state | a packaging decision taken and Products asked to carry it out |
| Primary output | decision: packaging strategy |
| Outputs | decision-record (Stored); request (Stored); decision: packaging strategy (Decision); request: packaging on product (Request) |
| Inputs | product (boundary); service-offer (boundary); validation-pricing (boundary); support-case (boundary); segment (function); marketing-brand (function); price-list (function); pre-registration (boundary) |
| Controls | decision class public-commitment |
| Mechanisms | marketing and sales agent (generate, judge); founder (decide, person store, contact) |
| Measures | days from decision to the product carrying it |
| Done conditions | the decision is a person's signed act [code: B6 decision check]; the request to Products exists [code: request node exists] |

APQC note (verbatim): "Creating, executing, and administering a strategic road map for packaging products/services. Determine how to package products/services into finished offerings that can be directly marketed to prospective customers. Consider physicality, perishability, and shelf-life. Develop a strategy for packaging products/services. Test alternatives. Collect feedback. Refine the option chosen for execution. Have marketing, product development, and supply chain functions work together to develop sound packaging."

### 3.3.8 Develop go-to-market strategy (APQC 21425)

Definition: Plans how a product or offer reaches its first buyers: whom it is for, which channels, at what price, with which campaigns, and what is expected to sell. (drafted, person confirms)

APQC names no activities under this process; it is performed as one element.

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a product or offer is ready to launch, or a segment becomes primary |
| End state | a go-to-market plan (a marketing plan whose period is the launch) approved, and its document compiled |
| Primary output | marketing-plan |
| Outputs | marketing-plan (Stored); go-to-market plan (Compiled) |
| Inputs | segment (function); channel (function); price-list (own); marketing-message (function); product (boundary); validation-problem (boundary); competitor (boundary); product-market-fit (computed); sales-forecast (computed) |
| Controls | decision rights (venture); venture phase |
| Mechanisms | marketing and sales agent (generate, judge); code (store, compute, compile); founder (decide, person store, contact) |
| Measures | launches with an approved plan |
| Done conditions | the plan names segments, channels, a price list and campaigns [code: reference check]; the founder approved the plan [person: signed act] |

APQC note (verbatim): "Creation of a plan detailing how a company plans to execute a successful product release and promotion, and ultimately its sale to customers."

### 3.3.9 Manage product marketing material (APQC 16629)

Definition: Keeps the words and images that describe the products in public current, approved and licensed, and compiles them into the reading copy a person approves before a page is built. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 3.3.9.1 Manage product images | product images in the public assets register, each with source, licence, credit and alt text |
| 3.3.9.2 Manage product copy | product copy as marketing messages, and their public variants as marketing content; the site reading copy is compiled from them |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a product changes, or a sitemap page has an element with no approved words (copy gaps) |
| End state | every product page element has approved words, every image a licence, and the reading copy is approved |
| Primary output | marketing-content |
| Outputs | marketing-content (Stored); marketing-message (Stored); public-assets (Stored); site reading copy (Compiled) |
| Inputs | product (boundary); marketing-sitemap (function); marketing-brand (function); publish-terms (function); marketing-message (function) |
| Controls | publication policy (venture, person-only); the publish gate (person, one-way door) |
| Mechanisms | marketing and sales agent (generate, judge); code (store, compute, compile); founder (decide, person store, contact) |
| Measures | page elements with approved words; assets with a licence |
| Done conditions | every asset has a licence and alt text [code: check-assets]; the copy gate passes [code: publish build]; the founder approved the reading copy [person: signed act] |

APQC note (verbatim): "Creating descriptions of products that are promotional and informative in content in order to initiate and increase sales. Marketing content consists of text, and optionally, images."
