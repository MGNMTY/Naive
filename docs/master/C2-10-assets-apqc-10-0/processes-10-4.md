# Assets: the processes of 10.4 Manage asset end-of-life

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 10.4.1 Develop exit strategy (APQC 10952)

Definition: Watches each asset against its useful life, warranty and lease end, and puts a costed keep, repair, replace or let-go proposal to the founder before it fails or lapses. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 10.4.1.1 Monitor useful life of assets | a computed watchlist of items near the end of their life, warranty or lease (the monthly warranty check is a run of this activity) |
| 10.4.1.2 Perform cost vs. benefit analysis for replacement | the cost and benefit of each option as evidence on the decision, and a replacement request to the capital program |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the monthly review, or an item crosses its life, warranty or repair-cost line |
| End state | every item on the watchlist has a decision taken, or open with a date |
| Primary output | decision: asset disposition |
| Outputs | decision: asset disposition (Decision); end-of-life-watchlist (Computed); request: replacement (Request); decision-record (Stored); request (Stored) |
| Inputs | fixed-asset (function); work-order (function); lease (function); capital-plan (function, lines of the maintenance-plan); maintenance-plan |
| Controls | decision rights (spend-money, set-priorities) |
| Mechanisms | code (store, compute, compile); assets agent (generate, judge); founder (decide, person store) |
| Measures | items past life with no decision (should be 0) |
| Done conditions | every watchlist item has a decision node [code: reference check]; each decision is a person's act, or a rule settles it and it is not a one-way door [code: B6 decision check] |

APQC note (verbatim): "Creating a strategy for managing asset exits."

### 10.4.2 Decommission productive assets (APQC 19258)

Definition: Takes an asset out of service safely: nothing still depends on it, its data is destroyed with evidence, the costs that ran with it stop, and its record says when and why it left service. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a disposition decision retires the item, or a replacement is commissioned (the monthly disposal step is a run of this process) |
| End state | the item is in storage or disposed, with wipe evidence where it held data |
| Primary output | fixed-asset |
| Outputs | fixed-asset (Stored); decision: destroy data (Decision); request: end connections (Request); request: stop spend (Request) |
| Inputs | fixed-asset (function); lease (function); connection (boundary) |
| Controls | decision rights (irreversible-data-change, cancel-or-downgrade) |
| Mechanisms | assets agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | items disposed with wipe evidence |
| Done conditions | an item that held data is disposed only with wipe evidence [code: schema decode (disposal.wiped)]; data destruction is a person's signed act [code: B6 decision check] |

APQC note (verbatim): "Retiring assets that are no longer viable to the business. Decommission assets that are no longer in working order, are out of date, or whose maintenance exceeds the cost of replacement."

### 10.4.3 Perform sale or trade (APQC 10953)

Definition: Sells or trades an asset at a price the founder agrees, after its data is destroyed, and closes its record with the method and the proceeds. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a disposition decision says sell or trade |
| End state | the item has gone and its record is closed with method, proceeds and evidence |
| Primary output | fixed-asset |
| Outputs | fixed-asset (Stored); decision: sale (Decision); request: record proceeds (Request) |
| Inputs | fixed-asset (function) |
| Controls | decision rights (ownership-or-control, irreversible-data-change) |
| Mechanisms | assets agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | proceeds against the valuation |
| Done conditions | an item is sold only after its wipe [code: schema decode (disposal.wiped)]; the price is a person's signed act [code: B6 decision check] |

APQC note (verbatim): "Performing the sale of assets. Achieve and complete the sale process. Deliver the end product to the customers."

### 10.4.4 Manage take-back centers (APQC 12717)

Definition: Keeps the routes by which makers, retailers and recyclers take items back, uses them for disposals, and asks for a plan to take back the business's own product when it sells one. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a disposition decision names take-back, or the business starts selling a physical product |
| End state | every class of item the business disposes of has a recorded route |
| Primary output | take-back-route |
| Outputs | take-back-route (Stored); fixed-asset (Stored); request: product take-back (Request) |
| Inputs | fixed-asset (function); product (boundary) |
| Controls | decision rights (legal-or-terms) |
| Mechanisms | assets agent (generate, judge); founder (decide, person store) |
| Measures | classes with a route |
| Done conditions | each route has what it accepts, pays and requires, with a source [code: schema decode]; each item sent by a route carries its certificate [code: schema decode] |

APQC note (verbatim): "Managing locations where end-of-life assets are evaluated for decommissioning, disassembly, recycling, etc."

### 10.4.5 Dismantle assets (APQC 21579)

Definition: Breaks an asset into parts, removes hazardous and data-holding parts first, records where each part goes, and closes the whole item's record. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a disposition decision says dismantle |
| End state | every part has a disposition entry and the parent record is closed |
| Primary output | part-disposition |
| Outputs | part-disposition (Stored); fixed-asset (Stored); decision: destroy data (Decision); safe-work-permit (Stored) |
| Inputs | fixed-asset (function); hazardous-substance (function); risk (boundary) |
| Controls | decision rights (irreversible-data-change, legal-or-terms) |
| Mechanisms | assets agent (generate, judge); founder (decide, person store) |
| Measures | parts recovered for reuse |
| Done conditions | every part has a disposition entry citing the parent [code: reference check]; the parent is closed only after its data-holding parts are wiped [code: schema decode] |

APQC note (verbatim): "Dismantling an asset into manageable parts. The parts may follow different dispositions, such as resale, reuse, recycle, etc."

### 10.4.6 Track parts (APQC 21580)

Definition: Keeps the audit trail of every part taken from an end-of-life asset: where it came from, why it went where it went, and where it is now. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a part is recorded, used or moved |
| End state | every part has a source, a reason and a destination |
| Primary output | part-disposition |
| Outputs | part-disposition (Stored) |
| Inputs | part-disposition (own); fixed-asset (function) |
| Controls | none |
| Mechanisms | code (store, compute, compile); assets agent (generate, judge) |
| Measures | parts with a full trail |
| Done conditions | every entry names its source asset, reason and destination [code: schema decode plus reference check] |

APQC note (verbatim): "Tracking the disposition of all parts from end-of-life assets. Tracking should provide an audit trail to include source, rational for disposition, and destination."

### 10.4.7 Recycle parts (APQC 21581)

Definition: Recycles parts and items by a named route, within the rules, after their data is destroyed, and keeps the receipt. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a disposition says recycle |
| End state | the route is used and its certificate or weight receipt is recorded |
| Primary output | part-disposition |
| Outputs | part-disposition (Stored); fixed-asset (Stored) |
| Inputs | part-disposition (own); fixed-asset (function); obligation (boundary) |
| Controls | decision rights (irreversible-data-change, spend-money) |
| Mechanisms | assets agent (generate, judge); founder (decide, person store) |
| Measures | share recycled by a certified route |
| Done conditions | nothing that held data leaves without wipe evidence [code: schema decode]; each recycled part or item names its certificate [code: schema decode] |

APQC note (verbatim): "Recycling parts in accordance with legal, regulatory, and social/environmental responsibilities."

### 10.4.8 Ship hazardous material (APQC 12721)

Definition: Prepares anything the carriers treat as hazardous for shipment, has a named person sign its declaration, and asks Supply chain to ship and track it. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | an item to be sent contains something a carrier treats as hazardous |
| End state | the declaration is signed by a person and the shipment request is accepted |
| Primary output | request: ship hazardous material |
| Outputs | request: ship hazardous material (Request); hazardous-substance (Stored); decision: sign declaration (Decision) |
| Inputs | hazardous-substance (own); fixed-asset (function); supplier (boundary); risk (boundary) |
| Controls | carrier and transport rules for dangerous goods; decision rights (legal-or-terms) |
| Mechanisms | assets agent (generate, judge); founder (decide, person store) |
| Measures | shipments refused by a carrier (should be 0) |
| Done conditions | each substance shipped has a UN number and a proper shipping name [code: schema decode]; the declaration is signed by a named person [code: B6 decision check] |

APQC note (verbatim): "Planning, conducting, and tracking shipment of hazardous materials."

### 10.4.9 Provide government reporting (APQC 12722)

Definition: Lists the reports a government requires about the business's assets, waste and disposals, drafts each from the records, and asks Risk and compliance to have a person file it. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | an obligation to report falls due |
| End state | each due return is drafted and its filing request accepted |
| Primary output | asset-return |
| Outputs | asset-return (Compiled); request: file return (Request); request (Stored) |
| Inputs | obligation (boundary); fixed-asset (function); lease (function); waste-manifest (own); part-disposition (own) |
| Controls | publication policy; only a person files with a government body |
| Mechanisms | code (store, compute, compile); assets agent (generate, judge) |
| Measures | returns drafted before their due date |
| Done conditions | every figure in a return cites a record [code: citation check]; every due return has a filing request [code: request node exists] |

APQC note (verbatim): "Preparing and distributing government reports."

### 10.4.10 Perform abandonment (APQC 21582)

Definition: Leaves a site safely and lawfully: clears and secures it, restores it to what the lease or the regulator requires, has it monitored as long as required, and hands it over with written acceptance. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 10.4.10.1 Demolish and secure | work orders (demolition, making safe) |
| 10.4.10.2 Restore site | work orders (restoration) against the lease's restoration clause |
| 10.4.10.3 Monitor site for duration of time required by regulators | a request to Risk and compliance to hold the monitoring obligation |
| 10.4.10.4 Prepare handover to new operator or landowner | the lease ended, keys returned on their access grants, items left behind closed on the register, and the compiled handover pack |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the founder decides to leave a site |
| End state | the site is handed over with written acceptance and its lease ended |
| Primary output | lease |
| Outputs | lease (Stored); work-order (Stored); access-grant (Stored); fixed-asset (Stored); handover-pack (Compiled); request: monitoring obligation (Request); decision: end lease (Decision); site-closure (Stored); request (Stored) |
| Inputs | lease (function); fixed-asset (function); access-grant (function); obligation (boundary); risk (boundary); permit |
| Controls | the lease's restoration and handover terms; decision rights (legal-or-terms, spend-money) |
| Mechanisms | assets agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | deposit returned against deposit held |
| Done conditions | every grant for the site is returned [code: reference check]; the handover cites the landlord's or new operator's written acceptance [code: evidence present]; ending the lease is a person's signed act [code: B6 decision check] |

APQC note (verbatim): "Planning and performing abandonment activities. Whether facilities or equipment, ensure assets to be abandoned are safe, secure, and meet all legal, regulatory, and social/environmental responsibilities."

### 10.4.11 Perform waste and hazardous goods management (APQC 21583)

Definition: Keeps every hazardous material the business holds known and lawful: a current safety data sheet, the rules it must follow, how it is stored, handled and disposed of, and a record of each disposal. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 10.4.11.1 Maintain material safety data sheets | a hazardous-substance entry per material, with its current safety data sheet |
| 10.4.11.2 Maintain awareness of and communicate regulatory requirements | the requirements per material, sent to Risk and compliance as obligations |
| 10.4.11.3 Maintain hazardous material handling and disposal | storage, handling and disposal rules and the controls actually held, on each entry |
| 10.4.11.4 Manage compliance audits | a compiled audit pack |
| 10.4.11.5 Recognize need to disposition hazardous materials/waste | a computed list of materials due to leave |
| 10.4.11.6 Determine disposition and associated processing | the disposition decision per material |
| 10.4.11.7 Manage disposition, disposal, reprocessing activities | a waste manifest per shipment of waste |
| 10.4.11.8 Manage documentation and reporting | the returned manifest copy and receipts as evidence on the manifest |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a hazardous material arrives, a sheet is revised, a rule changes, or a material is due to leave |
| End state | every material has a current sheet, its rules and controls, and, once it has left, a settled manifest |
| Primary output | hazardous-substance |
| Outputs | hazardous-substance (Stored); waste-manifest (Stored); disposition-due (Computed); audit-pack (Compiled); decision: disposition route (Decision); request: register obligation (Request); waste-stream (Stored); decision-record (Stored); request (Stored); work-order (Stored) |
| Inputs | hazardous-substance (own); obligation (boundary); supplier (boundary); risk (boundary); fixed-asset (function) |
| Controls | hazardous waste and transport rules; decision rights (spend-money, legal-or-terms) |
| Mechanisms | assets agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | materials with a current sheet; controls held against controls required |
| Done conditions | every material has a sheet read within its revision period [code: schema decode]; every manifest is certified by a person and settled by the facility's copy [code: state guard]; the disposition is a person's signed act [code: B6 decision check] |

APQC note (verbatim): "Planning and performing waste and hazardous goods management. In compliance with all legal, regulatory, and social/environmental requirements, plan, document, and conduct hazardous material handling, disposal, and reporting."
