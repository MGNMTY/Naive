# Marketing and sales: the element tree, definitions and processes

Up: [the Marketing and sales view](README.md)

Re-derived on 2026-12-15 under the metamodel. Our definitions are marked (drafted, person confirms). APQC's text is kept word for word as a reference note. PCF 8.0 has five process groups in 3.0, 31 processes and 149 activities; 3.3.1, 3.3.8, 3.4.4, 3.4.5 and 3.5.6 to 3.5.8 have no activities, so they write at level 3.

## 1. The tree

```mermaid
flowchart TB
  V[0 Venture]
  V --> S[3.0 Market and Sell Products and Services]
  S --> G31["3.1 Understand markets, customers, and capabilities"]
  G31 --> P311["3.1.1 Perform customer and market intelligence analysis"]
  G31 --> P312["3.1.2 Evaluate and prioritize market opportunities"]
  S --> G32["3.2 Develop marketing strategy"]
  G32 --> P321["3.2.1 Define offering and customer value proposition"]
  G32 --> P322["3.2.2 Develop and manage brands"]
  G32 --> P323["3.2.3 Define pricing strategy"]
  G32 --> P324["3.2.4 Define and manage channel strategy"]
  G32 --> P325["3.2.5 Analyze and manage channel performance"]
  G32 --> P326["3.2.6 Develop marketing communication strategy"]
  G32 --> P327["3.2.7 Design and manage customer loyalty program"]
  S --> G33["3.3 Develop and manage marketing plans"]
  G33 --> P331["3.3.1 Establish goals, objectives, and measures for products/services by channel/segment"]
  G33 --> P332["3.3.2 Establish marketing budgets"]
  G33 --> P333["3.3.3 Develop and manage pricing"]
  G33 --> P334["3.3.4 Develop and manage promotional activities"]
  G33 --> P335["3.3.5 Track customer management measures"]
  G33 --> P336["3.3.6 Analyze and respond to customer insight"]
  G33 --> P337["3.3.7 Develop and manage packaging strategy"]
  G33 --> P338["3.3.8 Develop go-to-market strategy"]
  G33 --> P339["3.3.9 Manage product marketing material"]
  S --> G34["3.4 Develop sales strategy"]
  G34 --> P341["3.4.1 Develop sales forecast"]
  G34 --> P342["3.4.2 Develop sales partner/alliance relationships"]
  G34 --> P343["3.4.3 Establish overall sales budgets"]
  G34 --> P344["3.4.4 Establish sales goals and measures"]
  G34 --> P345["3.4.5 Establish customer management measures"]
  S --> G35["3.5 Develop and manage sales plans"]
  G35 --> P351["3.5.1 Manage leads/opportunities"]
  G35 --> P352["3.5.2 Manage customers and accounts"]
  G35 --> P353["3.5.3 Develop and manage sales proposals, bids, and quotes"]
  G35 --> P354["3.5.4 Manage sales orders"]
  G35 --> P355["3.5.5 Manage sales partners and alliances"]
  G35 --> P356["3.5.6 Perform sales at physical outlets"]
  G35 --> P357["3.5.7 Perform field sales"]
  G35 --> P358["3.5.8 Perform digital sales"]
```

5 process groups, 31 processes, 149 activities. No element is added: the one candidate, site copy, failed the membership test ([the contract page](contract.md#9-todays-workflows-that-are-not-apqc-elements-and-the-membership-test)). Activity rows name only what each adds.

## 2. Level 1 and level 2: definitions and children

### 3.0 Market and Sell Products and Services (APQC 10004)

Definition: Marketing and sales finds who will buy, decides how to reach them and what to charge, and turns their interest into accepted orders. It owns the markets and segments, the brand and the public words, the channels, price lists, plans and campaigns, and the pipeline from lead to accepted order. It does not own the value proposition (Strategy, 1.2.2.1) or the customer's relationship record, which every port function writes and the venture owns (C6). (drafted, person confirms)

| Child | What it adds |
|---|---|
| 3.1 Understand markets, customers, and capabilities | the markets the business sells into, the studies behind them and the segments, with which segments to pursue |
| 3.2 Develop marketing strategy | the public words, the brand, the pricing strategy decision, the channels and customer journeys, the communication strategy and the loyalty program |
| 3.3 Develop and manage marketing plans | the period's marketing plan and budget request, the price lists, campaigns, customer measures and insight, packaging decisions and product material |
| 3.4 Develop sales strategy | the sales forecast, partner agreements and account plans, the sales budget proposal, and the sales goals requested and measures decided |
| 3.5 Develop and manage sales plans | leads and opportunities, customer relationships and accounts, quotes, accepted orders, partner management, and sales made at outlets, in the field and online |

APQC note (verbatim): "Outlining process groups related to understanding markets, customers, and capabilities; developing marketing strategies; executing marketing plans; developing sales strategies; developing and managing marketing plans; and managing sales partners and alliances."

### 3.1 Understand markets, customers, and capabilities (APQC 10101)

Definition: Builds the picture of the markets the business sells into: who buys, how they behave, where the market is moving, and which segments the business should pursue given its capabilities and strategy. Owns the market understanding master record (market-understanding.json); market studies are one file each. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 3.1.1 Perform customer and market intelligence analysis | market studies, segments and the market anatomy of each market, with market share computed |
| 3.1.2 Evaluate and prioritize market opportunities | the size, value and priority of each segment, validated by a study |

APQC note (verbatim): "Making sense of the market and customers to identify the right opportunities to be capitalized, given the organization's competencies. Discern trends and shifts in the market and customers. Identify the right market opportunities that fit closely with the organization's capabilities and strategy by gathering intelligence on various attributes of different market/customer segments."

### 3.2 Develop marketing strategy (APQC 21615)

Definition: Charts how the business will market its offerings: the public words for its positioning, its brand, its pricing strategy, its channels and the journeys across them, how it communicates, and how it keeps customers coming back. Owns the marketing strategy master record (marketing-strategy.json). (drafted, person confirms)

| Child | What it adds |
|---|---|
| 3.2.1 Define offering and customer value proposition | positioning and value proposition messages per target segment |
| 3.2.2 Develop and manage brands | the brand and the design system that says why, with mentions read as interactions |
| 3.2.3 Define pricing strategy | a pricing strategy decision with its computed analysis |
| 3.2.4 Define and manage channel strategy | channels, customer journeys and the sitemap of the owned site |
| 3.2.5 Analyze and manage channel performance | computed channel performance and site presence, and a verdict on each channel |
| 3.2.6 Develop marketing communication strategy | the communication strategy and calendar (compiled), communication lines on channels, and publish terms |
| 3.2.7 Design and manage customer loyalty program | the loyalty program, memberships on customer accounts, and its computed benefit |

APQC note (verbatim): "Charting a strategic course for marketing products/services. This will include defining the value proposition, creating a mechanism for pricing, and determining the right mix of marketing channels. Create a specific positioning and branding for the organization's offerings. Enlist marketing head to lead, with inputs from the business development and sales functions."

### 3.3 Develop and manage marketing plans (APQC 20008)

Definition: Turns the strategy into plans for a period and runs them: objectives and budget requests, price lists, promotions, customer measures and insight, packaging and product material. Owns the marketing plans master record (marketing-plans.json). (drafted, person confirms)

| Child | What it adds |
|---|---|
| 3.3.1 Establish goals, objectives, and measures for products/services by channel/segment | objectives by channel and segment on the period's marketing plan |
| 3.3.2 Establish marketing budgets | the plan's budget request, a request to Finance, and the computed return |
| 3.3.3 Develop and manage pricing | the price list in effect, and computed pricing performance |
| 3.3.4 Develop and manage promotional activities | campaigns and their messages, with computed results |
| 3.3.5 Track customer management measures | computed customer measures and the revisions they cause |
| 3.3.6 Analyze and respond to customer insight | computed customer insight, replies, personalised offer rules and requests to fix or build |
| 3.3.7 Develop and manage packaging strategy | a packaging decision and a request to Products to carry it |
| 3.3.8 Develop go-to-market strategy | the go-to-market plan (a marketing plan whose period is the launch) and its compiled document |
| 3.3.9 Manage product marketing material | product images, product copy, public content variants and the compiled site reading copy |

APQC note (verbatim): "Creating specific plans to market offerings to customers. This process group includes processes for making budgets, identifying and developing media, pricing products and services, managing packaging, managing marketing content and promotional activities, tracking and responding to customer insight and monitoring measures established within "develop marketing strategy". Additionally, in this process group, organizations take action on plans made in earlier processes. Here, marketing and customers are managed and measured along with any supporting materials."

### 3.4 Develop sales strategy (APQC 10103)

Definition: Sets how the business will sell: what it expects to sell, with which partners, what the sales effort costs, and what it measures. Owns the sales strategy master record (sales-strategy.json); partner agreements are one file each. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 3.4.1 Develop sales forecast | the computed sales forecast |
| 3.4.2 Develop sales partner/alliance relationships | partner relationships, partner agreements, trade programs and account plans for major customers |
| 3.4.3 Establish overall sales budgets | the computed sales budget proposal and a request to Finance |
| 3.4.4 Establish sales goals and measures | a request to Strategy for sales goals and a decision on sales measures |
| 3.4.5 Establish customer management measures | a decision on the customer management measures |

APQC note (verbatim): "Developing concrete plans for guiding and providing support to the sales function. Chart a road map for the sales function, including an analysis of historical sales data to create forecasts for anticipated sales, forming sales targets, forging partnerships with other economic agents to boost sales, devising a budget for this function, and determining metrics to measure customer management activities as well as progress in achieving sales targets."

### 3.5 Develop and manage sales plans (APQC 10105)

Definition: Sells: finds and qualifies leads, works opportunities, keeps customer relationships and accounts, quotes, accepts orders, manages sales partners, and records sales made at outlets, in the field and online. Owns the sales plans master record (sales-plans.json); opportunities, quotes, orders and customer contracts are one file each. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 3.5.1 Manage leads/opportunities | opportunities from lead to won or lost, customer relationships proposed, and sales calls as interactions |
| 3.5.2 Manage customers and accounts | customer accounts, key account plans and moves of the customer relationship |
| 3.5.3 Develop and manage sales proposals, bids, and quotes | issued quotes, the proposal document, signed customer contracts and the outcome on the opportunity |
| 3.5.4 Manage sales orders | accepted sales orders and a request to the fulfilling function |
| 3.5.5 Manage sales partners and alliances | partner relationships kept current, partner support as interactions, computed partner results |
| 3.5.6 Perform sales at physical outlets | sales at outlets recorded as orders |
| 3.5.7 Perform field sales | field visits recorded as interactions that move opportunities |
| 3.5.8 Perform digital sales | online sales recorded as orders |

APQC note (verbatim): "Selling products/services. Set appropriate customer expectations. Work with customers using the same schedule that product/service development, production, and customer service functions follow. Manage sales personnel and sales partnerships/alliances."

## 3. Level 3: the processes

Outputs are typed per B4: Stored, Computed or Compiled; a Decision is a B6 node and a Request a B8 node. Input sources: own (this process group owns it), function (another Marketing and sales group, or the function itself, owns it, handed down by 3.0), boundary (another function owns it, declared at 3.0), venture, computed. A decision taken in another process is a control, not an input. Every done condition counts toward a verified outcome only when code checked it and left evidence (B11).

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
| Outputs | market-anatomy (Stored); market-study (Stored); segment (Stored); market-share (Computed); request: add competitor (Request) |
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
| Outputs | segment (Stored); market-study (Stored); opportunity-value (Computed) |
| Inputs | segment (own); market-study (own); market-anatomy (own); goal (boundary); long-term-strategy (boundary); constraints (boundary); product-capability (boundary); product-market-fit (computed) |
| Controls | decision rights (venture) |
| Mechanisms | marketing and sales agent (generate, judge); code (store, compute, compile); founder (decide, person store, contact) |
| Measures | primary segments validated by a study; segments with a counted size |
| Done conditions | every primary segment cites a validating study [code: reference check]; the founder accepted the priorities [person: signed act] |

APQC note (verbatim): "Appraising market opportunities by quantifying and subjecting them to prioritization, as well as validation tests. Closely examine the market opportunities that have been identified by Perform customer and market intelligence analysis [10106]. Triangulate those opportunities to capitalize by finding a fit between identified opportunities and the composite of organizational capabilities and business strategy."

### 3.2.1 Define offering and customer value proposition (APQC 11168)

Definition: Puts the offering, its positioning and the value each target segment gets into public words, and checks the words with buyers. The value proposition itself is Strategy's (1.2.2.1); this process writes the words that carry it. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 3.2.1.1 Define offering and positioning | positioning messages: what the offering is, whom it is for and what it replaces |
| 3.2.1.2 Develop value proposition including brand positioning for target segments | one value proposition message per target segment, with its brand positioning |
| 3.2.1.3 Validate value proposition with target segments | validation evidence cited on each message, and a request to Strategy (1.1) to run interviews when none exist |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a segment becomes primary, the value proposition changes, or Strategy asks to communicate the vision or mission (C2.1 RO1, RO3) |
| End state | positioning and one value proposition message per primary segment, each approved by the founder and citing its records |
| Primary output | marketing-message |
| Outputs | marketing-message (Stored); request: validation interviews (Request) |
| Inputs | value-proposition (boundary); mission (boundary); vision (boundary); segment (function); stakeholder-profile (boundary); validation-problem (boundary); validation-interview (boundary); validation-feedback (boundary); competitor (boundary); product (boundary) |
| Controls | publication policy (venture, person-only); wording lock: only a person approves public words |
| Mechanisms | marketing and sales agent (generate, judge); code (store, compute, compile); founder (decide, person store, contact) |
| Measures | primary segments with an approved message; share of claims that cite a record |
| Done conditions | every message cites at least one record and names any that are missing [code: copy gaps]; the founder approved each message [person: signed act] |

APQC note (verbatim): "Refine the attributes of organizational offerings to define their value proposition for the customer. Clearly define the suite of offerings in terms of the value delivered from the perspective of what the customer desires. Validate the benefits delivered to the customers against target market segments, using techniques such as minimum viable product. Position brands for the respective products/services, in line with their unique value proposition and aligned with customers’ needs."

### 3.2.2 Develop and manage brands (APQC 11445)

Definition: Sets and keeps the brand: how the business looks and sounds, why each choice was made, how people talk about it, and how the brand performs. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 3.2.2.1 Conduct brand level social sentiment analysis | mentions read as interactions of kind mention, each with its link and date; never replied to here |
| 3.2.2.2 Develop marketing strategy for new and existing brands | the design system: the ethos, the audiences the brand must speak to now, and why each choice was made |
| 3.2.2.3 Define brand equity position | the brand: name, colours, typefaces with licences, voice and marks (the equity position as tokens and voice) |
| 3.2.2.4 Assess brand performance management | computed brand performance against the design system's aims |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the mission, values or a primary segment change, or a mention arrives |
| End state | brand and design system approved, every choice citing why |
| Primary output | marketing-brand |
| Outputs | marketing-brand (Stored); marketing-design-system (Stored); interaction (Stored); brand-performance (Computed) |
| Inputs | mission (boundary); values (boundary); vision (boundary); stakeholder-profile (boundary); segment (function); competitor (boundary); marketing-message (function) |
| Controls | publication policy (venture, person-only); typeface and image licences |
| Mechanisms | marketing and sales agent (generate, judge); code (store, compute, compile); founder (decide, person store, contact) |
| Measures | brand choices with a cited reason; mentions read per week |
| Done conditions | every design choice cites a record [code: reference check]; every typeface has a licence [code: schema decode]; the founder approved the brand [person: signed act] |

APQC note (verbatim): "Defining and overseeing the positioning, value proposition, and governance of brands to ensure a consistent identity, clear differentiation, and alignment with overall marketing direction and business objectives across markets and offerings."

### 3.2.3 Define pricing strategy (APQC 10123)

Definition: Decides how the business prices: the analysis, the rules for prices and discounts, the targets, and the approval. The price list itself is written by 3.3.3. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 3.2.3.1 Conduct pricing analysis | computed pricing analysis: costs, competitor prices and the willingness to pay that Strategy's validation found |
| 3.2.3.2 Establish guidelines for applying pricing and discounting of products/services | pricing and discount guidelines, as evidence on the decision |
| 3.2.3.3 Establish pricing targets | pricing targets, as evidence on the decision |
| 3.2.3.4 Approve pricing strategies/policies and targets | the approval: the pricing strategy decision, a person's act |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | validation pricing is accepted, a product or offer is added, or costs move past a line |
| End state | a pricing strategy decision taken by the founder |
| Primary output | decision: pricing strategy |
| Outputs | pricing-analysis (Computed); decision: pricing strategy (Decision) |
| Inputs | validation-pricing (boundary); product (boundary); service-offer (boundary); competitor (boundary); segment (function); business-model (boundary); money-summary (computed) |
| Controls | decision rights (venture); decision class strategy-or-constitution |
| Mechanisms | marketing and sales agent (generate, judge); code (store, compute, compile); founder (decide, person store, contact) |
| Measures | days from validation pricing to decision; margin at the target price |
| Done conditions | the decision cites the analysis [code: B6 decision check]; the decision is a person's signed act [code: B6 decision check] |

APQC note (verbatim): "Creating a pricing strategy and mechanism that aligns with the benefits of the products/services, as perceived by customers. Chart a strategic course and a methodology that can guide the pricing of products/services. Draw heavily from the customer value proposition and balance the expectations of different divisions inside the organization, while delivering the maximum ROI."

### 3.2.4 Define and manage channel strategy (APQC 20000)

Definition: Chooses the channels through which the business reaches each target segment, what each is for, how a buyer moves across them, and how the owned site is laid out. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 3.2.4.1 Determine channels to be supported | channel entries for the channels to support |
| 3.2.4.2 Establish channel objectives | objectives as measures on each channel |
| 3.2.4.3 Determine channel role and fit with target segments | role and fit: the audience segment on each channel |
| 3.2.4.4 Select channels for target segments | selection: each channel's verdict moves from untested to testing |
| 3.2.4.5 Identify required channel capabilities | required capabilities, as a request to IT to connect the tool that runs a channel |
| 3.2.4.6 Evaluate channel attributes and potential partners | attributes, cost and kind on each channel, including partner channels |
| 3.2.4.7 Orchestrate seamless customer experience across supported channels | customer journeys across channels (omni-channel strategy, requirements and policies, 3.2.4.7.1 to .3) |
| 3.2.4.8 Develop and manage execution roadmap | the execution roadmap, compiled from channels and dated campaigns (no record) |
| 3.2.4.9 Define and manage channel/store format strategy | the sitemap: the owned site as the business's store format |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a segment becomes primary, or a channel's performance crosses a line |
| End state | every primary segment has a channel in testing or kept, and a customer journey |
| Primary output | channel |
| Outputs | channel (Stored); customer-journey (Stored); marketing-sitemap (Stored); execution roadmap (Compiled); request: channel capability (Request) |
| Inputs | segment (function); stakeholder-profile (boundary); customer-experience-strategy (boundary); constraints (boundary); budget (boundary); connection (boundary); marketing-message (function); channel-performance (computed) |
| Controls | publication policy (venture, person-only); marketing matrix (Naive method-level reference, plans the sitemap) |
| Mechanisms | marketing and sales agent (generate, judge); code (store, compute, compile); founder (decide, person store, contact) |
| Measures | channels with a verdict; primary segments with a journey |
| Done conditions | every channel names its audience segment and cost basis [code: schema decode]; every journey stage names the record that shows a buyer reached it [code: reference check]; the founder selected the channels [person: signed act] |

APQC note (verbatim): "Establishing all the activities needed to identify the appropriate channels to market to different customer segments as defined in Determine target segments [10117]. This involves finding channel partners, ensuring that the channels align with organizational strategy for each segment, and the final channel selection process."

### 3.2.5 Analyze and manage channel performance (APQC 20006)

Definition: Measures how each channel performs against its target, finds what moved it, and keeps or drops channels on that evidence. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 3.2.5.1 Establish channel-specific measures and targets | measures and targets on each channel |
| 3.2.5.2 Monitor and report performance | computed performance per channel, and the computed site presence of the owned site |
| 3.2.5.3 Monitor and report events influencing factors | computed events that moved performance, read from interactions and campaigns |
| 3.2.5.4 Analyze channel performance | computed analysis per channel |
| 3.2.5.5 Develop plan for channel improvements | the improvement plan as a verdict on each channel (keep or drop, a person's act) |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a period ends, or a channel's count crosses its target |
| End state | every channel in use has computed performance against target and a verdict |
| Primary output | channel |
| Outputs | channel (Stored); channel-performance (Computed); site-presence (Computed) |
| Inputs | channel (own); interaction (function); opportunity (function); campaign (function); marketing-sitemap (own); goal (boundary); money-summary (computed) |
| Controls | none |
| Mechanisms | code (store, compute, compile); marketing and sales agent (generate, judge); founder (decide, person store, contact) |
| Measures | channels past their test period with no verdict (should be 0) |
| Done conditions | every channel in use has a measure and a target [code: schema decode]; every keep or drop is a person's act [code: B6 decision check] |

APQC note (verbatim): "Monitoring marketing and distribution efforts of all channels individually and as a network. Re-distribute or add resources to channels that perform better than expected. Purge or consolidate under-performing channels, and find more promising replacements."

### 3.2.6 Develop marketing communication strategy (APQC 16848)

Definition: Decides how the business speaks on each channel and when: the calendar, public relations, direct marketing, new media, point of sale, internal communication, and the guidelines every public word must pass. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 3.2.6.1 Develop customer communication calendar | the customer communication calendar, compiled from campaigns and the plan |
| 3.2.6.2 Define public relations (PR) strategy | public relations strategy as the communication line on earned channels |
| 3.2.6.3 Define direct marketing strategy | direct marketing strategy on owned channels, under the consent rule |
| 3.2.6.4 Define internal marketing communication strategy | internal marketing communication, as a request to Human Capital |
| 3.2.6.5 Identify new media for marketing communication | new media identified as channels in testing |
| 3.2.6.6 Define new media communication strategy | new media strategy on those channels |
| 3.2.6.7 Define point of sale (POS) communication strategy | point of sale communication on sales channels |
| 3.2.6.8 Define communication guidelines and mechanisms | communication guidelines: the publish terms the publish lint flags |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the period's plan is approved, or Strategy asks to communicate (C2.1 RO1, RO3, RO7) |
| End state | every channel in use has a communication line, the calendar compiles, and the publish terms are current |
| Primary output | communication strategy |
| Outputs | communication strategy (Compiled); communication calendar (Compiled); channel (Stored); publish-terms (Stored); request: internal communication (Request) |
| Inputs | channel (own); marketing-plan (function); campaign (function); marketing-brand (own); marketing-message (function); mission (boundary); vision (boundary); strategy brief (computed) |
| Controls | publication policy (venture, person-only); consent gates marketing email and messages (C5) |
| Mechanisms | marketing and sales agent (generate, judge); code (store, compute, compile); founder (decide, person store, contact) |
| Measures | channels with a communication line; days since the publish terms were reviewed |
| Done conditions | every calendar entry cites a campaign [code: reference check]; the publish terms decode [code: schema decode]; the founder approved the strategy [person: signed act] |

APQC note (verbatim): "Establishing marketing communications that deliver promotional messages, in a coordinated way, through multiple marketing channels, such as print, radio, television, direct mail, online or mobile advertising, email, social media or personal selling."

### 3.2.7 Design and manage customer loyalty program (APQC 18924)

Definition: Designs a program that rewards customers for coming back, enrols members, keeps them engaged, and checks that it is worth what it costs. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 3.2.7.1 Define customer loyalty program | the program: who may join, what members earn and redeem, and what one redemption costs |
| 3.2.7.2 Acquire members to customer loyalty program | memberships and standing on each member's customer account |
| 3.2.7.3 Build engagement and relationship with members | engagement with members as interactions |
| 3.2.7.4 Monitor customer loyalty program benefits to the enterprise and the customer | computed benefit to the business and to the member |
| 3.2.7.5 Optimize loyalty program value to both the enterprise and the customer | changes to the program |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | repeat customers cross a line the founder set, or the program's review falls due |
| End state | a program approved with its published terms recorded as an obligation, or the founder declines one |
| Primary output | loyalty-program |
| Outputs | loyalty-program (Stored); customer-account (Stored); interaction (Stored); loyalty-performance (Computed); request: record obligation (Request) |
| Inputs | customer-account (function); relationship (venture); sales-order (function); segment (function); obligation (boundary); customer-measures (computed); money-summary (computed) |
| Controls | publication policy (venture, person-only); decision class public-commitment |
| Mechanisms | marketing and sales agent (generate, judge); code (store, compute, compile); founder (decide, person store, contact) |
| Measures | active members; cost per redemption against margin |
| Done conditions | the published terms name an obligation [code: reference check]; the founder approved the program [person: signed act] |

APQC note (verbatim): "Creating and managing a customer loyalty program. The loyalty program is a key part of marketing, with an elaborate strategy and process for acquiring, retaining, and engaging with members. Members are engaged and acquainted to the loyalty program, thus growing relationship and adding value through the program."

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
| Outputs | marketing-plan (Stored); marketing-costs (Computed); marketing-roi (Computed); request: marketing budget line (Request) |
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
| Outputs | price-list (Stored); pricing-performance (Computed); competitive pricing review (Computed); price change notice (Compiled); request: regulatory approval (Request) |
| Inputs | product (boundary); service-offer (boundary); validation-pricing (boundary); competitor (boundary); segment (function); campaign (function); sales-forecast (computed); money-summary (computed) |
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
| Outputs | customer-insight (Computed); interaction (Stored); price-list (Stored); request: fix or feature (Request) |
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
| Outputs | decision: packaging strategy (Decision); request: packaging on product (Request) |
| Inputs | product (boundary); service-offer (boundary); validation-pricing (boundary); support-case (boundary); segment (function); marketing-brand (function) |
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
| Outputs | partner-agreement (Stored); relationship (Stored); customer-account (Stored); campaign (Stored); decision: alliance program (Decision); trade calendar (Compiled) |
| Inputs | channel (function); segment (function); relationship (venture); product (boundary); competitor (boundary); obligation (boundary); risk (boundary); budget (boundary) |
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
| Outputs | sales-budget-proposal (Computed); request: sales budget line (Request) |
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
| Outputs | request: sales goals (Request); decision: sales measures (Decision) |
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
| Outputs | decision: customer management measures (Decision) |
| Inputs | segment (function); stakeholder-profile (boundary); support-case (boundary); product-market-fit (computed) |
| Controls | decision rights (venture) |
| Mechanisms | marketing and sales agent (generate, judge); founder (decide, person store, contact) |
| Measures | measures with a line |
| Done conditions | each measure names its computing function and its line [code: schema decode]; the decision is a person's signed act [code: B6 decision check] |

APQC note (verbatim): "Identifying the appropriate measures that can represent key attributes of the customer management function. Select measures to track customer activity, feedback, satisfaction, organizational responsiveness to customer needs, and general data on how the organization is managing customer accounts, leads, and contacts. Build on customer and market intelligence to identify metrics gauging aspects related to customer management. Select measures based on the nature of the business, the type and size of customer base, strategic goals, and the model used to structure sales and customer relationships."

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
| Outputs | opportunity (Stored); relationship (Stored); interaction (Stored); pipeline (Computed); decision: sales resource allocation (Decision) |
| Inputs | stakeholder-profile (boundary); segment (function); campaign (function); channel (function); relationship (venture); product (boundary); competitor (boundary); goal (boundary) |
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
| Outputs | customer-account (Stored); relationship (Stored) |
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
| Outputs | quote (Stored); opportunity (Stored); customer-contract (Stored); proposal (Compiled); decision: issue quote (Decision); request: offer, requirement or staffing (Request) |
| Inputs | opportunity (own); price-list (function); product (boundary); product-capability (boundary); service-offer (boundary); competitor (boundary); team-plan (boundary); risk (boundary); obligation (boundary); money-summary (computed); profitability (computed) |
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
| 3.5.4.2 Collect and maintain account information | account details on the customer account; contact details stay in the founder's own tools and the box keeps a pointer (3.5.4.2.1 to .8) |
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
| Outputs | sales-order (Stored); customer-account (Stored); relationship (Stored); interaction (Stored); availability (Computed); request: fulfil order (Request) |
| Inputs | quote (own); opportunity (own); customer-contract (own); customer-account (function); product (boundary); service-offer (boundary); service-engagement (boundary); obligation (boundary) |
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
| Trigger | a partner agreement is signed, or a partner's review falls due |
| End state | every active partner has current master data and computed results |
| Primary output | relationship |
| Outputs | relationship (Stored); interaction (Stored); partner-results (Computed) |
| Inputs | partner-agreement (function); relationship (venture); marketing-content (function); publish-terms (function); opportunity (own); sales-order (own) |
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
| Outputs | sales-order (Stored); interaction (Stored) |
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
| Outputs | sales-order (Stored) |
| Inputs | customer-journey (function); marketing-sitemap (function); marketing-message (function); marketing-content (function); price-list (function); product (boundary); support-case (boundary); site-presence (computed) |
| Controls | publication policy (venture, person-only); the publish gate (person, one-way door) |
| Mechanisms | code (store, compute, compile); marketing and sales agent (generate, judge) |
| Measures | arrivals that become orders |
| Done conditions | every online order is priced from the list in effect [code: reference check] |

APQC note (verbatim): "Execution of sales in an online environment."

