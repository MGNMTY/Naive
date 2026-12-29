# Products: the processes of 2.3 Develop products and services

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 2.3.1 Design and prototype products and services (APQC 19993)

Definition: Designs and builds each selected capability: assigns the work, writes the business case and design, builds and tests prototypes, removes defects and agrees design work with suppliers. (drafted, person confirms)

A work item below is a piece of build work kept on the project record, not a record type of its own. A new type is added only if something does not fit (EE-615).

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
| Outputs | product-capability (Stored); project (Stored); bug (Stored); warranty-policy (Stored); request: project and team (Request); request: delivery process trial (Request); request: supplier collaboration (Request) |
| Inputs | product (function); product-capability (function); requirement (function); project (venture); bug (own); warranty-policy (own); team-plan (boundary); marketing-design-system (boundary); stakeholder-profile (boundary); validation-pricing (boundary); budget (boundary); supplier (boundary); money-summary (computed) |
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
| Inputs | product-capability (function); version-scope (function); bug (own); project (venture); process (boundary); connection (boundary); fixed-asset (boundary); supplier (boundary); purchase-order (boundary); budget (boundary); support-policy (boundary); software-release (boundary) |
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
| 2.3.4.2 Create and manage warranty rules/claim codes for products | rules in the policy, and each claim code as a record of its own |
| 2.3.4.3 Agree on warranty responsibilities with suppliers | a request to Supply chain for supplier warranty terms in the supplier contract |
| 2.3.4.4 Define warranty related offerings for customers | warranty offerings in the policy |
| 2.3.4.5 Communicate warranty policies and offerings | requests to Marketing and Sales and Customer service to communicate it |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a capability is about to launch, or warranty claims cross a line |
| End state | a warranty policy accepted for each product that ships |
| Primary output | warranty-policy |
| Outputs | warranty-policy (Stored); warranty-claim-code (Stored); decision: warranty promise (Decision); request: supplier warranty terms (Request); request: communicate warranty (Request) |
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
