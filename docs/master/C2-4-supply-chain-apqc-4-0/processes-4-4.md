# Supply chain: the processes of 4.4 Manage logistics and warehousing

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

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
