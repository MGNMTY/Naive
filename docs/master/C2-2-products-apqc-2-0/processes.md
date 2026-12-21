# Products: the element tree, definitions and processes

Up: [the Products view](README.md)

A page of the Products view. It holds the tree of APQC PCF 8.0 function 2.0, our definition of each element, and each process with its activities. Every definition we wrote is marked (drafted, person confirms). APQC's own text is kept word for word as a note beside it. Re-derived 2026-12-15, not built.

## 1. The tree

```mermaid
flowchart TB
  V[0 Venture]
  V --> S[2.0 Develop and Manage Products and Services]
  S --> G21["2.1 Govern and manage product/service development program"]
  G21 --> P211["2.1.1 Manage product and service portfolio"]
  G21 --> P212["2.1.2 Manage product and service life cycle"]
  G21 --> P213["2.1.3 Manage patents, copyrights, and regulatory requirements"]
  G21 --> P214["2.1.4 Manage product and service master data"]
  S --> G22["2.2 Generate and define new product/service ideas"]
  G22 --> P221["2.2.1 Perform discovery research"]
  G22 --> P222["2.2.2 Generate new product/service concepts"]
  G22 --> P223["2.2.3 Define product/service development requirements"]
  S --> G23["2.3 Develop products and services"]
  G23 --> P231["2.3.1 Design and prototype products and services"]
  G23 --> P232["2.3.2 Test market for new or revised products and services"]
  G23 --> P233["2.3.3 Prepare for production/service delivery"]
  G23 --> P234["2.3.4 Define warranty claims"]
  G23 --> P235["2.3.5 Develop recall strategy"]
```

3 process groups, 12 processes, 65 activities (0 amendments). Activity rows name only what each adds.

## 2. Level 1 and level 2: definitions and children

### 2.0 Develop and Manage Products and Services (APQC 10003)

Definition: Products decides what the business offers, defines and builds it, and keeps the truth about each offering: the product cards, the capabilities each product has, the requirements they must meet, the versions that ship, the intellectual property that protects them and the defects found in them. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 2.1 Govern and manage product/service development program | the product program: the portfolio and its product cards, the version each launch ships, the life cycle from launch to retirement, the intellectual property register and the product master data |
| 2.2 Generate and define new product/service ideas | new ideas turned into proposed capabilities, the technologies assessed for them, and the requirements a capability must meet |
| 2.3 Develop products and services | capabilities designed, built, prototyped and tested in the market, the work items and defects of that work, the warranty policy, and the decisions that a product is ready to launch and how a recall is handled |

APQC note (verbatim): "Detailing practices and procedures related to the concept of developing and managing products and services. These are reflected in the process groups Govern and manage product/service development program [19696], Generate and define new product/service ideas [19698], and Develop products and services [10062]."

### 2.1 Govern and manage product/service development program (APQC 19696)

Definition: Governs the product program: which products the business offers, what each version ships, how a product is launched and retired, what intellectual property protects it and what master data describes it. Owns the product development program master record. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 2.1.1 Manage product and service portfolio | the product cards in the portfolio, each judged against the core product and aligned with the strategy, with cost, quality and timing targets |
| 2.1.2 Manage product and service life cycle | the version scope each launch ships, the product and its capabilities made live or retired, the performance indicators, and a computed post launch review |
| 2.1.3 Manage patents, copyrights, and regulatory requirements | the intellectual property register and the reviews that protect it, a computed licence check, and requests to Risk and compliance for regulatory duties |
| 2.1.4 Manage product and service master data | the product master data: specifications, drawings, classification, quality documents and bills of material, with a computed traceability view and decisions on data access |

APQC note (verbatim): "Supervising the complete product/service program from innovation until its commercial success. Meeting the customer demand and expectations. Conduct further development and innovation pertaining to business goals."

### 2.2 Generate and define new product/service ideas (APQC 19698)

Definition: Finds and defines what to build next: the technologies worth using, the ideas turned into proposed capabilities, and the requirements each capability must meet. Owns the product ideas master record. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 2.2.1 Perform discovery research | technology assessments and the feasibility of each on proposed capabilities |
| 2.2.2 Generate new product/service concepts | proposed capabilities, each analyzed and scored, and improvements to existing ones |
| 2.2.3 Define product/service development requirements | the requirements (functional, interoperability, safety, security, regulatory, standards, experience, service offering), the post launch support model and requests to consider bundles |

APQC note (verbatim): "Identifying and describing new product or service thoughts based on organizational objectives/targets."

### 2.3 Develop products and services (APQC 10062)

Definition: Develops what was defined: designs and prototypes each capability, tests it in the market, prepares delivery, and sets the warranty policy and the recall procedure. Owns the product development master record. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 2.3.1 Design and prototype products and services | capabilities moved to building with their business case and design specifications, the work items and defects of the build, and warranty recommendations |
| 2.3.2 Test market for new or revised products and services | a compiled market study, finalized capability characteristics and technical criteria, a request to Strategy to record the market tests, and a decision to continue or stop |
| 2.3.3 Prepare for production/service delivery | requests to the functions that supply and run delivery, and the decision that launch procedures are valid |
| 2.3.4 Define warranty claims | the warranty policy, its rules and claim codes and its offerings, and the decision on the promise made to customers |
| 2.3.5 Develop recall strategy | the decision on the recall strategy, with requests for the recall procedure and the product hazards |

APQC note (verbatim): "Developing new products/services from scratch, including all activities associated with the design, prototyping, evaluation, and market testing of these planned offerings."

## 3. Level 3: the processes

Outputs are typed per B4: Stored, Computed or Compiled; a Decision is a B6 node and a Request a B8 node. Input sources: own (this process group owns it), function (another Products group or the function owns it, handed down by 2.0), boundary (another function owns it, declared at 2.0), computed. Every done condition counts toward a verified outcome only when code checked it and left evidence (B11).

### 2.1.1 Manage product and service portfolio (APQC 10061)

Definition: Keeps the set of products the business offers right for the market and the strategy: judges each product, checks every concept against the strategy, selects which to build, and sets cost, quality and timing targets. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 2.1.1.1 Evaluate performance of existing products/services against market opportunities | each product judged against the core product and the market (anatomy-answers), and computed product performance |
| 2.1.1.2 Confirm alignment of product/service concepts with business strategy | the core product fixed in anatomy-input, and a computed alignment of every concept with goals, initiatives and the value proposition |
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

### 2.2.1 Perform discovery research (APQC 10065)

Definition: Looks for technologies the business could build with, tries the promising ones, and says whether each fits the proposed capabilities. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 2.2.1.1 Identify new technologies | technology assessments, from Strategy's technology shifts and IT's connections |
| 2.2.1.2 Develop new technologies | what each trial showed, its cost and its input, on the assessment |
| 2.2.1.3 Assess feasibility of integrating new leading technologies into product/service concepts | feasibility on the assessment and on each proposed capability it touches |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | Strategy's industry anatomy names a technology shift, a bet needs a technology, or the founder names one |
| End state | each technology assessed and its feasibility on proposed capabilities recorded |
| Primary output | technology-assessment |
| Outputs | technology-assessment (Stored); product-capability (Stored) |
| Inputs | technology-assessment (own); product-capability (function); industry-anatomy (boundary); connection (boundary); constraints (boundary); bet (boundary); competitor (boundary); competitor-signals (computed) |
| Controls | constraints (Strategy); budget lines for trials |
| Mechanisms | products agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | technologies assessed per quarter; trials with a recorded cost |
| Done conditions | every trial records its input, result and cost [code: schema decode]; each feasibility cites an assessment [code: reference check] |

APQC note (verbatim): "Coordinating R&D activity to identify new technologies to integrate into the revamped portfolio of products/services. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI). Conduct early-stage R&D activity to close gaps between existing solution offerings and changing market expectations. Triangulate appropriate technologies that can support the development of a revised product/service portfolio."

### 2.2.2 Generate new product/service concepts (APQC 19669)

Definition: Turns ideas from customers, support, defects and the founder into proposed capabilities, analyzes and scores them, and proposes improvements to what exists. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 2.2.2.1 Gather new product/service ideas and requirements | proposed capabilities from feedback, support cases, bugs and the founder's ideas |
| 2.2.2.2 Analyze new product/service ideas and requirements | analysis on each proposal |
| 2.2.2.3 Evaluate new product/service inputs and requirements | a score on each (RICE) |
| 2.2.2.4 Formulate new product/service concepts | the concept: the proposal placed in the capability tree, as a category or a capability |
| 2.2.2.5 Identify potential improvements to existing products and services | proposed improvements to live capabilities |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | feedback, a support case or a bug arrives, or the founder names an idea in a meeting |
| End state | every idea is a proposed capability with a score, or declined with a reason |
| Primary output | product-capability |
| Outputs | product-capability (Stored) |
| Inputs | product (function); product-capability (function); bug (function); technology-assessment (own); validation-problem (boundary); stakeholder-profile (boundary); goal (boundary); validation-interview (boundary); validation-feedback (boundary); support-case (boundary); competitor (boundary) |
| Controls | goals (Strategy); venture phase |
| Mechanisms | products agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | ideas waiting for a score; share of proposals that cite a customer source |
| Done conditions | each proposal cites its source (feedback, case, bug or the founder's act) [code: reference check]; each proposal has a score with a method [code: schema decode] |

APQC note (verbatim): "Producing and defining ideologies for new product/service offerings."

### 2.2.3 Define product/service development requirements (APQC 19990)

Definition: Says what each proposed capability must do and meet: functional, interoperability, safety, security, regulatory, standards and experience requirements, the support model after launch, and bundles worth considering. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 2.2.3.1 Define product/service requirements | requirements, each derived from a goal or an obligation and verified by a check, evidence or a person |
| 2.2.3.2 Define post launch support model | the support model as requirements of kind support, and a request to Customer service and Service delivery |
| 2.2.3.3 Identify product/service bundling opportunities | a request to 2.1 (owner of the product card) to consider a bundle |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a capability is proposed with a score above the line, or an obligation or support policy changes |
| End state | every capability selected for building has requirements, each with a verification |
| Primary output | requirement |
| Outputs | requirement (Stored); request: support model (Request); request: consider bundle (Request) |
| Inputs | requirement (own); product-capability (function); goal (boundary); stakeholder-profile (boundary); validation-problem (boundary); constraints (boundary); validation-interview (boundary); obligation (boundary); industry-anatomy (boundary); support-policy (boundary); support-case (boundary); opportunity (boundary); connection (boundary) |
| Controls | obligations (Risk and compliance); the term engine (EE-095) for requirement terms |
| Mechanisms | products agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | requirements without a verification (should be 0); capabilities selected with no requirement |
| Done conditions | each requirement names what it derives from and how it is verified [code: schema decode]; the founder accepted the requirements of each capability [person: signed act] |

APQC note (verbatim): "Encompassing the identification and capture of new product/service requirements or potential improvements to current products/services. Collaborating with members of the supply chain to ensure the feasibility of what is being defined in the requirements. For example, a product with manufacturing requirements that supply chain cannot currently fulfill requires a corporate decision to either upgrade manufacturing capabilities or abandon the new product. Enterprise-level effects and needs must be considered. Depending on the nature of the final product or service, these requirements are often defined as a set of abilities, such as availability or reliability, that influence product development decisions."

### 2.3.1 Design and prototype products and services (APQC 19993)

Definition: Designs and builds each selected capability: assigns the work, writes the business case and design, builds and tests prototypes, removes defects and agrees design work with suppliers. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 2.3.1.1 Assign resources to product/service project | work items for the build, assigned to people or workers, with a request for the project and the team |
| 2.3.1.2 Prepare high-level business case and technical assessment | the business case and technical assessment on the capability |
| 2.3.1.3 Develop product/service design specifications | the design specification on the capability |
| 2.3.1.4 Develop user experience design specifications | the experience specification on the capability |
| 2.3.1.5 Provide warranty-related recommendations | warranty recommendations in the warranty policy (drafted) |
| 2.3.1.6 Document design specifications | the design specification versioned, the superseded one kept |
| 2.3.1.7 Conduct mandatory and elective external reviews | external reviews as evidence on the capability |
| 2.3.1.8 Design products/services | design work items (manufacturing, servicing, upgrades, product data) |
| 2.3.1.9 Build prototypes/proof of concepts | prototype work items with what each showed and cost |
| 2.3.1.10 Develop and test prototype production and/or service delivery process | a request to Capabilities and Service delivery for the trial delivery process |
| 2.3.1.11 Eliminate quality and reliability problems | bugs, found and fixed (today's weekly bug triage is a run of this activity) |
| 2.3.1.12 Conduct in-house product/service testing and evaluate feasibility | test results as work items and bugs |
| 2.3.1.13 Identify design/development performance indicators | design and development indicators as goals on the capability |
| 2.3.1.14 Collaborate on design with suppliers and external partners | a request to Supply chain to work on design with a supplier |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a capability's requirements are accepted, or a bug is reported |
| End state | the capability is building with an accepted design, its work items open or done, and no open P0 or P1 bug |
| Primary output | product-capability |
| Outputs | product-capability (Stored); work-item (Stored); bug (Stored); warranty-policy (Stored); request: project and team (Request); request: delivery process trial (Request); request: supplier collaboration (Request) |
| Inputs | product (function); product-capability (function); requirement (function); work-item (own); bug (own); warranty-policy (own); project (boundary); team-plan (boundary); marketing-design-system (boundary); stakeholder-profile (boundary); validation-pricing (boundary); budget (boundary); supplier (boundary); money-summary (computed) |
| Controls | requirements (2.2); decision rights |
| Mechanisms | products agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | open P0 and P1 bugs; work items done per week; share of capabilities with an accepted design |
| Done conditions | each requirement of the capability is covered by a design or a work item [code: reference check]; no open P0 or P1 bug on the capability [code: count (engine/bugs.ts)]; the founder accepted the design [person: signed act] |

APQC note (verbatim): "Sketching and standardizing product and service based on the market. Analyze the data market competitiveness and innovation attained for the product and service development."

### 2.3.2 Test market for new or revised products and services (APQC 19996)

Definition: Tests a new or changed capability with real customers before launch, and settles its characteristics, business case and technical criteria. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 2.3.2.1 Prepare detailed market study | a compiled market study from Strategy's analysis, competitors and pricing |
| 2.3.2.2 Conduct customer tests and interviews | a request to Strategy (1.1, owner of interviews and feedback) to record the customer tests |
| 2.3.2.3 Finalize product/service characteristics and business cases | finalized characteristics and business case on the capability |
| 2.3.2.4 Finalize technical requirements | finalized technical acceptance criteria on the capability, citing its requirements |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a capability has a working prototype |
| End state | the capability's characteristics and criteria final, and the founder decided to continue, change or stop |
| Primary output | product-capability |
| Outputs | product-capability (Stored); request: record market test (Request); decision: continue, change or stop (Decision) |
| Inputs | product-capability (function); requirement (function); stakeholder-profile (boundary); validation-problem (boundary); validation-plan (boundary); validation-interview (boundary); validation-feedback (boundary); validation-pricing (boundary); market-analysis (boundary); competitor (boundary); opportunity (boundary); product-market-fit (computed); relationship (boundary); market-study (boundary) |
| Controls | pre-registration before results are read (Strategy); decision rights |
| Mechanisms | products agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | customers tested per capability; days from prototype to decision |
| Done conditions | each test has a pre-registration and recorded interviews [code: reference check against Strategy's records]; the continue, change or stop decision is a person's act [code: B6 decision check] |

APQC note (verbatim): "Expanding on the marketplace analysis that took place earlier in the product development lifecycle by testing the market against offerings. The results from this in- depth analysis will help the organization finalize product/service characteristics and technical requirements and also identify any needed changes in the manufacturing and delivery processes that support market delivery. To prepare a detailed market study that accounts for any changes in the global environment, the organization may want to conduct a series of interviews, workshops, and focus groups with potential and existing customers."

### 2.3.3 Prepare for production/service delivery (APQC 19997)

Definition: Makes sure the business can deliver what it built: asks the functions that supply materials, equipment, systems and processes to prepare, watches the first runs and decides that launch procedures are valid. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 2.3.3.1 Design and obtain necessary capabilities/materials and equipment | requests to Supply chain, Assets and IT for materials, equipment and systems |
| 2.3.3.2 Identify requirements for changes to manufacturing/delivery processes | the process changes needed, as requests to Capabilities |
| 2.3.3.3 Request engineering/process change | a request to IT for a change request and to Capabilities for a process change |
| 2.3.3.4 Install and validate production/service delivery process | a request to IT and Service delivery to install and validate, and computed monitoring of the first runs |
| 2.3.3.5 Validate launch procedures | the decision that launch procedures are valid |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the founder decided to continue after the market test, and a version scope is committed |
| End state | every request answered and the launch procedures decided valid |
| Primary output | decision: launch readiness |
| Outputs | decision: launch readiness (Decision); initial-run-monitoring (Computed); request: prepare delivery (Request); request: change (Request) |
| Inputs | product-capability (function); version-scope (function); bug (own); work-item (own); process (boundary); connection (boundary); fixed-asset (boundary); supplier (boundary); purchase-order (boundary); budget (boundary); support-policy (boundary); software-release (boundary) |
| Controls | decision rights; venture phase |
| Mechanisms | code (store, compute, compile); products agent (generate, judge); founder (decide, person store) |
| Measures | days from commit to launch-ready; first runs with a defect |
| Done conditions | every request raised is answered [code: request node state]; the launch readiness decision is a person's act [code: B6 decision check] |

APQC note (verbatim): "Devising business plans and procedures for manufacturing/operations/production and delivery of services offered by the organization. Further in general terms the total amount of output that the manufacturing department is responsible to produce for each period."

### 2.3.4 Define warranty claims (APQC 20089)

Definition: Sets what the business promises when a product fails: the warranty policy, its rules and claim codes, what suppliers cover, the offerings to customers and how they are told. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 2.3.4.1 Determine and document warranty policies | the warranty policy |
| 2.3.4.2 Create and manage warranty rules/claim codes for products | rules and claim codes in the policy |
| 2.3.4.3 Agree on warranty responsibilities with suppliers | a request to Supply chain for supplier warranty terms in the supplier contract |
| 2.3.4.4 Define warranty related offerings for customers | warranty offerings in the policy |
| 2.3.4.5 Communicate warranty policies and offerings | requests to Marketing and Sales and Customer service to communicate it |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a capability is about to launch, or warranty claims cross a line |
| End state | a warranty policy accepted for each product that ships |
| Primary output | warranty-policy |
| Outputs | warranty-policy (Stored); decision: warranty promise (Decision); request: supplier warranty terms (Request); request: communicate warranty (Request) |
| Inputs | warranty-policy (own); product (function); product-capability (function); bug (own); support-policy (boundary); support-case (boundary); obligation (boundary); risk (boundary); validation-pricing (boundary); supplier (boundary); marketing-message (boundary); money-summary (computed) |
| Controls | obligations (consumer law); publication policy |
| Mechanisms | products agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | products shipped without a policy (should be 0); claim codes used per quarter |
| Done conditions | each shipping product has a policy with claim codes [code: reference check]; the promise is a person's decision [code: B6 decision check] |

APQC note (verbatim): "Determining the exact terms and conditions under which specific warranties apply to certain goods or services."

### 2.3.5 Develop recall strategy (APQC 20092)

Definition: Sets how the business would recall a defective product: which hazards could cause one, the procedure, who must be told, and the founder's approval of the notice and the remedy promised. (drafted, person confirms)

APQC names no activities under this process, and none are added.

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a capability is about to launch, or a P0 bug or a risk names a hazard |
| End state | the recall strategy decided; the procedure and hazards requested from their owners |
| Primary output | decision: recall strategy |
| Outputs | decision: recall strategy (Decision); request: recall procedure (Request); request: register hazards (Request) |
| Inputs | product (function); product-capability (function); bug (own); support-policy (boundary); support-case (boundary); obligation (boundary); risk (boundary); supplier (boundary); process (boundary); relationship (boundary) |
| Controls | publication policy; obligations (recall law) |
| Mechanisms | products agent (generate, judge); founder (decide, person store) |
| Measures | shipping products with a recall strategy |
| Done conditions | the strategy is a person's decision [code: B6 decision check]; both requests exist [code: request node exists] |

APQC note (verbatim): "Establishing procedures to handle recalls of defective products."
