# Assets: the element tree, definitions and processes

Up: [the Assets view](README.md)

Re-derived on 2026-12-15 under the metamodel. Our definitions are marked (drafted, person confirms). APQC's text is kept word for word as a reference note. PCF 8.0 has four process groups in 10.0, 22 processes and 64 activities. Eight processes in 10.4 have no APQC activities and write at level 3.

## 1. The tree

```mermaid
flowchart TB
  V[0 Venture]
  V --> S[10.0 Acquire, Construct, and Manage Assets]
  S --> G101["10.1 Plan and acquire assets"]
  G101 --> P1011["10.1.1 Develop property strategy and long term vision"]
  G101 --> P1012["10.1.2 Plan facility"]
  G101 --> P1013["10.1.3 Provide workspace and facilities"]
  G101 --> P1014["10.1.4 Manage facilities operations"]
  S --> G102["10.2 Design and construct assets"]
  G102 --> P1021["10.2.1 Manage capital program for assets"]
  G102 --> P1022["10.2.2 Design and plan asset construction"]
  G102 --> P1023["10.2.3 Schedule and perform construction work"]
  G102 --> P1024["10.2.4 Manage asset construction"]
  S --> G103["10.3 Maintain assets"]
  G103 --> P1031["10.3.1 Plan asset maintenance"]
  G103 --> P1032["10.3.2 Manage asset maintenance"]
  G103 --> P1033["10.3.3 Perform asset maintenance"]
  S --> G104["10.4 Manage asset end-of-life"]
  G104 --> P1041["10.4.1 Develop exit strategy"]
  G104 --> P1042["10.4.2 Decommission productive assets"]
  G104 --> P1043["10.4.3 Perform sale or trade"]
  G104 --> P1044["10.4.4 Manage take-back centers"]
  G104 --> P1045["10.4.5 Dismantle assets"]
  G104 --> P1046["10.4.6 Track parts"]
  G104 --> P1047["10.4.7 Recycle parts"]
  G104 --> P1048["10.4.8 Ship hazardous material"]
  G104 --> P1049["10.4.9 Provide government reporting"]
  G104 --> P10410["10.4.10 Perform abandonment"]
  G104 --> P10411["10.4.11 Perform waste and hazardous goods management"]
```

4 process groups, 22 processes, 64 activities (0 amendments). Eight processes in 10.4 have no APQC activities; they write at level 3. Activity rows name only what each adds.

## 2. Level 1 and level 2: definitions and children

### 10.0 Acquire, Construct, and Manage Assets (APQC 19207)

Definition: Assets keeps the physical things the business uses (places, equipment, keys and the materials it must handle with care) known, working and accounted for, from the moment one is chosen to the moment it leaves. It plans and takes on space and equipment, builds or fits out what it needs, maintains it, and retires it safely and lawfully. It owns the asset register, the leases, the work orders and the access grants, because every stage of an asset's life writes them, and it hands the register and the leases to Finance, IT and Risk and compliance as inputs. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 10.1 Plan and acquire assets | the property strategy, the chosen place, its lease, the equipment that comes with it and who may get in |
| 10.2 Design and construct assets | the capital plan, the construction plans and permits, and the assets built, fitted out or replaced |
| 10.3 Maintain assets | the maintenance plan and every maintenance job as it was done |
| 10.4 Manage asset end-of-life | the decision on each asset's end of life, and its decommissioning, sale, take-back, dismantling, recycling or abandonment, with hazardous goods, waste and the government reports they require |

APQC note (verbatim): "Relating to the design, construction, acquisition, and management of both productive and non-productive assets." APQC's text for 10.0 has no verb, so our definition above is authored from the level 3 processes.

### 10.1 Plan and acquire assets (APQC 10937)

Definition: Works out where the business works and what the place must hold, chooses and takes on the space with the founder, and keeps people, equipment and access in step as things move. Owns the asset acquisition master record (the property strategy) and the property options. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 10.1.1 Develop property strategy and long term vision | the property strategy and the build, buy or lease decision |
| 10.1.2 Plan facility | the costed, scored property options, the selection decision and the proposed lease |
| 10.1.3 Provide workspace and facilities | the active lease and the register entries for what the place holds |
| 10.1.4 Manage facilities operations | custody and location kept current, and an access grant per key, badge or code |

APQC note (verbatim): "Building and purchasing non-productive assets for the organization. Acquire and construct non-productive assets that are not yielding any income/profits to the business."

### 10.2 Design and construct assets (APQC 21575)

Definition: Plans and pays for the assets the business buys, builds or fits out, designs and builds them, and proves they work before they are used. Owns the asset construction master record (the capital plan), the construction plans and the permits. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 10.2.1 Manage capital program for assets | the capital plan, its computed variance and the financing decision |
| 10.2.2 Design and plan asset construction | the construction plan and the permits the work needs |
| 10.2.3 Schedule and perform construction work | the work orders that build, extend or replace an asset |
| 10.2.4 Manage asset construction | defects, commissioning and the register entry for each finished asset |

APQC note (verbatim): "Designing and constructing assets such as machines, tools, factories, etc. Manage steps to acquire assets including managing capital, as well as planning, scheduling, and overseeing acquisition/construction."

### 10.3 Maintain assets (APQC 19238)

Definition: Keeps assets working: chooses how each class of asset is maintained, schedules, resources and checks the work, and does it. Owns the maintenance plans. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 10.3.1 Plan asset maintenance | the maintenance plan and a computed forecast of the work each item will need |
| 10.3.2 Manage asset maintenance | scheduled, resourced and checked work orders, register entries kept current, and computed performance against targets |
| 10.3.3 Perform asset maintenance | each maintenance job recorded as it was done |

APQC note (verbatim): "Preserving assets through the planning, managing, and performance of preventative, routine, and critical maintenance work."

### 10.4 Manage asset end-of-life (APQC 21576)

Definition: Decides when an asset leaves and takes it out of service, then sells, returns, dismantles, recycles or abandons it, handles hazardous goods and waste, and drafts the reports a government requires. Owns the asset end-of-life master record (hazardous substances and take-back routes), the part dispositions and the waste manifests. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 10.4.1 Develop exit strategy | a computed end-of-life watchlist and a decision per item |
| 10.4.2 Decommission productive assets | the item out of service with its data destroyed and its costs stopped |
| 10.4.3 Perform sale or trade | the item sold or traded and its record closed with the proceeds |
| 10.4.4 Manage take-back centers | the take-back routes and the disposals that use them |
| 10.4.5 Dismantle assets | the parts of a dismantled item and the parent record closed |
| 10.4.6 Track parts | the audit trail of every end-of-life part |
| 10.4.7 Recycle parts | recycled parts with their receipts |
| 10.4.8 Ship hazardous material | a hazardous shipment prepared, signed by a person and requested from Supply chain |
| 10.4.9 Provide government reporting | a compiled government return per obligation and a request to file it |
| 10.4.10 Perform abandonment | a site cleared, restored and handed over, and its lease ended |
| 10.4.11 Perform waste and hazardous goods management | hazardous substances with current safety data sheets, their disposition decisions and the waste manifests |

APQC note (verbatim): "Managing the disposition of assets at their end-of-life. End-of-life for an asset may be due to obsolescence, replacement, excess capacity, or disrepair among other potential factors. Steps may include decommissioning, disassembly, recycling, etc. Tracking and reporting may also be appropriate for some or all asset types due to law, regulation, or social/environmental responsibility."

## 3. Level 3: the processes

Outputs are typed per B4: Stored, Computed or Compiled; a Decision is a B6 node and a Request a B8 node. Input sources: own (this process group owns it), function (10.0 or another Assets group owns it), boundary (another function owns it, declared at 10.0), computed. Every done condition counts toward a verified outcome only when code checked it and left evidence (B11).

### 10.1.1 Develop property strategy and long term vision (APQC 10941)

Definition: Says where the business will work for the coming year and why: what its goals, initiatives and team plan require of a place, what the market offers, and whether to build, buy, lease or stay remote. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 10.1.1.1 Confirm alignment of property requirements with business strategy | the property requirements, each tied to a goal, initiative or team plan line, in property-strategy |
| 10.1.1.2 Appraise the external environment | market rents and terms, each with a source and the date read, in property-strategy |
| 10.1.1.3 Determine build, buy, or lease decision | the costed options (remote, coworking, lease, buy, build) as property-option entries, and the build, buy or lease decision |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a goal, initiative or team plan changes what the business needs of a place, or intake finds no position on space |
| End state | the property strategy accepted and the build, buy or lease decision taken |
| Primary output | property-strategy |
| Outputs | property-strategy (Stored); property-option (Stored); decision: build, buy or lease (Decision) |
| Inputs | goal (boundary); strategic-initiative (boundary); team-plan (boundary); budget (boundary); lease (function); fixed-asset (function) |
| Controls | decision rights (spend-money, legal-or-terms); publication policy (market sources must be public); venture phase |
| Mechanisms | assets agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | months the strategy covers; options costed over the same period |
| Done conditions | each requirement cites a goal, initiative or team plan line [code: reference check]; each option is costed over the same period, exit cost included [code: schema decode]; the build, buy or lease decision is a person's signed act [code: B6 decision check] |

APQC note (verbatim): "Strategizing a long-term vision for managing properties. Prepare strategies and a long-term vision for managing purchased/retained properties."

### 10.1.2 Plan facility (APQC 10943)

Definition: Turns the property strategy into a chosen place: writes what the space must hold, prices each candidate against the budget, chooses one with the founder and negotiates its terms. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 10.1.2.1 Design facility | the facility requirement (what the space must hold for the work) in property-strategy |
| 10.1.2.2 Analyze budget | each candidate's cost over a common period against the budget, on its property-option entry |
| 10.1.2.3 Select property | the scored shortlist and the property selection decision |
| 10.1.2.4 Negotiate terms for facility | the offered terms abstracted into a lease with status proposed |
| 10.1.2.5 Manage construction or modification to building | a work order (modification) for the fit-out the chosen space needs, and a request to 10.2 when it needs a permit or a build |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the build, buy or lease decision chooses a space, or the team outgrows the current one |
| End state | the founder chose a property, or chose to stay as things are; any terms offered are a proposed lease |
| Primary output | property-option |
| Outputs | property-option (Stored); property-strategy (Stored); lease (Stored); work-order (Stored); decision: property selection (Decision); request: plan construction (Request) |
| Inputs | property-strategy (own); budget (boundary); team-plan (boundary); risk (boundary); lease (function) |
| Controls | decision rights (spend-money, legal-or-terms) |
| Mechanisms | assets agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | candidates costed against written requirements; days from need to selection |
| Done conditions | each candidate is costed with deposit, fit-out and exit cost [code: schema decode]; the selection is a person's signed act [code: B6 decision check]; a proposed lease has term, rent, notice days and guarantee [code: schema decode] |

APQC note (verbatim): "Recognizing the needs of facility users in order to construct a project proposal that meets those needs."

### 10.1.3 Provide workspace and facilities (APQC 10944)

Definition: Stands up the chosen place and what it holds: the signed lease or membership, the furniture and equipment that come with it or are bought for it, and every later change to the space. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 10.1.3.1 Acquire workspace and facilities | the lease made active when the founder signs, and a register entry for each item of furniture and equipment acquired (intake's space and equipment questions are runs of this activity) |
| 10.1.3.2 Change fit/form/function of workspace and facilities | changes to a lease (more desks, another tier, a sublet, renewal or notice) with what each costs per month |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the founder signs for the selected place, intake names a space or equipment, or a lease notice date falls inside 90 days |
| End state | every place in use is an active lease and every item it holds is on the register |
| Primary output | lease |
| Outputs | lease (Stored); fixed-asset (Stored); decision: sign, renew or give notice (Decision) |
| Inputs | property-option (own); lease (function); fixed-asset (function); people (boundary) |
| Controls | decision rights (legal-or-terms, spend-money, cancel-or-downgrade, ownership-or-control for contributed equipment); capitalization threshold (Finance's accounting policy) |
| Mechanisms | assets agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | leases with every date known; notice dates decided before they pass |
| Done conditions | every active lease has start, end, rent, notice days, auto-renewal and guarantee [code: schema decode]; every notice date inside 90 days has an open or taken decision [code: dates against decision nodes]; signing, renewing and giving notice are a person's signed acts [code: B6 decision check] |

APQC note (verbatim): "Managing the provision of the workspace and its assets. Arrange an office space with all assets (tables, chairs, computers, admin staff, etc.) according to requirements."

### 10.1.4 Manage facilities operations (APQC 10949)

Definition: Keeps the places running as people and things move: where each item is and who holds it, and who can get in. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 10.1.4.1 Relocate people | custodian and location changes on register entries when people move or leave (the monthly custody check is a run of this activity) |
| 10.1.4.2 Relocate material and tools | location changes on register entries when equipment moves, and a request to Supply chain to ship it |
| 10.1.4.3 Provide facility access and security | an access grant per key, fob, badge or code, read against the people record, and a revoke decision for any held by someone who has left |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | someone joins, moves or leaves, equipment moves, or the monthly review falls due |
| End state | every item has a custodian who is still here and every access grant has a holder who is still here, or a decision to revoke |
| Primary output | access-grant |
| Outputs | access-grant (Stored); fixed-asset (Stored); request: ship equipment (Request); decision: revoke access (Decision) |
| Inputs | people (boundary); fixed-asset (function); lease (function); access-grant (function) |
| Controls | decision rights; no door or alarm code is ever written in a record |
| Mechanisms | assets agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | items held by someone who has left (should be 0); grants reviewed in the period |
| Done conditions | every grant's holder is in the people record, or the grant is returned or has a revoke decision [code: reference check]; every item that holds data has a custodian [code: reference check]; no grant stores a code [code: schema decode] |

APQC note (verbatim): "Managing all operational activities of the facility. Manage how each function/business unit works. Support the manufacturing facility to attain organizational goals."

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
| Outputs | capital-plan (Stored); capital-program-variance (Computed); decision: financing (Decision); request: secure financing (Request) |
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
| Outputs | construction-plan (Stored); permit (Stored); decision: approve build (Decision) |
| Inputs | capital-plan (own); property-strategy (function); lease (function); fixed-asset (function); supplier (boundary); risk (boundary); product (boundary) |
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
| Outputs | work-order (Stored); construction-plan (Stored); request: obtain resources (Request); request: retire replaced asset (Request) |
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
| Outputs | fixed-asset (Stored); work-order (Stored); permit (Stored); access-grant (Stored); construction-progress (Computed); request: report hazard (Request) |
| Inputs | construction-plan (own); permit (own); work-order (function); risk (boundary) |
| Controls | the permits (own); decision rights (spend-money, legal-or-terms) |
| Mechanisms | assets agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | open defects; assets commissioned first time |
| Done conditions | the final payment waits until every defect line is closed [code: defect list check]; an asset is in use only after commissioning passed [code: state guard]; each new asset has cost, acquired date and useful life [code: schema decode] |

APQC note (verbatim): "Overseeing the performance and quality of work. Assure that records are maintained throughout the construction process. Adhere to all safety, security, and access regulations set forth by the organization and all government standards."

### 10.3.1 Plan asset maintenance (APQC 19239)

Definition: Chooses how each class of asset is maintained and why, predicts what will need work, and writes the tasks, priorities, resources and work plans that follow. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 10.3.1.1 Develop maintenance strategies | the maintenance approach per asset class, with its reason |
| 10.3.1.2 Analyze assets and predict maintenance requirements | a computed forecast of the work each item will need |
| 10.3.1.3 Specify maintenance policies | the policy per class (what is done, how often, by whom, what evidence is kept) |
| 10.3.1.4 Integrate preventive maintenance into operations schedule | the maintenance schedule, placed where the work costs least |
| 10.3.1.5 Identify work management tasks & priorities | tasks in priority order, and a request to 10.2 where replacing beats repairing |
| 10.3.1.6 Conduct resource planning | the resources per task (who, which warranty or service plan, which spares) |
| 10.3.1.7 Create work plans | a work plan per task |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | an asset is registered, a period starts, or the forecast changes |
| End state | a maintenance plan accepted, with an approach for every class on the register |
| Primary output | maintenance-plan |
| Outputs | maintenance-plan (Stored); maintenance-forecast (Computed); request: replace instead of repair (Request) |
| Inputs | fixed-asset (function); work-order (function); lease (function); supplier (boundary); budget (boundary) |
| Controls | decision rights (set-priorities, spend-money) |
| Mechanisms | assets agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | classes with an approach; items with a next due date |
| Done conditions | every asset class on the register has an approach and a reason [code: count]; every task has a work plan [code: reference check]; the founder accepted the plan [person: signed act] |

APQC note (verbatim): "Ensuring that necessary resources are available and tasks are prioritized accordingly through planning. Provide strategies and policies that identify tasks that need to be completed, and the resources necessary to fulfill those tasks."

### 10.3.2 Manage asset maintenance (APQC 19245)

Definition: Runs the maintenance the plan calls for: schedules and resources each job, checks the result, keeps the register current, keeps the work safe, and measures it against the targets and the supplier contracts. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 10.3.2.1 Schedule maintenance work | a work order per due job, on a date |
| 10.3.2.2 Obtain required resources | the person or supplier booked on each work order, after checking warranty, lease and service cover |
| 10.3.2.3 Undertake quality control | the quality check result on each work order |
| 10.3.2.4 Update work and asset records | register entries updated (status, next due) from finished work orders |
| 10.3.2.5 Manage maintenance work safety | licensed-work flags on work orders, and a request to Risk and compliance for each hazard |
| 10.3.2.6 Define maintenance performance targets | the targets the founder sets, in the maintenance plan |
| 10.3.2.7 Monitor maintenance performance against targets/contracts | computed performance against targets and supplier contracts |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the schedule brings a job due, or a work order finishes |
| End state | every due job is scheduled, resourced and checked, and every register entry matches its last work order |
| Primary output | work-order |
| Outputs | work-order (Stored); fixed-asset (Stored); maintenance-plan (Stored); maintenance-performance (Computed); request: report hazard (Request) |
| Inputs | maintenance-plan (own); fixed-asset (function); supplier (boundary); supplier-contract (boundary); people (boundary); risk (boundary) |
| Controls | decision rights (spend-money, set-priorities, cancel-or-downgrade); only a person sets a target |
| Mechanisms | assets agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | days items are out of use; repeat failures on one item |
| Done conditions | every finished job has a quality check [code: schema decode]; each register status matches the open work orders on it [code: consistency check]; each target was set by a person [person: signed act] |

APQC note (verbatim): "Ensuring that asset maintenance is conducted in a timely manner and successfully. Schedule work with the required resources with an eye on quality control and safety. Verify that contracted maintenance meets performance targets."

### 10.3.3 Perform asset maintenance (APQC 19253)

Definition: Does the maintenance work, preventive, routine, corrective and unplanned, and records each job as it was done. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 10.3.3.1 Perform preventative asset maintenance | preventive work recorded as performed on its work order |
| 10.3.3.2 Perform routine asset maintenance | routine upkeep, one work order per item per period |
| 10.3.3.3 Perform corrective asset maintenance and repairs | corrective repairs, with failure mode and cause |
| 10.3.3.4 Identify unplanned maintenance requirements | a work order for each reported fault, with symptom and urgency |
| 10.3.3.5 Perform unplanned maintenance and repairs | urgent repairs, with cost and downtime |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a work order is scheduled, or a fault is reported |
| End state | each job done is recorded as performed, and each open fault is a work order |
| Primary output | work-order |
| Outputs | work-order (Stored); decision: repair spend (Decision) |
| Inputs | work-order (function); maintenance-plan (function); fixed-asset (function) |
| Controls | decision rights (spend-money); licensed work only by a licensed supplier |
| Mechanisms | assets agent (generate, judge); founder (decide, person store) |
| Measures | faults fixed within the target; unplanned share of jobs |
| Done conditions | each corrective work order records failure mode and cause [code: schema decode]; each performed job records hours, downtime and result [code: schema decode] |

APQC note (verbatim): "Engaging in all aspects of asset maintenance. Ensure that all assets are functioning properly and to all specified codes and regulations where applicable. Maintenance includes all preventative, routine, and corrective activates."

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
| Outputs | decision: asset disposition (Decision); end-of-life-watchlist (Computed); request: replacement (Request) |
| Inputs | fixed-asset (function); work-order (function); lease (function); capital-plan (function) |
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
| Outputs | part-disposition (Stored); fixed-asset (Stored); decision: destroy data (Decision) |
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
| Outputs | asset-return (Compiled); request: file return (Request) |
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
| Outputs | lease (Stored); work-order (Stored); access-grant (Stored); fixed-asset (Stored); handover-pack (Compiled); request: monitoring obligation (Request); decision: end lease (Decision) |
| Inputs | lease (function); fixed-asset (function); access-grant (function); obligation (boundary); risk (boundary) |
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
| Outputs | hazardous-substance (Stored); waste-manifest (Stored); disposition-due (Computed); audit-pack (Compiled); decision: disposition route (Decision); request: register obligation (Request) |
| Inputs | hazardous-substance (own); obligation (boundary); supplier (boundary); risk (boundary); fixed-asset (function) |
| Controls | hazardous waste and transport rules; decision rights (spend-money, legal-or-terms) |
| Mechanisms | assets agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | materials with a current sheet; controls held against controls required |
| Done conditions | every material has a sheet read within its revision period [code: schema decode]; every manifest is certified by a person and settled by the facility's copy [code: state guard]; the disposition is a person's signed act [code: B6 decision check] |

APQC note (verbatim): "Planning and performing waste and hazardous goods management. In compliance with all legal, regulatory, and social/environmental requirements, plan, document, and conduct hazardous material handling, disposal, and reporting."

