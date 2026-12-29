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

Definition: Supply chain gets physical products to customers. It plans what to make, buy, hold and move, buys materials and services from approved suppliers under contract, makes and tests the product, and receives, holds and ships the goods. It owns the supply plans, the supplier list, the orders, the production and quality records, and the stock and shipment records. It runs only once a person has switched it on, on a proposal code computes from the records (the switch, below); 4.2 also runs for a business that only buys services. (drafted, person confirms)

Records the function owns, each a record of its own ([EE-675](../../decisions/EE-675.json)): procurement plans and production orders.

| Child | What it adds |
|---|---|
| 4.1 Plan for and align supply chain resources | the production strategy, the demand the business asks Finance to forecast, the materials plan, the master production schedule, the distribution plan with its constraints and policies, and the quality standards |
| 4.2 Procure materials and services | approved suppliers, supplier contracts, the sourcing and category plans, requisitions and purchase orders, and supplier performance |
| 4.3 Produce/Assemble/Test product | production orders run, lots made and traced, and inspections recorded against the quality standards |
| 4.4 Manage logistics and warehousing | the logistics network, and goods received, held, counted and shipped to the customer's door, returns included |

APQC note (verbatim): "Performing supply chain activities include planning supply chain, procuring materials and services, and managing logistics."

### 4.1 Plan for and align supply chain resources (APQC 10215)

Definition: Decides how supply will meet demand: the production and materials strategy, the demand lines Finance records as the one forecast, the materials plan, the master production schedule, the distribution plan with its constraints and policies, and the quality standards. Owns the supply chain plan records: production strategy, quality standards and items. It reads the bills of materials, which Products writes and owns (decision PD-3 in the Products view). (drafted, person confirms)

Records the group owns, each a record of its own ([EE-641](../../decisions/EE-641.json)): the production strategy, the quality standards and the items.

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

Definition: Buys what the plans call for: governs sourcing, plans categories of spend, selects, approves and contracts suppliers, orders, reconciles, and manages supplier performance. Owns the procurement records (the supplier list) and the requisitions and purchase orders. A supplier's contract is a `contract`, kept by External relationships (EE-598). (drafted, person confirms)

Records the group owns, each a record of its own (EE-641): suppliers, requisitions and purchase orders.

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

Records the group owns, each a record of its own (EE-641): lots and inspections.

| Child | What it adds |
|---|---|
| 4.3.1 Schedule production | production orders scheduled and released with their lots, and maintenance asked of Assets |
| 4.3.2 Produce/Assemble product | production runs recorded (materials consumed, units produced, scrap), equipment faults reported, and computed performance |
| 4.3.3 Perform quality testing | inspections (incoming, in-process, final, calibration), lot dispositions, computed non-conformance trends, and corrective actions asked of Risk and compliance |
| 4.3.4 Maintain production records and manage lot traceability | the lot numbering decision, the use of each lot, and the computed trace |

APQC note (verbatim): "Processing and delivering the finished goods manufactured by the organization. Schedule the production of products. Execute the product production activities. Perform tests to oversee and ensure quality of production. Maintain records of the production process. Track lots."

### 4.4 Manage logistics and warehousing (APQC 10219)

Definition: Moves and holds the goods: sets the logistics network, receives inbound material and returns, runs the warehouse, ships outbound and delivers the last mile. Owns the shipments and stock counts. (drafted, person confirms)

Records the group owns, each a record of its own (EE-641): shipments and stock counts.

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

Each process group has its own page:

- [4.1 Plan for and align supply chain resources](processes-4-1.md): 4.1.1 to 4.1.8
- [4.2 Procure materials and services](processes-4-2.md): 4.2.1 to 4.2.5
- [4.3 Produce/Assemble/Test product](processes-4-3.md): 4.3.1 to 4.3.4
- [4.4 Manage logistics and warehousing](processes-4-4.md): 4.4.1 to 4.4.5
