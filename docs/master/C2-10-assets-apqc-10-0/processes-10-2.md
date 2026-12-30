# Assets: the processes of 10.2 Design and construct assets

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 10.2.1 Manage capital program for assets (APQC 19209)

Definition: Keeps one costed plan of the asset purchases and builds the coming year needs, each tied to a goal, tracks spend against it, and arranges how to pay for what cash will not cover. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 10.2.1.1 Define capital investment plan | capital plan lines (item, month needed, cost, goal served) |
| 10.2.1.2 Monitor capital program | a computed variance of spend against each line (the monthly budget check is a run of this activity) |
| 10.2.1.3 Secure construction financing | the financing chosen per line, and a request to Finance to secure it |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a goal or the team plan changes, a replacement request arrives from 10.3 or 10.4, or a period closes |
| End state | the capital plan accepted, each line tied to a live goal and to the way it is paid for |
| Primary output | capital-plan |
| Outputs | capital-plan (Stored, as lines of the maintenance-plan); ranking (Stored); capital-program-variance (Computed); decision: financing (Decision); request: secure financing (Request); decision-record (Stored); maintenance-plan (Stored); request (Stored) |
| Inputs | goal (boundary); team-plan (boundary); budget (boundary); spend-register (boundary); fixed-asset (function); maintenance-plan (function) |
| Controls | decision rights (spend-money, legal-or-terms); Finance's capital project approval (9.4.1) |
| Mechanisms | assets agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | lines on plan and on budget; lines with financing settled |
| Done conditions | each line names a live goal [code: reference check]; each line the budget's cash does not cover names its financing [code: sum against budget]; the founder accepted the plan [person: signed act] |

APQC note (verbatim): "Producing and maintaining a planning schedule and a financial plan to purchase or manufacture assets. Determine the investment plan, monitor capital, and secure the necessary financing in order to realize completion of the program."

### 10.2.2 Design and plan asset construction (APQC 20139)

Definition: Before anything is built or fitted out, writes how it will be done, what it must be, what it needs and how progress will be judged, and gets every permission it requires. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 10.2.2.1 Develop construction strategy | the construction strategy (who does what, in what order, between which dates) in the construction plan |
| 10.2.2.2 Perform construction performance management | milestones, acceptance criteria and sign-off owners in the construction plan |
| 10.2.2.3 Obtain construction permissions | a permit entry per permission the work needs; the application is a person's act |
| 10.2.2.4 Design assets | the design and specification of the asset in the construction plan |
| 10.2.2.5 Plan construction resources | the resource plan (labour, materials, hired equipment, lead times) in the construction plan |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a capital plan line, or a request from 10.1.2, needs something built, fitted out or modified |
| End state | the construction plan and its permits are ready and the founder approved the cost |
| Primary output | construction-plan |
| Outputs | construction-plan (Stored); permit (Stored); decision: approve build (Decision); cost-estimate (Stored); decision-record (Stored) |
| Inputs | capital-plan (function, lines of the maintenance-plan); property-strategy (function); lease (function); fixed-asset (function); supplier (boundary); risk (boundary); product (boundary); maintenance-plan |
| Controls | building codes and the permits the authority sets; decision rights (spend-money, legal-or-terms) |
| Mechanisms | assets agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | permissions listed against permits held; plans approved before work starts |
| Done conditions | every milestone has an acceptance criterion and a sign-off owner [code: schema decode]; every permission the plan lists has a permit entry [code: reference check]; the approval is a person's signed act [code: B6 decision check] |

APQC note (verbatim): "Outlining the steps and strategies needed to construct assets. Verify that all regulations are adhered to and that all permissions have been granted. Organize and plan for resources to complete construction."

### 10.2.3 Schedule and perform construction work (APQC 19229)

Definition: Puts the work on dates that respect real lead times, asks for what it needs, and builds, extends or replaces the asset, recording the work as it is done. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 10.2.3.1 Schedule construction work | the dated schedule in the construction plan |
| 10.2.3.2 Obtain resources | requests to Supply chain for the orders the schedule needs |
| 10.2.3.3 Construct new assets | work orders (construction) for new assets, with cost and progress |
| 10.2.3.4 Augment existing assets | work orders (modification) on existing register items |
| 10.2.3.5 Renew/Replace assets | work orders that replace an asset, and a request to retire the old one (it runs 10.4.2) |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the build is approved and its permits are issued |
| End state | the scheduled work is done or dated, and every work order carries its cost |
| Primary output | work-order |
| Outputs | work-order (Stored); construction-plan (Stored); request: obtain resources (Request); request: retire replaced asset (Request); site-diary (Stored) |
| Inputs | construction-plan (own); permit (own); supplier (boundary); purchase-order (boundary); fixed-asset (function) |
| Controls | the permits (own); decision rights (spend-money, irreversible-data-change) |
| Mechanisms | assets agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | work orders on schedule; days lost to late deliveries |
| Done conditions | no work order starts before its permits are issued [code: dates against permit]; each work order has a cost [code: schema decode]; every order the schedule needs has a request or a purchase order [code: reference check] |

APQC note (verbatim): "Arranging a timetable for which to perform construction work. Schedule resources to contract assets for new or replacement assets. Reschedule or redesign assets if needed."

### 10.2.4 Manage asset construction (APQC 19224)

Definition: Checks the work against what was agreed, lists and closes defects, keeps the site safe and its access controlled, proves the asset works, and registers it. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 10.2.4.1 Monitor work performance | computed progress against the construction plan, and inspection results on each permit |
| 10.2.4.2 Undertake construction quality control | the defect list on the work order |
| 10.2.4.3 Create work and asset records | the register entry for each finished asset, with cost, useful life, warranty and where its documents are |
| 10.2.4.4 Manage safety, security, and access to sites | access grants for the site, and a request to Risk and compliance for each safety hazard found |
| 10.2.4.5 Schedule and perform commissioning | commissioning results on the work order |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a milestone is reached, an inspection falls due, or a work order finishes |
| End state | every defect closed, commissioning passed, and each finished asset on the register as in use |
| Primary output | fixed-asset |
| Outputs | fixed-asset (Stored); work-order (Stored); permit (Stored); access-grant (Stored); construction-progress (Computed); request: report hazard (Request); asset-condition (Stored) |
| Inputs | construction-plan (own); permit (own); work-order (function); risk (boundary) |
| Controls | the permits (own); decision rights (spend-money, legal-or-terms) |
| Mechanisms | assets agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | open defects; assets commissioned first time |
| Done conditions | the final payment waits until every defect line is closed [code: defect list check]; an asset is in use only after commissioning passed [code: state guard]; each new asset has cost, acquired date and useful life [code: schema decode] |

APQC note (verbatim): "Overseeing the performance and quality of work. Assure that records are maintained throughout the construction process. Adhere to all safety, security, and access regulations set forth by the organization and all government standards."
