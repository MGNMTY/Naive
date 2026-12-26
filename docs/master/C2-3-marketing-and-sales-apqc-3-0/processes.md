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
| 3.4 Develop sales strategy | the sales forecast, contracts with partners and account plans, the sales budget proposal, and the sales goals requested and measures decided |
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

Definition: Sets how the business will sell: what it expects to sell, with which partners, what the sales effort costs, and what it measures. Owns the sales strategy master record (sales-strategy.json); what is signed with a partner is a `contract`, which External relationships owns (EE-598). (drafted, person confirms)

| Child | What it adds |
|---|---|
| 3.4.1 Develop sales forecast | the computed sales forecast |
| 3.4.2 Develop sales partner/alliance relationships | partner relationships, contracts with partners, trade programs and account plans for major customers |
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

Each process group has its own page:

- [3.1 Understand markets, customers, and capabilities](processes-3-1.md): 3.1.1 and 3.1.2
- [3.2 Develop marketing strategy](processes-3-2.md): 3.2.1 to 3.2.7
- [3.3 Develop and manage marketing plans](processes-3-3.md): 3.3.1 to 3.3.9
- [3.4 Develop sales strategy](processes-3-4.md): 3.4.1 to 3.4.5
- [3.5 Develop and manage sales plans](processes-3-5.md): 3.5.1 to 3.5.8
