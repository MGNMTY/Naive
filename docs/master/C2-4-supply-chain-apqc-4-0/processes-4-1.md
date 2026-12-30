# Supply chain: the processes of 4.1 Plan for and align supply chain resources

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 4.1.1 Develop production and materials strategies (APQC 10221)

Definition: Decides how the business gets its physical products made, bought, held and moved: the manufacturing goals, the fulfilment model, capacities, the production network and its supply constraints, the production process and the workplace. It writes Supply chain's own policies; the procedures and the workplace it names are asked of the functions that own them. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 4.1.1.1 Define manufacturing goals | manufacturing goals in production-strategy, each citing a Strategy goal |
| 4.1.1.2 Define labor and materials policies | the labor and materials policy, Supply chain's own |
| 4.1.1.3 Define outsourcing policies | the fulfilment model in production-strategy (make, contract manufacture, buy finished, drop ship; stock held by the business, a partner or no one; who delivers), and the outsourcing policy, Supply chain's own |
| 4.1.1.4 Define capital expense policies | the capital expense policy, Supply chain's own, citing Finance's budget |
| 4.1.1.5 Define capacities | capacities in production-strategy |
| 4.1.1.6 Define production network and supply constraints | the production network and supply constraints in production-strategy |
| 4.1.1.7 Define production process | the production process in production-strategy |
| 4.1.1.8 Define standard operating procedures | a request to Capabilities for each standard operating procedure (its process record) |
| 4.1.1.9 Define production workplace layout and infrastructure | what the production-strategy says of the workplace, and a request to Assets for its layout and infrastructure |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a person switches 4.1 on (proposed at the first physical product), or a goal or product line changes; today's supply-chain intake opens the first run |
| End state | production-strategy accepted by a person with the fulfilment model set for every physical product; its policies approved by a person, and a request raised for every procedure it names |
| Primary output | production-strategy |
| Outputs | production-strategy (Stored); policy (Stored); request: procedure (Request); request: infrastructure (Request) |
| Inputs | goal (boundary); constraints (boundary); product (boundary); budget (boundary); fixed-asset (boundary); supplier (function) |
| Controls | the switch-on decision (a person signed this element on); decision rights; Supply chain's own approved policies |
| Mechanisms | supply chain agent (generate, judge); code (rules, store, compute, compile); founder or a delegated person (decide, approve, sign) |
| Measures | physical products with a fulfilment model; days since the strategy was reviewed |
| Done conditions | every physical product has a fulfilment model [code: reference check against Products' product records]; every policy named is approved [person: signed act]; every procedure named has a request [code: request node exists]; a person accepted the strategy [person: signed act] |

APQC note (verbatim): "Creating strategies for production processes, as well as the process of managing materials. Define production and supply constraints. Design a blueprint of the workplace. Establish rules and regulations regarding the employees, outsourcing of services, and the expenditure to be incurred on the manufacturing capital."

### 4.1.2 Manage demand for products (APQC 10222)

Definition: Says how much of each physical product customers will want and when, and how much can be promised. The demand forecast is part of the business's one forecast (C1 R7): this process supplies the demand lines and the evidence and asks Finance to record them, takes the consensus decision, and computes what can be promised and how accurate the last forecast was. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 4.1.2.1 Develop baseline demand forecasts | baseline demand lines from sales history, carried in the request to Finance |
| 4.1.2.2 Collaborate demand with customers | customer and pipeline evidence (customers, opportunities, sales orders) on the request |
| 4.1.2.3 Develop demand consensus forecast | the consensus forecast, a person's decision taken with Marketing and Sales |
| 4.1.2.4 Determine available to promise | the computed available to promise per product and period |
| 4.1.2.5 Monitor activity against demand forecast and revise forecast | revisions when actual orders leave the forecast band, as a further request to Finance |
| 4.1.2.6 Evaluate and revise demand forecasting approach | a decision on the forecasting method |
| 4.1.2.7 Measure demand forecast accuracy | the computed forecast accuracy |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a planning period ends, a sales order lands outside the forecast band, or 4.1 switches on |
| End state | Finance has recorded a demand forecast for the period from the consensus; available to promise and accuracy compute |
| Primary output | request: demand forecast |
| Outputs | request: demand forecast (Request); decision: consensus forecast and method (Decision); available-to-promise (Computed); forecast-accuracy (Computed) |
| Inputs | product (boundary); opportunity (boundary); sales-order (boundary); forecast (venture); stock-position (computed); production-order (function); relationship (boundary) |
| Controls | the switch-on decision (a person signed this element on); decision rights |
| Mechanisms | supply chain agent (generate, judge); code (rules, store, compute, compile); founder or a delegated person (decide, approve, sign) |
| Measures | forecast accuracy (APQC: demand forecast accuracy); products with a current forecast |
| Done conditions | every active physical product has demand lines for the period [code: count against Products' product records]; the consensus is a person's decision [code: B6 decision check]; accuracy computes against actual sales orders [code: compute leaves evidence] |

APQC note (verbatim): "Forecasting demand for products using secondary research and customer feedback. Refine these forecasts. Inspect the approach used in creating forecasts, and determine its accuracy."

### 4.1.3 Create materials plan (APQC 10223)

Definition: Plans the materials and spares the demand needs: an unconstrained plan first, then a constrained plan once critical materials, specifications and supplier capacity are known. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 4.1.3.1 Create unconstrained plan | the unconstrained materials plan (procurement-plan, kind materials) from the forecast and the bills of materials |
| 4.1.3.2 Collaborate with supplier and contract manufacturers | commitments gathered from suppliers and contract manufacturers (no record: evidence for 4.1.3.3) |
| 4.1.3.3 Identify critical materials and supplier capacity | critical materials on the plan, and a supplier-capacity for what each supplier can make |
| 4.1.3.4 Monitor material specifications | item specifications, and a request to Products for a bill of materials revision (Products writes the bill, decision PD-3) |
| 4.1.3.5 Generate constrained plan | the constrained plan, whose demand lines 4.2.4 turns into requisitions |
| 4.1.3.6 Define production balance and control | the production balance and control rule in production-strategy (parts and builds kept in step) |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a demand forecast is recorded, a bill of materials changes, or a supplier's capacity changes |
| End state | a constrained materials plan accepted, every critical material with a named supply |
| Primary output | procurement-plan |
| Outputs | supplier-capacity (Stored); procurement-plan (Stored); inventory-item (Stored); production-strategy (Stored); request: bill of materials revision (Request) |
| Inputs | forecast (venture); product (boundary); production-strategy (own); supplier (function); supplier-contract (function); purchase-order (function); stock-position (computed); bill-of-materials (boundary) |
| Controls | the switch-on decision (a person signed this element on); labor and materials policy (Supply chain's own, written by 4.1.1.2) |
| Mechanisms | supply chain agent (generate, judge); code (rules, store, compute, compile); founder or a delegated person (decide, approve, sign) |
| Measures | critical materials with a single source; plan lines covered by an approved supplier |
| Done conditions | every bill line names an inventory item [code: reference check]; every critical material names a supplier and a capacity [code: schema decode]; a person accepted the constrained plan [person: signed act] |

APQC note (verbatim): "Developing a scheme that allows for advance planning for the availability of raw materials and spares. Start with an unconstrained plan, and refine based on supply chain realities by identifying critical materials required for production, checking material specifications, and collaborating with all vendors over the supply."

### 4.1.4 Create and manage master production schedule (APQC 10224)

Definition: Keeps the master production schedule: the planned production orders, week by week, that meet the forecast within capacity. The rule that no fact is stored twice gives the schedule as the set of planned production orders, not a second stored record. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 4.1.4.1 Model production network to enable simulation and optimization | a computed model of the production network for simulation |
| 4.1.4.2 Create master production schedule | planned production orders for the horizon |
| 4.1.4.3 Maintain master production schedule | changes to planned orders as demand and supply move |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a demand forecast or the constrained materials plan is accepted, or a week of the short horizon closes |
| End state | planned orders cover the forecast less free stock in every period, within capacity; the schedule compiles |
| Primary output | production-order |
| Outputs | production-order (Stored); production-network-model (Computed); master-production-schedule (Compiled) |
| Inputs | forecast (venture); procurement-plan (function); production-strategy (own); bill-of-materials (boundary); stock-position (computed); available-to-promise (computed) |
| Controls | the switch-on decision (a person signed this element on): the business makes, in house or by contract; capacities in production-strategy |
| Mechanisms | code (rules, store, compute, compile); supply chain agent (generate, judge); founder or a delegated person (decide, approve, sign) |
| Measures | schedule attainment; periods over capacity (should be 0) |
| Done conditions | planned quantity per product and period covers the forecast less free stock, or a person decided the gap [code: sum, or B6 decision check]; no period is over capacity [code: compare with production-strategy] |

APQC note (verbatim): "Taking care of the master production plan. The master production includes creation and implementation of the site-level production plan, as well as management of the inventory that is currently in the production process."

### 4.1.5 Plan distribution requirements (APQC 17042)

Definition: Plans what finished goods must be where, and how they get there: the item and location master data, requirements at each destination, consolidation, replenishment shared with partners, the dispatch and load plans, the cost of supply and the use of capacity. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 4.1.5.1 Maintain master data | item and location master data in inventory-item |
| 4.1.5.2 Determine finished goods inventory requirements at destination | finished goods requirements per destination on the distribution plan |
| 4.1.5.3 Determine product storage facility requirements | storage facility requirements, as a request to Assets when space is short |
| 4.1.5.4 Calculate requirements at destination | the computed net requirement per destination (no record: feeds 4.1.5.7) |
| 4.1.5.5 Calculate consolidation at source | consolidation at source on the plan |
| 4.1.5.6 Manage collaborative replenishment planning | replenishment planned with partners on the plan, naming the partner suppliers |
| 4.1.5.7 Calculate and optimize destination dispatch plan | the destination dispatch plan on the plan |
| 4.1.5.8 Manage dispatch plan attainment | computed dispatch plan attainment, read from shipments |
| 4.1.5.9 Calculate and optimize destination load plans | destination load plans on the plan |
| 4.1.5.10 Manage partner load plan | partner load plans on the plan |
| 4.1.5.11 Manage cost of supply | computed cost of supply (landed cost) per item and destination |
| 4.1.5.12 Manage capacity utilization | computed use of storage and lane capacity |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a demand forecast is recorded, a destination or partner is added, or attainment falls below its line |
| End state | a distribution plan (procurement-plan, kind distribution) accepted with requirements, dispatch and load plans for every destination |
| Primary output | procurement-plan |
| Outputs | procurement-plan (Stored); inventory-item (Stored); dispatch-attainment (Computed); landed-cost (Computed); capacity-utilization (Computed); request: storage facility (Request) |
| Inputs | forecast (venture); sales-order (boundary); lease (boundary); stock-position (computed); supplier (function); shipment (function); purchase-order (function); relationship (boundary) |
| Controls | the switch-on decision (a person signed this element on): the business holds or moves stock |
| Mechanisms | supply chain agent (generate, judge); code (rules, store, compute, compile); founder or a delegated person (decide, approve, sign) |
| Measures | dispatch plan attainment; landed cost per unit |
| Done conditions | every destination has a requirement and a dispatch plan [code: count]; a person accepted the distribution plan [person: signed act] |

APQC note (verbatim): "Maintaining master data of finished products and inventory. Identify the requirements of finished products at the destination, as well as partner requirements. Calculate the consolidation at source. Manage replenishment planning. Create and administer a dispatch plan. Calculate load plans for destinations and partners. Manage the cost of supplying these products. Ensure effective utilization of capacity."

### 4.1.6 Establish distribution planning constraints (APQC 10226)

Definition: Sets the limits the distribution plan must respect: what the facilities, the stock, the transport and the storage can bear. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 4.1.6.1 Establish distribution center layout constraints | distribution center layout constraints on the distribution plan and as a distribution-limit, read from Assets' facilities |
| 4.1.6.2 Establish inventory management constraints | inventory constraints (minimum, maximum, shelf life) on the plan and as a distribution-limit |
| 4.1.6.3 Establish transportation management constraints | transportation constraints (lanes, modes, carriage rules) on the plan and as a distribution-limit |
| 4.1.6.4 Establish storage management constraints | storage constraints (space, height, handling equipment) on the plan and as a distribution-limit |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a distribution plan is drafted, or a facility, lease or carrier changes |
| End state | constraints recorded on the distribution plan and accepted |
| Primary output | procurement-plan |
| Outputs | distribution-limit (Stored); procurement-plan (Stored) |
| Inputs | lease (boundary); fixed-asset (boundary); budget (boundary); inventory-item (own); supplier (function) |
| Controls | the switch-on decision (a person signed this element on): the business holds or moves stock |
| Mechanisms | supply chain agent (generate, judge); founder or a delegated person (decide, approve, sign) |
| Measures | plans with every constraint kind set |
| Done conditions | each of the four constraint kinds is set or marked not applicable with a reason [code: schema decode]; a person accepted the constraints [person: signed act] |

APQC note (verbatim): "Instituting the constraints for planning of distribution process. Create a plan that specifies every element in the distribution process from the blueprint of the distribution centers to how and when the inventory would reach the distribution centers."

### 4.1.7 Review distribution planning policies (APQC 10227)

Definition: Reviews how products are made available and sent, and decides whether the distribution network should change; writes the deployment policy and asks 4.2 for any sourcing relationship. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 4.1.7.1 Review distribution network | a review of the network, ending in a decision to keep or change it |
| 4.1.7.2 Establish sourcing relationships | a request to 4.2, owner of the supplier list, to establish a sourcing relationship the network needs |
| 4.1.7.3 Establish dynamic deployment policies | the dynamic deployment policy, Supply chain's own |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the review date on the distribution plan, or attainment, cost or utilization crosses a line |
| End state | a decision taken on the network; the policy it changes approved by a person, and a request raised for every relationship it changes |
| Primary output | decision: distribution network |
| Outputs | decision: distribution network (Decision); request: sourcing relationship (Request); policy (Stored) |
| Inputs | procurement-plan (function); dispatch-attainment (computed); landed-cost (computed); capacity-utilization (computed); supplier (function) |
| Controls | the switch-on decision (a person signed this element on): the business holds or moves stock; decision rights |
| Mechanisms | code (rules, store, compute, compile); supply chain agent (generate, judge); founder or a delegated person (decide, approve, sign) |
| Measures | days from a crossed line to a decision |
| Done conditions | the decision is a person's signed act [code: B6 decision check]; every change names its request [code: request node exists] |

APQC note (verbatim): "Revisiting and refurbishing the policies for planning the distribution process. Asses the distribution strategies, including how the products are to be made available and sent to different distributors. Set guidelines regarding relationships between the sources and the distribution centers."

### 4.1.8 Develop quality standards and procedures (APQC 10368)

Definition: Sets the quality the product and its materials must meet, the procedure that tests it, and makes sure suppliers receive the specification. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 4.1.8.1 Establish quality targets | quality targets in quality-standard, per product and critical material |
| 4.1.8.2 Develop standard testing procedures | the standard test procedure for each target in quality-standard (sample, method, acceptance) |
| 4.1.8.3 Communicate quality specifications | the compiled quality specification per supplier, and a request to External relationships to send it |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a product or bill of materials is approved, or non-conformance trends or quality support cases cross a line |
| End state | every physical product and critical material has accepted targets and test procedures; specifications sent to the suppliers that make or supply them |
| Primary output | quality-standard |
| Outputs | quality-standard (Stored); quality-specification (Compiled); request: send specification (Request) |
| Inputs | product (boundary); bill-of-materials (boundary); inventory-item (own); support-case (boundary); obligation (boundary); nonconformance-trend (computed) |
| Controls | the switch-on decision (a person signed this element on); regulatory obligations (Risk and compliance) |
| Mechanisms | supply chain agent (generate, judge); founder or a delegated person (decide, approve, sign) |
| Measures | products with accepted quality targets; specifications sent before the first order |
| Done conditions | each target has a test procedure with a sample and an acceptance line [code: schema decode]; a person accepted the standards [person: signed act]; each specification sent is in the out log [code: delivery record exists] |

APQC note (verbatim): "Developing standards and procedures for maintaining the quality of products/services. Establish desired quality targets. Create standardized procedures for the quality. Ensure quality specifications are effectively communicated."
