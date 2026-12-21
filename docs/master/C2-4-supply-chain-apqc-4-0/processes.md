# Supply chain: the element tree, definitions and processes

Up: [the Supply chain view](README.md)

Re-derived on 2026-12-15 under the metamodel, with Torian's two decisions of 2026-12-21 and the rule results applied (the view's Decisions section). Our definitions are marked (drafted, person confirms). APQC's text is kept word for word as a reference note. PCF 8.0 has four process groups in 4.0 (4.1 to 4.4), 22 processes and 121 activities. No element is added.

## 1. The tree

```mermaid
flowchart TB
  V[0 Venture]
  V --> S[4.0 Manage Supply Chain for Physical Products]
  V -. product form .-> SW{{supply-chain-switch, Computed at 4.0: a proposal}}
  SW -. proposed on, with a reason .-> DC[[switch-on decision, a person's]]
  DC -. switched on .-> S
  S --> G41["4.1 Plan for and align supply chain resources"]
  G41 --> P411["4.1.1 Develop production and materials strategies"]
  G41 --> P412["4.1.2 Manage demand for products"]
  G41 --> P413["4.1.3 Create materials plan"]
  G41 --> P414["4.1.4 Create and manage master production schedule"]
  G41 --> P415["4.1.5 Plan distribution requirements"]
  G41 --> P416["4.1.6 Establish distribution planning constraints"]
  G41 --> P417["4.1.7 Review distribution planning policies"]
  G41 --> P418["4.1.8 Develop quality standards and procedures"]
  S --> G42["4.2 Procure materials and services"]
  G42 --> P421["4.2.1 Provide sourcing governance"]
  G42 --> P422["4.2.2 Develop category plan"]
  G42 --> P423["4.2.3 Select suppliers and develop/maintain contracts"]
  G42 --> P424["4.2.4 Order materials and services"]
  G42 --> P425["4.2.5 Manage suppliers"]
  S --> G43["4.3 Produce/Assemble/Test product"]
  G43 --> P431["4.3.1 Schedule production"]
  G43 --> P432["4.3.2 Produce/Assemble product"]
  G43 --> P433["4.3.3 Perform quality testing"]
  G43 --> P434["4.3.4 Maintain production records and manage lot traceability"]
  S --> G44["4.4 Manage logistics and warehousing"]
  G44 --> P441["4.4.1 Provide logistics governance"]
  G44 --> P442["4.4.2 Plan and manage inbound material flow"]
  G44 --> P443["4.4.3 Operate warehousing"]
  G44 --> P444["4.4.4 Operate outbound transportation"]
  G44 --> P445["4.4.5 Deliver last mile delivery services"]
```

4 process groups, 22 processes, 121 activities (0 amendments). Activity rows name only what each adds.

## 2. Level 1 and level 2: definitions and children

### 4.0 Manage Supply Chain for Physical Products (APQC 20022)

Definition: Supply chain gets physical products to customers. It plans what to make, buy, hold and move, buys materials and services from approved suppliers under contract, makes and tests the product, and receives, holds and ships the goods. It owns the supply plans, the supplier list and supplier contracts, the orders, the production and quality records, and the stock and shipment records. It runs only once a person has switched it on, on a proposal code computes from the records (the switch, below); 4.2 also runs for a business that only buys services. (drafted, person confirms)

Master record (B7): supply-chain/ (function-owned: folders procurement-plans/ and production-orders/)

| Child | What it adds |
|---|---|
| 4.1 Plan for and align supply chain resources | the production strategy, the demand the business asks Finance to forecast, the materials plan, the master production schedule, the distribution plan with its constraints and policies, and the quality standards |
| 4.2 Procure materials and services | approved suppliers, supplier contracts, the sourcing and category plans, requisitions and purchase orders, and supplier performance |
| 4.3 Produce/Assemble/Test product | production orders run, lots made and traced, and inspections recorded against the quality standards |
| 4.4 Manage logistics and warehousing | the logistics network, and goods received, held, counted and shipped to the customer's door, returns included |

APQC note (verbatim): "Performing supply chain activities include planning supply chain, procuring materials and services, and managing logistics."

### 4.1 Plan for and align supply chain resources (APQC 10215)

Definition: Decides how supply will meet demand: the production and materials strategy, the demand lines Finance records as the one forecast, the materials plan, the master production schedule, the distribution plan with its constraints and policies, and the quality standards. Owns the supply chain plan master record: production strategy, quality standards and items. It reads the bills of materials, which Products writes and owns (decision PD-3 in the Products view). (drafted, person confirms)

Master record (B7): supply-chain-plan.json (sections production-strategy, quality-standards, items)

| Child | What it adds |
|---|---|
| 4.1.1 Develop production and materials strategies | the production strategy, including the fulfilment model the switch reads (make, contract manufacture, buy finished, drop ship; where stock is held; who delivers) |
| 4.1.2 Manage demand for products | a request to Finance for the demand forecast, the consensus decision, and the computed available to promise and forecast accuracy |
| 4.1.3 Create materials plan | the materials plan and item specifications, read against Products' bills of materials |
| 4.1.4 Create and manage master production schedule | planned production orders, which together are the master production schedule |
| 4.1.5 Plan distribution requirements | item and location master data and the distribution plan (requirements, dispatch and load plans), with computed attainment, landed cost and utilization |
| 4.1.6 Establish distribution planning constraints | the constraints on the distribution plan (layout, inventory, transport, storage) |
| 4.1.7 Review distribution planning policies | a decision on the distribution network, the deployment policy, and requests for sourcing relationships |
| 4.1.8 Develop quality standards and procedures | the quality standards with their test procedures, and the compiled specification sent to suppliers |

APQC note (verbatim): "Creating strategies for production and materials. Handle the demand for the products of the organization. Develop plans for handling materials. Develop and administer the schedule for master production. Plan for distribution requirements and its constraints by reviewing and assessing distribution policies and performance and by establishing quality standards and procedures."

### 4.2 Procure materials and services (APQC 10216)

Definition: Buys what the plans call for: governs sourcing, plans categories of spend, selects, approves and contracts suppliers, orders, reconciles, and manages supplier performance. Owns the procurement master record (the supplier list) and the supplier contracts, requisitions and purchase orders. (drafted, person confirms)

Master record (B7): procurement.json (section suppliers; folders supplier-contracts/, requisitions/, purchase-orders/)

| Child | What it adds |
|---|---|
| 4.2.1 Provide sourcing governance | the procurement plan, the spend profile, the match of needs to suppliers, and the sourcing policy with its controls, with a request for the contingency plan |
| 4.2.2 Develop category plan | one category plan per category of spend, with its demand and targets |
| 4.2.3 Select suppliers and develop/maintain contracts | approved suppliers and signed supplier contracts, with a request to open the obligations in their terms |
| 4.2.4 Order materials and services | approved requisitions, purchase orders sent, expedited and reconciled, and a request to Finance to pay |
| 4.2.5 Manage suppliers | supplier information kept current, computed supplier performance and delivered quality, a decision on each supplier's status, and replenishment requisitions raised by rule |

APQC note (verbatim): "Creating a plan for procuring materials and services. Develop strategies for sourcing materials and services. Choose the most appropriate suppliers, and develop contracts with them. Order the materials and services as per the requirements. Manage relationships with suppliers."

### 4.3 Produce/Assemble/Test product (APQC 10217)

Definition: Makes and tests the product: schedules, releases and runs production orders, tests to the quality standards, and keeps every lot traceable. Owns the production record: lots and inspections. (drafted, person confirms)

Master record (B7): production.json (no master sections: folders lots/ and inspections/)

| Child | What it adds |
|---|---|
| 4.3.1 Schedule production | production orders scheduled and released with their lots, and maintenance asked of Assets |
| 4.3.2 Produce/Assemble product | production runs recorded (materials consumed, units produced, scrap), equipment faults reported, and computed performance |
| 4.3.3 Perform quality testing | inspections (incoming, in-process, final, calibration), lot dispositions, computed non-conformance trends, and corrective actions asked of Risk and compliance |
| 4.3.4 Maintain production records and manage lot traceability | the lot numbering decision, the use of each lot, and the computed trace |

APQC note (verbatim): "Processing and delivering the finished goods manufactured by the organization. Schedule the production of products. Execute the product production activities. Perform tests to oversee and ensure quality of production. Maintain records of the production process. Track lots."

### 4.4 Manage logistics and warehousing (APQC 10219)

Definition: Moves and holds the goods: sets the logistics network, receives inbound material and returns, runs the warehouse, ships outbound and delivers the last mile. Owns the shipments and stock counts. (drafted, person confirms)

Master record (B7): logistics-and-warehousing.json (no master sections: folders shipments/ and stock-counts/)

| Child | What it adds |
|---|---|
| 4.4.1 Provide logistics governance | the logistics network and reverse logistics on the distribution plan, and the delivery service policy, with requests for outsourcing and measures |
| 4.4.2 Plan and manage inbound material flow | inbound and return shipments, computed inbound performance, and requests for import declarations and return closure |
| 4.4.3 Operate warehousing | receipts, outbound shipments, transfers and stock counts, with the computed stock position, availability and accuracy |
| 4.4.4 Operate outbound transportation | outbound shipments carried and delivered, computed carrier performance and freight audit, and requests to Finance and Assets |
| 4.4.5 Deliver last mile delivery services | last mile deliveries with each customer's requirements, computed delivery quality, and a request for driver shifts |

APQC note (verbatim): "Administering and overseeing all activities related to logistics and warehousing. Outline and establish a strategy for the logistics function. Plan and administer the flow of inbound materials. Administer the operational activities of warehousing and outbound transportation. Manage reverse logistics including returns and exchanges."

### The switch: code proposes, a person switches on

A business may sell physical products, services, both, or neither (software or content only). Code proposes and a person switches on (Torian, 2026-12-21 08:22Z, card cmsg_01TRojivaFzywKqAKrsycdv82a4phDAtuqZXcSjD1V31MM). Code's part is `supply-chain-switch`, a Computed record (B4) worked out at 4.0 on every read, one value per process group and per process, each with its reason and the records it cites. When it proposes an element that no signed decision covers, code raises one decision card (a B6 decision) naming the elements and their reasons. An element runs only after a person decides that card: the signed decision is the switch, and the proposal never switches anything by itself. In the rules below, on means proposed on. (drafted, person confirms)

| Rule | Applies to | Rule as data |
|---|---|---|
| S0 | Facts the switch reads | Products' product records (a physical form, RQ18), 4.1.1's production-strategy (fulfilment model), 4.1.8's quality-standard, and Finance's spend-register. Each is written outside the element it switches, so no element waits on its own output (C1 R3, first producer unblocked). |
| S1 | 4.1 and 4.4.1 on (S2 and S4 narrow parts of them) | some product that is not retired has a physical form. Off reason: no physical product, citing the product ids read. |
| S2 | 4.1.4, 4.3.1, 4.3.2 on | S1, and the fulfilment model says make in house or contract manufacture. Off reason: the business buys finished goods or drop ships. |
| S3 | 4.3.3, 4.3.4 on | S1, and the business makes, or a quality standard asks for incoming inspection or lot tracing. Off reason: no standard asks for testing or tracing. |
| S4 | 4.1.5, 4.1.6, 4.1.7, 4.4.2, 4.4.3 on | S1, and the fulfilment model says stock is held by the business or a partner, or returns come back to it. Off reason: drop ship, no stock held and no returns received. |
| S5 | 4.4.4 on; 4.4.5 on | S1 and goods ship outbound; 4.4.5 only when the fulfilment model says the business delivers its own last mile. Off reason: a partner or marketplace delivers. |
| S6 | 4.2 on | S1, or the business buys services or materials (APQC names services in 4.2, so 4.2 runs for a services business): a supplier or a recurring vendor line in Finance's spend register exists, or another function's request asks to buy. |
| S7 | 4.0 on | any process group is on. Function 5 (Service delivery) uses the same product field: on when some product is a service. A business with both has both on; a business that only sells software or content has neither on, except 4.2 under S6. |
| S8 | The person's switch | code raises a decision card (B6) when a rule proposes an element on and no signed decision covers it, or proposes off an element a person switched on. Only a person decides the card; an agent's decide is held and the element stays as it was. A person may also switch an element on early, or off, with a reason, and the proposal is shown beside the decision. Off elements are not due, raise no requests, and count as off with a reason in coverage (B1, lasting test). |

```mermaid
flowchart LR
  PR[product records, Products 2.0: form] --> R1{S1 any physical product?}
  PS[production-strategy, 4.1.1: fulfilment model] --> R2{S2 to S5}
  QS[quality-standard, 4.1.8] --> R2
  SR[spend-register, Finance 9.0] --> R6{S6 buys anything?}
  R1 -->|yes| G41[4.1 and 4.4.1 proposed on]
  R1 --> R2
  R2 --> G43[4.1.4 to 4.1.7, 4.3.x, 4.4.2 to 4.4.5 proposed on or off]
  R1 --> R6
  R6 --> G42[4.2 proposed on or off]
  PR --> F5{product is a service?} --> S5[function 5 proposed on]
  G41 & G42 & G43 --> DC[decision card, B6]
  DC -->|a person decides| ON[elements switched on]
```

## 3. Level 3: the processes

Outputs are typed per B4: Stored, Computed or Compiled; a Decision is a B6 node and a Request a B8 node. Input sources: own (this process group owns it), function (another group of 4.0, or 4.0 itself, owns it), boundary (another function owns it, declared at 4.0), venture, computed. Every done condition counts toward a verified outcome only when code checked it and left evidence (B11). Every process also has the switch as a control: a person's signed switch-on decision, on code's proposal.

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
| 4.1.1.9 Define production workplace layout and infrastructure | the workplace layout in production-strategy, and a request to Assets for the infrastructure it needs |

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

Definition: Says how much of each physical product customers will want and when, and how much can be promised. The demand forecast is Finance's one forecast (C1 R7): this process supplies the demand lines and the evidence and asks Finance to record them, takes the consensus decision, and computes what can be promised and how accurate the last forecast was. (drafted, person confirms)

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
| Inputs | product (boundary); opportunity (boundary); sales-order (boundary); forecast (boundary); stock-position (computed); production-order (function); relationship (boundary) |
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
| 4.1.3.3 Identify critical materials and supplier capacity | critical materials and supplier capacity on the plan |
| 4.1.3.4 Monitor material specifications | item specifications, and a request to Products for a bill of materials revision (Products writes the bill, decision PD-3) |
| 4.1.3.5 Generate constrained plan | the constrained plan, whose demand lines 4.2.4 turns into requisitions |
| 4.1.3.6 Define production balance and control | the production balance and control rule in production-strategy (parts and builds kept in step) |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a demand forecast is recorded, a bill of materials changes, or a supplier's capacity changes |
| End state | a constrained materials plan accepted, every critical material with a named supply |
| Primary output | procurement-plan |
| Outputs | procurement-plan (Stored); inventory-item (Stored); production-strategy (Stored); request: bill of materials revision (Request) |
| Inputs | forecast (boundary); product (boundary); production-strategy (own); supplier (function); supplier-contract (function); purchase-order (function); stock-position (computed); bill-of-materials (boundary) |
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
| Inputs | forecast (boundary); procurement-plan (function); production-strategy (own); bill-of-materials (boundary); stock-position (computed); available-to-promise (computed) |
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
| Inputs | forecast (boundary); sales-order (boundary); lease (boundary); stock-position (computed); supplier (function); shipment (function); purchase-order (function); relationship (boundary) |
| Controls | the switch-on decision (a person signed this element on): the business holds or moves stock |
| Mechanisms | supply chain agent (generate, judge); code (rules, store, compute, compile); founder or a delegated person (decide, approve, sign) |
| Measures | dispatch plan attainment; landed cost per unit |
| Done conditions | every destination has a requirement and a dispatch plan [code: count]; a person accepted the distribution plan [person: signed act] |

APQC note (verbatim): "Maintaining master data of finished products and inventory. Identify the requirements of finished products at the destination, as well as partner requirements. Calculate the consolidation at source. Manage replenishment planning. Create and administer a dispatch plan. Calculate load plans for destinations and partners. Manage the cost of supplying these products. Ensure effective utilization of capacity."

### 4.1.6 Establish distribution planning constraints (APQC 10226)

Definition: Sets the limits the distribution plan must respect: what the facilities, the stock, the transport and the storage can bear. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 4.1.6.1 Establish distribution center layout constraints | distribution center layout constraints on the distribution plan, read from Assets' facilities |
| 4.1.6.2 Establish inventory management constraints | inventory constraints (minimum, maximum, shelf life) on the plan |
| 4.1.6.3 Establish transportation management constraints | transportation constraints (lanes, modes, carriage rules) on the plan |
| 4.1.6.4 Establish storage management constraints | storage constraints (space, height, handling equipment) on the plan |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a distribution plan is drafted, or a facility, lease or carrier changes |
| End state | constraints recorded on the distribution plan and accepted |
| Primary output | procurement-plan |
| Outputs | procurement-plan (Stored) |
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

### 4.2.1 Provide sourcing governance (APQC 10277)

Definition: Sets how the business buys: the procurement plan, the purchasing requirements, the contingency for a supply failure, the match of needs to supplier capabilities, the spend profile and the savings sought. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 4.2.1.1 Develop procurement plan | the procurement plan (procurement-plan, kind sourcing) |
| 4.2.1.2 Clarify purchasing requirements | purchasing requirements on the plan, and the sourcing policy with its controls (approval limits, competitive quotes), Supply chain's own |
| 4.2.1.3 Establish materials management contingency plans | a request to Risk and compliance for the materials contingency plan |
| 4.2.1.4 Match needs to supply capabilities | the computed match of needs to supplier capabilities |
| 4.2.1.5 Analyze organization’s spend profile | the computed spend profile, from Finance's spend register and the purchase orders |
| 4.2.1.6 Seek opportunities to improve efficiency and value | savings targets on the plan |
| 4.2.1.7 Collaborate with suppliers to align with long term business goals | long-term goals agreed with key suppliers, noted on the plan |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | 4.2 switches on, the budget changes, or the spend profile crosses a line |
| End state | a procurement plan and the sourcing policy accepted; a request raised for the contingency plan |
| Primary output | procurement-plan |
| Outputs | procurement-plan (Stored); spend-profile (Computed); supply-match (Computed); policy (Stored); control (Stored); request: contingency plan (Request) |
| Inputs | spend-register (boundary); budget (boundary); goal (boundary); purchase-order (own); supplier (own); production-strategy (function) |
| Controls | the switch-on decision (a person signed this element on); decision rights (venture) |
| Mechanisms | supply chain agent (generate, judge); code (rules, store, compute, compile); founder or a delegated person (decide, approve, sign) |
| Measures | spend under an approved supplier; savings achieved against target |
| Done conditions | the plan names what to buy, when and from which sources [code: schema decode]; a person accepted the plan [person: signed act] |

APQC note (verbatim): "Creating strategies for procuring materials and services from various sources, and for managing and evaluating categories. Establish a procurement process that describes the approach for obtaining products and purchasing activities. Evaluate the sources. Create sourcing relationships in order to continuously improve. Re-evaluate purchasing activities."

### 4.2.2 Develop category plan (APQC 16636)

Definition: Plans each category of spend: where it stands, what it will need by market or channel, and the cost and margin targets it must meet. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 4.2.2.1 Analyze category/product positioning and performance | the category's position and performance on its category plan (procurement-plan, kind category) |
| 4.2.2.2 Forecast demand for each category by market | the category's demand by market on the plan |
| 4.2.2.3 Assign revenue and margin targets to each category | cost and margin targets on the plan |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a category's spend crosses the line set in the procurement plan, or its review falls due |
| End state | a category plan accepted for every category over the line |
| Primary output | procurement-plan |
| Outputs | procurement-plan (Stored) |
| Inputs | spend-profile (computed); purchase-order (own); supplier (own); forecast (boundary); budget (boundary) |
| Controls | the switch-on decision (a person signed this element on) |
| Mechanisms | supply chain agent (generate, judge); code (rules, store, compute, compile); founder or a delegated person (decide, approve, sign) |
| Measures | spend covered by a category plan |
| Done conditions | every category over the line has a plan [code: count against the spend profile]; a person accepted each plan [person: signed act] |

APQC note (verbatim): "Defining sourcing strategies and plans for categories of materials or services to optimize cost, supply continuity, value, and alignment with organizational requirements and market conditions."

### 4.2.3 Select suppliers and develop/maintain contracts (APQC 10278)

Definition: Chooses suppliers, validates and approves them, and negotiates, signs and keeps their contracts. Supplier contracts are this function's part of the split of contracts by counterparty role (E4). (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 4.2.3.1 Select suppliers | candidate suppliers on the supplier list |
| 4.2.3.2 Certify and validate suppliers | certification and approval: a person approves, and the entry names who |
| 4.2.3.3 Negotiate and establish contracts | the supplier contract, negotiated, signed by a person, with its terms itemised, and a request to Risk and compliance to open the obligations in them |
| 4.2.3.4 Manage contracts | contract upkeep: renewals, notices and amendments |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a plan or a request names a need no approved supplier meets, a contract nears its notice date, or 4.1.7 or 4.4.1 asks for a relationship |
| End state | the supplier approved by a person, and its contract signed or a person's decision that none is needed |
| Primary output | supplier |
| Outputs | supplier (Stored); supplier-contract (Stored); request: open obligations (Request) |
| Inputs | procurement-plan (function); quality-standard (function); risk (boundary); budget (boundary); supplier-performance (computed) |
| Controls | the switch-on decision (a person signed this element on); sourcing policy and its controls (Supply chain's own, written by 4.2.1.2); decision rights |
| Mechanisms | supply chain agent (generate, judge); code (rules, store, compute, compile); founder or a delegated person (decide, approve, sign) |
| Measures | approved suppliers with a current contract; days from need to approved supplier |
| Done conditions | each approved supplier names the person who approved it [code: schema decode]; each signed contract has its terms itemised and an obligation request [code: reference check]; signing is a person's act [person: signed act] |

APQC note (verbatim): "Evaluating supplier options to select the most effective and efficient suppliers. Validate selected suppliers. Establish and manage supplier contracts."

### 4.2.4 Order materials and services (APQC 10279)

Definition: Turns needs into orders: reviews and approves requisitions, gets quotes, raises and sends purchase orders, chases them, reconciles them against receipt and invoice, and resolves exceptions. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 4.2.4.1 Process/Review requisitions | requisitions from the materials plan's demand and from people's asks |
| 4.2.4.2 Approve requisitions | approval of each requisition by a person (decision class spend-money) |
| 4.2.4.3 Solicit supplier quotes | supplier quotes kept as evidence on the requisition |
| 4.2.4.4 Create/Distribute purchase orders | the purchase order, approved by a person, and a request to External relationships to send it |
| 4.2.4.5 Expedite orders and satisfy inquiries | expedited orders: status and dates on the purchase order |
| 4.2.4.6 Reconcile purchase orders | reconciliation: the order matched to its receipt (shipment) and the supplier's invoice, closed, and a request to Finance to pay |
| 4.2.4.7 Research/Resolve order exceptions | exceptions resolved on the purchase order |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a requisition is raised, a supplier confirms or misses a date, or a receipt or invoice arrives |
| End state | every approved requisition has a purchase order, and every received order is matched and closed or has an open exception |
| Primary output | purchase-order |
| Outputs | requisition (Stored); purchase-order (Stored); request: send purchase order (Request); request: pay (Request) |
| Inputs | procurement-plan (function); supplier (own); supplier-contract (own); budget (boundary); inventory-item (function); shipment (function); invoice (boundary) |
| Controls | the switch-on decision (a person signed this element on); sourcing policy and its controls (Supply chain's own, written by 4.2.1.2); spend-money decision class |
| Mechanisms | supply chain agent (generate, judge); code (rules, store, compute, compile); founder or a delegated person (decide, approve, sign) |
| Measures | purchase order cycle time; orders matched first time |
| Done conditions | each order cites an approved requisition and an approved supplier [code: reference check]; each approval is a person's act [code: B6 decision check]; each closed order matches receipt and invoice within tolerance [code: three-way match] |

APQC note (verbatim): "Creating and approving requisitions and distributing purchase orders accordingly. Hasten the procurement process to satisfy internal needs."

### 4.2.5 Manage suppliers (APQC 10280)

Definition: Keeps the supplier information current, rates each supplier on delivery, quality and price, decides its status, and keeps materials flowing to production and stock by rule. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 4.2.5.1 Monitor/Manage supplier information | supplier information kept current (certifications, lead times, minimum orders) |
| 4.2.5.2 Prepare/Analyze procurement and supplier performance | computed supplier performance, and a person's decision to keep, put on condition, suspend or retire |
| 4.2.5.3 Support inventory and production processes | replenishment requisitions raised by rule when free stock reaches the reorder point |
| 4.2.5.4 Monitor quality of product delivered | computed quality of product delivered, from incoming inspections |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a supplier's review date, a late or rejected delivery, or free stock at a reorder point |
| End state | every active supplier rated in the period; every status change a person's decision |
| Primary output | supplier |
| Outputs | supplier (Stored); requisition (Stored); supplier-performance (Computed); delivered-quality (Computed); decision: supplier status (Decision) |
| Inputs | purchase-order (own); shipment (function); inspection (function); inventory-item (function); stock-position (computed); support-case (boundary) |
| Controls | the switch-on decision (a person signed this element on); decision rights |
| Mechanisms | code (rules, store, compute, compile); supply chain agent (generate, judge); founder or a delegated person (decide, approve, sign) |
| Measures | supplier on-time delivery; supplier defect rate |
| Done conditions | each active supplier has a computed rating for the period [code: count]; each suspension or retirement is a person's decision [code: B6 decision check] |

APQC note (verbatim): "Collecting and analyzing new information in order to track and rate suppliers through a supplier information management system."

### 4.3.1 Schedule production (APQC 10303)

Definition: Plans the line and the detailed schedule, creates and releases production orders with their lots, and asks Assets for the maintenance the schedule needs. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 4.3.1.1 Model and simulate plant | a computed model of the plant for simulation |
| 4.3.1.2 Generate line level plan | the line level plan on the production orders |
| 4.3.1.3 Generate detailed schedule | the detailed schedule (start dates) on the production orders |
| 4.3.1.4 Schedule production orders and create lots | production orders scheduled and their lots created |
| 4.3.1.5 Plan for preventive maintenance | a request to Assets for preventive maintenance in its maintenance plan |
| 4.3.1.6 Request unplanned maintenance | a request to Assets for unplanned maintenance (a work order) |
| 4.3.1.7 Release production orders and create lots | production orders released and lots opened |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | planned production orders enter the short horizon, or equipment availability changes |
| End state | every order in the horizon scheduled and released, or held with a reason |
| Primary output | production-order |
| Outputs | production-order (Stored); lot (Stored); plant-model (Computed); request: maintenance (Request) |
| Inputs | production-order (function); bill-of-materials (boundary); production-strategy (function); inventory-item (function); stock-position (computed); fixed-asset (boundary) |
| Controls | the switch-on decision (a person signed this element on): the business makes, in house or by contract |
| Mechanisms | code (rules, store, compute, compile); supply chain agent (generate, judge); founder or a delegated person (decide, approve, sign) |
| Measures | schedule adherence |
| Done conditions | every released order has its materials free in stock or on order [code: compare with stock position]; every released order has a lot [code: reference check] |

APQC note (verbatim): "Scheduling the production of final products. Generate a detailed schedule plan. Create and release production orders and lots. Schedule the planned and unplanned maintenance orders."

### 4.3.2 Produce/Assemble product (APQC 10304)

Definition: Makes the product to the schedule: issues materials, runs the order, reports equipment faults, reruns defective units and measures the run. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 4.3.2.1 Manage raw material inventory | materials issued to the order, as consumed lots on the lot produced |
| 4.3.2.2 Execute detailed line schedule | the run: started, finished and units produced on the production order |
| 4.3.2.3 Report maintenance issues | a request to Assets for each equipment fault (a work order) |
| 4.3.2.4 Rerun defective items | reruns of defective units, with scrap counted on the production order |
| 4.3.2.5 Monitor and optimize production process | computed yield and cycle time per order (no record) |
| 4.3.2.6 Assess production performance | computed production performance per period |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a production order is released |
| End state | the order finished with units produced and scrapped recorded, and its lot updated |
| Primary output | production-order |
| Outputs | production-order (Stored); lot (Stored); production-performance (Computed); request: maintenance (Request) |
| Inputs | production-order (function); lot (own); bill-of-materials (boundary); inventory-item (function); quality-standard (function); fixed-asset (boundary) |
| Controls | the switch-on decision (a person signed this element on): the business makes, in house or by contract |
| Mechanisms | person on the floor (make, count, inspect, pick, pack, deliver), declaring writes like any step; partner feed (contract manufacturer, warehouse, carrier), imported through the door; code (rules, store, compute, compile) |
| Measures | first pass yield; production cycle time |
| Done conditions | produced plus scrapped is accounted against the quantity asked [code: sum]; every consumed lot exists [code: reference check] |

APQC note (verbatim): "Manufacturing the product. Convert the raw materials to develop consumer-ready products. Manage the raw materials to implement the detailed production schedule. Reproduce defectives to establish and remediate cause. Ensure production optimization and benchmark performance."

### 4.3.3 Perform quality testing (APQC 10369)

Definition: Tests to the standard procedure: calibrates the test equipment, inspects incoming, in-process and final goods, keeps samples, records results, follows trends and finds root causes. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 4.3.3.1 Calibrate test equipment | calibration inspections of test equipment |
| 4.3.3.2 Perform testing using the standard testing procedure | inspections run to the standard test procedure (incoming, in-process, final) |
| 4.3.3.3 Manage quality samples | quality samples taken and kept, on the inspection |
| 4.3.3.4 Record test results | results recorded, and the lot's disposition set (accept, quarantine, rework, reject) |
| 4.3.3.5 Track and analyze non-conformance trends | computed non-conformance trends |
| 4.3.3.6 Perform root cause analysis | root cause analysis, with a request to Risk and compliance for the corrective action |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a lot is produced, an inbound delivery is received where a quality standard asks for incoming inspection, or a calibration falls due |
| End state | every lot that needs one has an inspection verdict, and every rejection has a root cause or an open request |
| Primary output | inspection |
| Outputs | inspection (Stored); lot (Stored); nonconformance-trend (Computed); request: corrective action (Request) |
| Inputs | quality-standard (function); lot (own); production-order (function); shipment (function); fixed-asset (boundary); support-case (boundary) |
| Controls | the switch-on decision (a person signed this element on): a quality standard applies; no result reported from equipment past its calibration date |
| Mechanisms | person on the floor (make, count, inspect, pick, pack, deliver), declaring writes like any step; code (rules, store, compute, compile); supply chain agent (generate, judge); founder or a delegated person (decide, approve, sign) |
| Measures | first pass yield; defects per lot |
| Done conditions | each inspection cites the procedure and acceptance line it used [code: reference check]; no inspection uses equipment past calibration [code: date check]; each concession is a person's decision [code: B6 decision check] |

APQC note (verbatim): "Executing tests to evaluate the quality of the products manufactured. Calibrate the test equipment. Conduct the actual tests. Record the results and outcomes of the quality test conducted."

### 4.3.4 Maintain production records and manage lot traceability (APQC 10370)

Definition: Keeps production records so every lot can be traced: decides the lot numbering system, says where and how each lot may be used, and traces any lot to its inputs and its customers. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 4.3.4.1 Determine lot numbering system | a decision on the lot numbering system, which code then applies |
| 4.3.4.2 Determine lot use | lot use: where, how and when each lot may be used, supplier lots registered at receipt, and the computed trace |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | production or incoming lot tracing first switches on, a lot is created, or a recall asks where units went |
| End state | every lot links its production order or purchase order, and a trace from any lot computes |
| Primary output | lot |
| Outputs | lot (Stored); decision: lot numbering (Decision); lot-trace (Computed) |
| Inputs | production-order (function); purchase-order (function); shipment (function); inspection (own); recall (boundary); obligation (boundary) |
| Controls | the switch-on decision (a person signed this element on): lots are traced; regulatory obligations (Risk and compliance) |
| Mechanisms | code (rules, store, compute, compile); founder or a delegated person (decide, approve, sign) |
| Measures | lots traced end to end; time to answer a trace |
| Done conditions | every lot links its source order [code: reference check]; a trace from any lot reaches every shipment that carried it [code: graph walk leaves evidence] |

APQC note (verbatim): "Perpetuating the production records by systematically documenting and using it to ensure the effective management of lots. Determine the lot numbering system and its use. (The lot number enables tracking of the constituent parts, as well as labor and equipment records involved in the manufacturing of a product. It enables manufacturers and to perform quality control checks, calculate expiration dates, and issue corrections of their production output.)"

### 4.4.1 Provide logistics governance (APQC 10338)

Definition: Sets the logistics strategy: turns customer service requirements into logistics requirements, designs the network, decides what to outsource, writes the delivery service policy, asks for the measures, optimizes transport, and sets the reverse logistics strategy. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 4.4.1.1 Translate customer service requirements into logistics requirements | logistics requirements, read from Customer service's support policy, on the distribution plan |
| 4.4.1.2 Design logistics network | the logistics network on the distribution plan |
| 4.4.1.3 Communicate outsourcing needs | a request to 4.2, owner of the supplier list, to source a carrier, warehouse or fulfilment partner |
| 4.4.1.4 Develop and maintain delivery service policy | the delivery service policy, Supply chain's own |
| 4.4.1.5 Optimize transportation schedules and costs | computed transport schedules and cost |
| 4.4.1.6 Define key performance measures | a request to Capabilities for the logistics measures |
| 4.4.1.7 Define reverse logistics strategy | the reverse logistics strategy on the distribution plan |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | 4.4 switches on, Customer service's support policy changes, or transport cost crosses a line |
| End state | the logistics network and reverse logistics accepted on the distribution plan; the delivery service policy approved; requests raised for outsourcing and measures |
| Primary output | procurement-plan |
| Outputs | procurement-plan (Stored); transport-cost (Computed); request: outsourcing (Request); policy (Stored); request: measures (Request) |
| Inputs | support-policy (boundary); production-strategy (function); procurement-plan (function); shipment (own); supplier (function); relationship (boundary) |
| Controls | the switch-on decision (a person signed this element on): the business holds or moves stock; decision rights |
| Mechanisms | supply chain agent (generate, judge); code (rules, store, compute, compile); founder or a delegated person (decide, approve, sign) |
| Measures | transport cost per unit shipped; perfect order rate |
| Done conditions | each support policy promise maps to a logistics requirement [code: reference check]; a person accepted the network [person: signed act] |

APQC note (verbatim): "Outlining the strategy for managing logistics. Translate customer requirements logistic requirements. Create an efficient logistic network and outsourcing portions of logistics activities. Design a logistics strategy that optimizes transportation costs and schedule. Define key performance indicators."

### 4.4.2 Plan and manage inbound material flow (APQC 20936)

Definition: Brings material in: plans and manages inbound receipts against orders, measures inbound delivery, and handles returned products and their disposition. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 4.4.2.1 Plan inbound material receipts | expected inbound shipments from open purchase orders |
| 4.4.2.2 Manage inbound material flow | inbound flow managed on the shipment (dates, carrier), and a request to Finance for each import declaration |
| 4.4.2.3 Monitor inbound delivery performance | computed inbound delivery performance |
| 4.4.2.4 Manage flow of returned products | inbound return shipments against authorised returns |
| 4.4.2.5 Manage disposition of returned products | the disposition of each returned unit on its shipment line (restock, repair, salvage, scrap), and a request to Customer service to close the return |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a purchase order is confirmed, or a return is authorised |
| End state | every inbound shipment arrived or exceptioned; every returned unit has a disposition |
| Primary output | shipment |
| Outputs | shipment (Stored); inbound-performance (Computed); request: customs declaration (Request); request: close return (Request) |
| Inputs | purchase-order (function); supplier (function); supplier-contract (function); return-authorisation (boundary) |
| Controls | the switch-on decision (a person signed this element on): the business holds or moves stock |
| Mechanisms | code (rules, store, compute, compile); supply chain agent (generate, judge); person on the floor (make, count, inspect, pick, pack, deliver), declaring writes like any step; partner feed (contract manufacturer, warehouse, carrier), imported through the door |
| Measures | inbound on-time rate; returns dispositioned within the window |
| Done conditions | each inbound shipment cites its purchase order or return [code: reference check]; each returned unit has a disposition [code: schema decode] |

APQC note (verbatim): "Creating and executing a strategy for all the internal activities related to the flow/transfer of inbound materials. This process includes planning inbound material receipts, managing inbound material flow, monitoring inbound delivery performance, managing the flow of returned products, controlling the quality of returned parts, and salvaging or repairing returned products."

### 4.4.3 Operate warehousing (APQC 10340)

Definition: Runs the stock: tracks where it is deployed, receives and stores deliveries, tracks availability, picks, packs and ships orders, counts, follows partners' performance, manages finished goods and moves stock between places. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 4.4.3.1 Manage and track inventory deployment | the computed stock position by item, lot and place (on hand and committed, derived from counts, shipments and orders) |
| 4.4.3.2 Receive, inspect, and store inbound deliveries | receipt of inbound deliveries on the shipment, which starts a run of 4.3.3 where a quality standard asks for incoming inspection |
| 4.4.3.3 Track product availability | computed product availability (free stock per product) |
| 4.4.3.4 Pick, pack, and ship product for delivery | outbound shipments picked, packed and shipped against sales orders |
| 4.4.3.5 Track inventory accuracy | stock counts, and computed inventory accuracy |
| 4.4.3.6 Track third-party logistics storage and shipping performance | the partner's reported counts, and computed third-party performance |
| 4.4.3.7 Manage physical finished goods inventory | stock counts that move units to damaged, expired or quarantined |
| 4.4.3.8 Manage warehouse transfers | transfer shipments between places |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a delivery arrives, a sales order is accepted, or a count falls due |
| End state | every receipt and pick recorded on a shipment; every item counted in its cycle; the stock position computes |
| Primary output | stock-count |
| Outputs | stock-count (Stored); shipment (Stored); stock-position (Computed); product-availability (Computed); inventory-accuracy (Computed); third-party-performance (Computed) |
| Inputs | shipment (own); sales-order (boundary); inventory-item (function); lot (function); purchase-order (function); production-order (function); supplier (function); procurement-plan (function) |
| Controls | the switch-on decision (a person signed this element on): stock is held by the business or a partner |
| Mechanisms | person on the floor (make, count, inspect, pick, pack, deliver), declaring writes like any step; partner feed (contract manufacturer, warehouse, carrier), imported through the door; code (rules, store, compute, compile); supply chain agent (generate, judge) |
| Measures | inventory accuracy; order pick accuracy |
| Done conditions | every item is counted within its cycle [code: date check]; every outbound shipment cites a sales order [code: reference check] |

APQC note (verbatim): "Tracking the inventory deployment. Accept and store products. Ship the products. Measure the accuracy of the inventory. Assess the performance of the outsourced logistics activities."

### 4.4.4 Operate outbound transportation (APQC 10341)

Definition: Carries outbound goods: plans and runs transport and delivery, tracks carrier performance, asks Assets for the vehicles the business runs, and audits carrier invoices. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 4.4.4.1 Plan, transport, and deliver outbound product | outbound shipments planned, carried and delivered, and a request to Finance for each export declaration |
| 4.4.4.2 Track carrier delivery performance | computed carrier delivery performance |
| 4.4.4.3 Manage transportation fleet | a request to Assets for the vehicles the business runs |
| 4.4.4.4 Process and audit carrier invoices and documents | a computed audit of carrier invoices against shipments, and a request to Finance for each discrepancy |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a shipment is packed, or a carrier invoice arrives |
| End state | every outbound shipment delivered or exceptioned; every carrier invoice audited |
| Primary output | shipment |
| Outputs | shipment (Stored); carrier-performance (Computed); freight-audit (Computed); request: customs declaration (Request); request: fleet (Request); request: invoice discrepancy (Request) |
| Inputs | sales-order (boundary); invoice (boundary); fixed-asset (boundary); supplier (function); procurement-plan (function); relationship (boundary) |
| Controls | the switch-on decision (a person signed this element on): the business ships outbound |
| Mechanisms | code (rules, store, compute, compile); supply chain agent (generate, judge); person on the floor (make, count, inspect, pick, pack, deliver), declaring writes like any step; partner feed (contract manufacturer, warehouse, carrier), imported through the door |
| Measures | carrier on-time delivery; freight cost per shipment |
| Done conditions | each delivered shipment has an arrival date and outcome [code: schema decode]; each carrier invoice is matched to its shipments [code: match leaves evidence] |

APQC note (verbatim): "Creating a plan that specifies the schedule and system for transportation and delivery of the outbound products, as well as tracking the performance of the carrier delivery system. Conduct vehicle management and processing of all carrier-related documents."

### 4.4.5 Deliver last mile delivery services (APQC 21617)

Definition: Delivers to the individual customer's door when the business does its own last mile: confirms the customer's requirements, schedules the driver or courier, delivers and checks the delivery's quality. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 4.4.5.1 Confirm specific last mile delivery service requirements for individual customer | the customer's delivery requirements on the shipment (window, access, handover) |
| 4.4.5.2 Identify and schedule resources to meet last mile delivery requirements | the driver or courier and slot on the shipment, and a request to Human capital for own drivers' shifts |
| 4.4.5.3 Provide last mile delivery service to specific customers | the delivery and its outcome on the shipment |
| 4.4.5.4 Ensure quality of last mile delivery | computed last mile quality, read with support cases about deliveries |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | an outbound shipment needs last mile delivery |
| End state | the delivery made or exceptioned with its outcome, and its quality computed |
| Primary output | shipment |
| Outputs | shipment (Stored); last-mile-quality (Computed); request: shift schedule (Request) |
| Inputs | sales-order (boundary); support-case (boundary); supplier (function); relationship (boundary) |
| Controls | the switch-on decision (a person signed this element on): the business delivers its own last mile |
| Mechanisms | person on the floor (make, count, inspect, pick, pack, deliver), declaring writes like any step; code (rules, store, compute, compile); supply chain agent (generate, judge) |
| Measures | first attempt delivery rate; delivery complaints per hundred deliveries |
| Done conditions | each delivery has its customer's requirements and an outcome [code: schema decode] |

APQC note (verbatim): "Validating specific service requirements for individual customers. Determine and schedule resource to fulfill these requirements. Provide service to specific individual customers. Ensure the quality of service delivery."

