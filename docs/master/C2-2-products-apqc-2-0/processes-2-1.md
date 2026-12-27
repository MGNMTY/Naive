# Products: the processes of 2.1 Govern and manage product/service development program

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 2.1.1 Manage product and service portfolio (APQC 10061)

Definition: Keeps the set of products the business offers right for the market and the strategy: judges each product, checks every concept against the strategy, selects which to build, and sets cost, quality and timing targets. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 2.1.1.1 Evaluate performance of existing products/services against market opportunities | each product judged against the core product and the market (anatomy-answers), and computed product performance |
| 2.1.1.2 Confirm alignment of product/service concepts with business strategy | the core product confirmed from the facts already kept about it, with no record of its own (EE-615), and a computed alignment of every concept with goals, initiatives and the value proposition |
| 2.1.1.3 Prioritize and select new product/service concepts | the selected concepts: a new product card where a concept is a new product, and a priority on each selected capability |
| 2.1.1.4 Plan and develop cost and quality targets | cost and quality targets on each product card, and a request to Finance for the budget |
| 2.1.1.5 Specify development timing targets | target dates on each version scope |
| 2.1.1.6 Plan for product/service offering modifications | the planned changes on each product card, and a request to Capabilities to open a project |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | intake (a first run writes the first product card), a new proposed capability, Strategy's request to refine a business unit, or the quarterly portfolio review |
| End state | every product judged and aligned; the founder accepted the selection and the targets |
| Primary output | product |
| Outputs | product (Stored); anatomy-input (Stored); anatomy-answers (Stored); product-capability (Stored); version-scope (Stored); product-performance (Computed); portfolio-alignment (Computed); decision: concept selection (Decision); request: budget for targets (Request); request: open project (Request) |
| Inputs | product (own); anatomy-input (own); product-capability (function); bug (function); goal (boundary); strategic-initiative (boundary); value-proposition (boundary); business-model (boundary); market-analysis (boundary); competitor (boundary); stakeholder-profile (boundary); budget (boundary); money-summary (computed); product-market-fit (computed) |
| Controls | goals and the value proposition (Strategy); decision rights; venture phase |
| Mechanisms | products agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | share of products with a current judgment; concepts selected that align with a goal; total cost of generating ideas per 1,000 of revenue (APQC 103683) |
| Done conditions | every product has anatomy answers newer than its last change [code: timestamps on the timeline]; every selected concept cites a goal or initiative [code: reference check]; the founder accepted the selection [person: signed act] |

APQC note (verbatim): "Managing a portfolio of product/service offerings to take advantage of shifts in the market expectations, all the while coordinating with the overall business strategy. Revisit the product/service portfolio in light of market opportunities, and overhaul it to capture value created by these opportunities. Identify gaps between current offerings and the market expectations to direct the organization's R&D activity. Create new solutions, and revise or retire existing ones so that the revamped portfolio aligns with Develop a business strategy [10015]."

### 2.1.2 Manage product and service life cycle (APQC 10067)

Definition: Takes products and capabilities through their life: plans what a launch ships, makes it live, retires what no longer fits, keeps the indicators current and reviews each launch. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 2.1.2.1 Develop plan for new product/service development and introduction/launch | the version scope: what this version includes and leaves out, committed by the founder |
| 2.1.2.2 Introduce new products/services | the product and the version's capabilities made live and the version marked shipped, with requests to Marketing and Sales, Customer service and IT |
| 2.1.2.3 Retire outdated products/services | the product or capability retired, with requests to Customer service, Supply chain and External relationships |
| 2.1.2.4 Identify and refine performance indicators | the performance indicators on each product card |
| 2.1.2.5 Conduct post launch review | the computed post launch review (market, supply, quality, money), and a decision to continue, change or stop |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a version is planned, IT reports a software release deployed, or a review date falls due (today's weekly-product-review runs 2.1.2.5) |
| End state | the version shipped or the product retired, the indicators current and the review decided |
| Primary output | version-scope |
| Outputs | version-scope (Stored); product (Stored); product-capability (Stored); post-launch-review (Computed); decision: continue, change or stop (Decision); request: launch (Request); request: retire (Request) |
| Inputs | version-scope (own); product (own); product-capability (function); bug (function); work-item (function); software-release (boundary); validation-feedback (boundary); support-case (boundary); money-summary (computed); product-market-fit (computed); relationship (boundary) |
| Controls | decision rights; publication policy (what a launch may say) |
| Mechanisms | products agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | days from version commit to shipped; share of launches with a post launch review |
| Done conditions | every included capability is live when the version ships [code: state check on each capability]; the founder committed the version scope [person: signed act]; each launch has a post launch review [code: count] |

APQC note (verbatim): "Manage the introduction and withdrawal of products/services. Administer associated changes, namely measuring the performance of new solution offerings and the revision of master files in the archives."

### 2.1.3 Manage patents, copyrights, and regulatory requirements (APQC 19985)

Definition: Protects what the business makes: keeps the register of its intellectual property, checks it does not infringe others (open source licences included) and turns regulatory duties into requests to Risk and compliance. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 2.1.3.1 Conduct mandatory and elective reviews | the reviews chosen (mandatory and elective), with review dates on each ip-asset |
| 2.1.3.2 Review infringement of patents and copyrights | a computed licence and infringement check, and a request to Risk and compliance when a matter is found |
| 2.1.3.3 Determine patent and copyright needs | the ip-asset entries: what needs protecting, by which right, and its filing state |
| 2.1.3.4 Define product technical documentation management requirements | the technical documentation each product must keep, on the product card |
| 2.1.3.5 Manage regulatory requirements | requests to Risk and compliance to register regulatory obligations and submissions, and to Human capital to train people |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a capability moves to building, a new dependency appears in IT's configuration items, or an ip-asset renewal falls due |
| End state | the register current, the licence check clean or a matter requested, and every regulatory duty requested |
| Primary output | ip-asset |
| Outputs | ip-asset (Stored); product (Stored); license-check (Computed); decision: reviews (Decision); request: legal matter (Request); request: register obligations (Request) |
| Inputs | ip-asset (own); product (own); product-capability (function); obligation (boundary); risk (boundary); industry-anatomy (boundary); configuration-item (boundary); constraints (boundary) |
| Controls | the SPDX licence list; decision rights; jurisdiction |
| Mechanisms | products agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | ip-assets with a renewal date; dependencies with a known licence |
| Done conditions | every configuration item has a licence from the SPDX list [code: licence check]; each ip-asset names a right type and a holder [code: schema decode]; the founder decided what to file [person: signed act] |

APQC note (verbatim): "Determining the attributes necessary to protect and safeguard intellectual assets, maximize the value of IP assets through streamlined process, and collaboration between departments. Focus on needs to safeguard, critical assets, and assets' value."

### 2.1.4 Manage product and service master data (APQC 11740)

Definition: Keeps the facts every other function reads about a product: its specifications, drawings, classification, quality documents and bills of material, and who may see them. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 2.1.4.1 Manage materials master lists | the materials list on the bill of materials |
| 2.1.4.2 Manage bills of material | bills of material, one revision at a time |
| 2.1.4.3 Manage routings | a request to Capabilities for the routing as a process |
| 2.1.4.4 Manage specifications | specifications on the product card |
| 2.1.4.5 Manage drawings | drawings and design files on the product card |
| 2.1.4.6 Manage product/material classification | the product's classification (read by Finance for customs and tax) |
| 2.1.4.7 Develop and maintain quality/inspection documents | quality and inspection documents on the product card |
| 2.1.4.8 Maintain process specification data | a request to Capabilities for the process specification |
| 2.1.4.9 Manage traceability data | a computed traceability view from bills, releases and configuration items |
| 2.1.4.10 Review and approve data access requests | a decision on each data access request |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a capability moves to building or live, a supplier or release changes, or a data access request arrives |
| End state | the product's master data matches what is built and shipped |
| Primary output | product |
| Outputs | product (Stored); bill-of-materials (Stored); traceability (Computed); decision: data access (Decision); request: process (Request) |
| Inputs | product (own); bill-of-materials (own); product-capability (function); supplier (boundary); purchase-order (boundary); fixed-asset (boundary); software-release (boundary); configuration-item (boundary); process (boundary) |
| Controls | the term engine (EE-095) for classification terms; disclosure levels |
| Mechanisms | products agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | products whose master data is older than their last release; data access requests open |
| Done conditions | every live product has a specification and a classification [code: schema decode]; each bill of materials revision is superseded, never edited [code: fixity check]; each data access answer is a person's act [code: B6 decision check] |

APQC note (verbatim): "Controlling/authorizing to enable services' and products' data and other critical data of these functions through a well secured storage and accessibility processes backed by siloed applications/IT systems."
