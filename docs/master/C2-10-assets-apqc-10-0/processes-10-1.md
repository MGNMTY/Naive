# Assets: the processes of 10.1 Plan and acquire assets

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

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
| Outputs | property-strategy (Stored); property-option (Stored); decision: build, buy or lease (Decision); request (Stored) |
| Inputs | goal (boundary); strategic-initiative (boundary); team-plan (boundary); budget (boundary); lease (function); fixed-asset (function); requirement |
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
| Outputs | property-option (Stored); property-strategy (Stored); lease (Stored); work-order (Stored); decision: property selection (Decision); request: plan construction (Request); cost-estimate (Stored); site-survey (Stored); workplace-layout (Stored) |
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
