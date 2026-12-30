# Supply chain: the processes of 4.3 Produce/Assemble/Test product

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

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
| 4.3.2.3 Report maintenance issues | a plant-event for each equipment fault, and a request to Assets for it (a work order) |
| 4.3.2.4 Rerun defective items | reruns of defective units, with scrap counted on the production order |
| 4.3.2.5 Monitor and optimize production process | each plant-alarm, and computed yield and cycle time per order |
| 4.3.2.6 Assess production performance | computed production performance per period |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a production order is released |
| End state | the order finished with units produced and scrapped recorded, and its lot updated |
| Primary output | production-order |
| Outputs | plant-event (Stored); plant-alarm (Stored); production-order (Stored); lot (Stored); production-performance (Computed); request: maintenance (Request) |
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
