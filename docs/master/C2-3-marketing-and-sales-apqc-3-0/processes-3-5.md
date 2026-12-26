# Marketing and sales: the processes of 3.5 Develop and manage sales plans

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 3.5.1 Manage leads/opportunities (APQC 10182)

Definition: Finds potential customers, turns their interest into qualified opportunities, works each one to won or lost, and records every sales conversation. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 3.5.1.1 Identify potential customers | potential customers as relationships (role customer, proposed), matched to the customer profile; no contact details |
| 3.5.1.2 Identify/receive leads/opportunities | leads as opportunities at stage lead, from campaigns, interactions and inbound requests |
| 3.5.1.3 Validate and qualify leads/opportunities | qualification fields and stage qualified on each opportunity |
| 3.5.1.4 Match opportunities to business strategy | fit with segment priority and goals on each opportunity |
| 3.5.1.5 Develop opportunity win plans | the win plan as the dated next step on each opportunity |
| 3.5.1.6 Manage opportunity pipeline | stage moves, and the computed pipeline |
| 3.5.1.7 Determine sales resource allocation | sales resource allocation, as a decision |
| 3.5.1.8 Manage customer sales calls | calls, pre-sales work, meetings and closing as interactions; the outcome and its reason on the opportunity (3.5.1.8.1 to .5) |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a lead arrives (inbound, campaign or referral), or the daily or weekly pipeline review |
| End state | every lead answered or a reply drafted within the line, every open opportunity has a dated next step, every closed one its reason |
| Primary output | opportunity |
| Outputs | opportunity (Stored); relationship (Stored); interaction (Stored); pipeline (Computed); decision: sales resource allocation (Decision); decision-record (Stored) |
| Inputs | stakeholder-profile (boundary); segment (function); campaign (function); channel (function); relationship (venture); product (boundary); competitor (boundary); goal (boundary); people (boundary) |
| Controls | publication policy (venture, person-only); contacting a party is a person's act (C3); no contact details in any record (C3) |
| Mechanisms | marketing and sales agent (generate, judge); code (store, compute, compile); founder (decide, person store, contact) |
| Measures | inbound leads answered within an hour; open opportunities with no next step (should be 0) |
| Done conditions | every inbound lead has a first response or a drafted reply [code: field check]; every open opportunity has a dated next step [code: field check]; every stage move cites qualification evidence [code: reference check]; every close is a person's act [person: signed act] |

APQC note (verbatim): "Generating leads of prospective customers to grow the organization's business. Identify viable customers based on customer and market research. Discover leads through IT applications, cold calling, reference/network development, or other sales and business development techniques. Employ a scoring model qualify the prospective customers into leads, and prioritize them."

### 3.5.2 Manage customers and accounts (APQC 10183)

Definition: Keeps each customer's relationship and account: which customers are key, the plan for each, how the relationship stands, and one clean account per customer. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 3.5.2.1 Select key customers/accounts | key accounts, flagged on the customer account |
| 3.5.2.2 Develop sales/key account plan | the key account plan on the customer account |
| 3.5.2.3 Manage sales/key account plan | plan progress on the customer account |
| 3.5.2.4 Manage customer relationships | moves of the customer relationship (engaged, committed on first sale, ended; person acts), and the engagement program's rounds (C3) |
| 3.5.2.5 Manage customer master data | customer master data on the customer account; merging and de-duplicating by party (3.5.2.5.1, .2) |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | an opportunity is won, an order is accepted, or a key account plan's review falls due |
| End state | each customer has one relationship (role customer) and one customer account, and every key account a current plan |
| Primary output | customer-account |
| Outputs | customer-account (Stored); relationship (Stored); decision-record (Stored); interaction (Stored); customer-merge (Stored); contract (Stored) |
| Inputs | opportunity (own); sales-order (own); relationship (venture); support-case (boundary); service-engagement (boundary); customer-measures (computed) |
| Controls | decision class irreversible-data-change (a merge); commit and end are a person's acts (C3) |
| Mechanisms | marketing and sales agent (generate, judge); code (store, compute, compile); founder (decide, person store, contact) |
| Measures | key accounts with a current plan; duplicate accounts (should be 0) |
| Done conditions | no two customer accounts point at one party [code: de-duplication check]; every key account has a plan [code: field check]; every commit or end is a person's act [person: signed act] |

APQC note (verbatim): "Managing the customer's expectations, with the intent of responsibly increasing the sale of the organization's products/services. Create a systematic method for governing sales, using sales forecasts and customer management measures. Develop a blueprint to manage relationships with customers and the data it holds on them, as well as the sale of its products/services to these customers. Devise a recipe for handling the organization's key customers in order to manage their expectations with tact and responsibility while maximizing revenue."

### 3.5.3 Develop and manage sales proposals, bids, and quotes (APQC 11779)

Definition: Answers a buyer's request for a price: understands what they need, shapes a solution, prices it from the price list, gets it approved, issues it, revises it and records the outcome. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 3.5.3.1 Receive Request For Proposal (RFP)/Request For Quote (RFQ) | the request received, moving the opportunity to proposal |
| 3.5.3.2 Refine customer requirements | the buyer's stated requirements as decision criteria on the opportunity; a product requirement becomes a request to Products |
| 3.5.3.3 Review RFP/RFQ request | bid or no bid, as evidence on the approval decision |
| 3.5.3.4 Perform competitive analysis | computed competitive analysis for the bid |
| 3.5.3.5 Validate with strategy/business plans | a computed check against the strategy and plans |
| 3.5.3.6 Understand customer business and requirements | the buyer's business and goals on the opportunity |
| 3.5.3.7 Develop solution and delivery approach | the solution and delivery approach, read from offers and capabilities; a new offer becomes a request to Service delivery or Products |
| 3.5.3.8 Identify staffing requirements | staffing requirements, read from the team plan; a request to Human Capital when short |
| 3.5.3.9 Develop pricing and scheduling estimates | the quote's lines and estimates, drawn from the price list |
| 3.5.3.10 Conduct profitability analysis | computed profitability |
| 3.5.3.11 Manage internal reviews | internal reviews, as evidence on the approval decision |
| 3.5.3.12 Manage internal approvals | the approval: issuing the quote is a person's decision; the customer contract's terms drafted |
| 3.5.3.13 Submit/present bid/proposal/quote to customer | the quote issued, and the proposal document compiled |
| 3.5.3.14 Revise bid/proposal/quote | revisions as a new quote that supersedes the last |
| 3.5.3.15 Manage notification outcome | the outcome on the opportunity, and the signed customer contract on a win |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a request for a proposal or quote arrives, or a qualified opportunity asks for a price |
| End state | a quote issued and answered (accepted, declined or expired), with the outcome on the opportunity |
| Primary output | quote |
| Outputs | quote (Stored); opportunity (Stored); contract (Stored); decision-record (Stored); meeting (Stored); request (Stored); proposal (Compiled); request: offer, requirement or staffing (Request); customer-account (Stored) |
| Inputs | opportunity (own); price-list (function); product (boundary); product-capability (boundary); service-offer (boundary); competitor (boundary); team-plan (boundary); risk (boundary); obligation (boundary); goal (boundary); decision-rights (boundary); money-summary (computed); profitability (computed) |
| Controls | decision classes legal-or-terms and public-commitment; the quote's validity timer moves it to expired |
| Mechanisms | marketing and sales agent (generate, judge); code (store, compute, compile); founder (decide, person store, contact) |
| Measures | days from request to quote; share of quotes won |
| Done conditions | every line is drawn from the price list, or is marked off-list with a reason [code: reference check]; issuing is a person's decision [code: B6 decision check]; an unanswered quote expires on its timer [code: timer on the quote node] |

APQC note (verbatim): "Understanding and refining the customer requirements as provided in a RFP (Request for Proposal) or RFI (Request for Information). When compiling the response, they must take into consideration whether the requirements are a match with the strategic or tactical plans of the organization and whether they are able to submit a bid/proposal that is competitive based on an understanding of the offerings of other competing organizations. The next step will be to define the pricing and scheduling of the proposed solution and determine whether the proposal will be profitable for the company if accepted. The bid is then submitted and a notification of whether or not it was successful is received."

### 3.5.4 Manage sales orders (APQC 10185)

Definition: Accepts and validates orders, keeps the account details they need, asks the fulfilling function to deliver, and handles changes and questions until delivery. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 3.5.4.1 Accept and validate sales orders | the sales order accepted (a person's act: a contract to deliver) and validated against the quote; the customer relationship moves to committed on the first sale |
| 3.5.4.2 Collect and maintain account information | account details on the customer account; contact details are in the business's contact table and in no record (EE-563; 3.5.4.2.1 to .8) |
| 3.5.4.3 Determine availability | computed availability, from offers and capacity |
| 3.5.4.4 Determine fulfillment process | fulfilment, as a request to Service delivery (a service engagement) or Supply chain (a shipment) |
| 3.5.4.5 Process back orders and updates | back orders as updates on the order |
| 3.5.4.6 Handle sales order inquiries including post-order fulfillment transactions | inquiries and post-order changes as amendments on the order and interactions |
| 3.5.4.7 Provide product tracking | product tracking, read from the fulfilling function (no record) |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a customer accepts a quote, or places an order directly |
| End state | the order accepted and fulfilment requested; Finance's 9.2.2 imports the order to invoice it |
| Primary output | sales-order |
| Outputs | sales-order (Stored); customer-account (Stored); relationship (Stored); interaction (Stored); availability (Computed); request: fulfil order (Request); request (Stored); loyalty-entry (Stored) |
| Inputs | quote (own); opportunity (own); contract (boundary); customer-account (function); product (boundary); service-offer (boundary); service-engagement (boundary); obligation (boundary); inventory-item (boundary); process (boundary) |
| Controls | decision class legal-or-terms; only a person accepts an order or commits a relationship (C3) |
| Mechanisms | marketing and sales agent (generate, judge); code (store, compute, compile); founder (decide, person store, contact) |
| Measures | days from acceptance to fulfilment request; orders amended after acceptance |
| Done conditions | the order cites its quote and its total equals its lines [code: invariant]; acceptance is a person's signed act [person: signed act]; a fulfilment request exists for every accepted order [code: request node exists] |

APQC note (verbatim): "Taking, receiving, processing, and acknowledging new customer orders or amendments to outstanding customer orders. Monitoring status from order receipt to customer delivery/customer invoicing."

### 3.5.5 Manage sales partners and alliances (APQC 10187)

Definition: Keeps sales partners able to sell: trains and supports them, shares approved material, checks their results, and keeps their records current. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 3.5.5.1 Provide sales and product/service training to sales partners/alliances | training, certification and support as interactions (3.5.5.1.1 to .3) |
| 3.5.5.2 Provide marketing materials to sales partners/alliances | approved marketing content shared under the agreement's publicity terms (no new record; each send is a message) |
| 3.5.5.3 Evaluate partner/alliance results | computed partner results |
| 3.5.5.4 Manage sales partner/alliance master data | partner master data on the partner relationship |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a contract with a partner is signed, or a partner's review falls due |
| End state | every active partner has current master data and computed results |
| Primary output | relationship |
| Outputs | relationship (Stored); interaction (Stored); partner-results (Computed); decision-record (Stored); partner-course (Stored); contract (Stored) |
| Inputs | contract (boundary); relationship (venture); marketing-content (function); publish-terms (function); opportunity (own); sales-order (own); partner (boundary); public-assets (function) |
| Controls | publication policy (venture, person-only): the agreement's publicity terms |
| Mechanisms | marketing and sales agent (generate, judge); code (store, compute, compile); founder (decide, person store, contact) |
| Measures | partners reviewed on time |
| Done conditions | every active partner has results computed in the period [code: count]; material shared was approved content [code: reference check] |

APQC note (verbatim): "Managing the organization's partners and alliances, with the objective of maximizing revenue. Train partners regarding the organization's portfolio of products/services. Craft sales forecasts. Examine their performance. Manage all data held by the organization on these partners."

### 3.5.6 Perform sales at physical outlets (APQC 21427)

Definition: Records sales made in person at a physical place the business sells from (a shop, a stall, an event). (drafted, person confirms)

APQC names no activities under this process; it is performed as one element.

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a buyer buys at an outlet |
| End state | each sale recorded as an order from the price list, and the exchange as an interaction |
| Primary output | sales-order |
| Outputs | sales-order (Stored); interaction (Stored); loyalty-entry (Stored) |
| Inputs | price-list (function); product (boundary); customer-account (function); relationship (venture) |
| Controls | decision class legal-or-terms |
| Mechanisms | founder (decide, person store, contact); code (store, compute, compile) |
| Measures | sales per outlet day |
| Done conditions | every sale is priced from the list in effect [code: reference check] |

APQC note (verbatim): "Execution of sales at physical / brick and mortar locations."

### 3.5.7 Perform field sales (APQC 21428)

Definition: Records sales work done away from the business's own premises: visits, demonstrations and what they moved. (drafted, person confirms)

APQC names no activities under this process; it is performed as one element.

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a field visit is held |
| End state | each visit recorded as an interaction, and the opportunity it moved updated |
| Primary output | interaction |
| Outputs | interaction (Stored); opportunity (Stored) |
| Inputs | opportunity (own); relationship (venture); stakeholder-profile (boundary); product (boundary); competitor (boundary) |
| Controls | contacting a party is a person's act (C3) |
| Mechanisms | founder (decide, person store, contact); marketing and sales agent (generate, judge) |
| Measures | visits that moved an opportunity |
| Done conditions | every visit names the opportunity or relationship it concerns [code: reference check] |

APQC note (verbatim): "Execution of sales within field/remote locations. This could be any location that is not part of a headquarters location."

### 3.5.8 Perform digital sales (APQC 21429)

Definition: Sells online: the buyer's path from arriving to paying, and each online sale recorded as an order. (drafted, person confirms)

APQC names no activities under this process; it is performed as one element.

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a buyer completes an online purchase, or the site's path changes |
| End state | each online sale recorded as an order; the path follows the customer journey |
| Primary output | sales-order |
| Outputs | sales-order (Stored); loyalty-entry (Stored) |
| Inputs | customer-journey (function); marketing-sitemap (function); marketing-message (function); marketing-content (function); price-list (function); product (boundary); support-case (boundary); site-presence (computed) |
| Controls | publication policy (venture, person-only); the publish gate (person, one-way door) |
| Mechanisms | code (store, compute, compile); marketing and sales agent (generate, judge) |
| Measures | arrivals that become orders |
| Done conditions | every online order is priced from the list in effect [code: reference check] |

APQC note (verbatim): "Execution of sales in an online environment."
