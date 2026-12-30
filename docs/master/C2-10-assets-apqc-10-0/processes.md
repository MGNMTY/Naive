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
| 10.2 Design and construct assets | the capital lines of the maintenance plan, the construction plans and permits, and the assets built, fitted out or replaced |
| 10.3 Maintain assets | the maintenance plan and every maintenance job as it was done |
| 10.4 Manage asset end-of-life | the decision on each asset's end of life, and its decommissioning, sale, take-back, dismantling, recycling or abandonment, with hazardous goods, waste and the government reports they require |

APQC note (verbatim): "Relating to the design, construction, acquisition, and management of both productive and non-productive assets." APQC's text for 10.0 has no verb, so our definition above is authored from the level 3 processes.

### 10.1 Plan and acquire assets (APQC 10937)

Definition: Works out where the business works and what the place must hold, chooses and takes on the space with the founder, and keeps people, equipment and access in step as things move. Owns the asset acquisition records (the property strategy), the property options and the site surveys. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 10.1.1 Develop property strategy and long term vision | the property strategy and the build, buy or lease decision |
| 10.1.2 Plan facility | the costed, scored property options, the selection decision and the proposed lease |
| 10.1.3 Provide workspace and facilities | the active lease and the register entries for what the place holds |
| 10.1.4 Manage facilities operations | custody and location kept current, and an access grant per key, badge or code |

APQC note (verbatim): "Building and purchasing non-productive assets for the organization. Acquire and construct non-productive assets that are not yielding any income/profits to the business."

### 10.2 Design and construct assets (APQC 21575)

Definition: Plans and pays for the assets the business buys, builds or fits out, designs and builds them, and proves they work before they are used. Owns the construction plans, the permits and the site diaries. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 10.2.1 Manage capital program for assets | the capital plan (lines of the maintenance plan), its computed variance and the financing decision |
| 10.2.2 Design and plan asset construction | the construction plan and the permits the work needs |
| 10.2.3 Schedule and perform construction work | the work orders that build, extend or replace an asset |
| 10.2.4 Manage asset construction | defects, commissioning and the register entry for each finished asset |

APQC note (verbatim): "Designing and constructing assets such as machines, tools, factories, etc. Manage steps to acquire assets including managing capital, as well as planning, scheduling, and overseeing acquisition/construction."

### 10.3 Maintain assets (APQC 19238)

Definition: Keeps assets working: chooses how each class of asset is maintained, schedules, resources and checks the work, and does it. Owns the maintenance plans and procedures, the asset bookings and the job readiness checks. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 10.3.1 Plan asset maintenance | the maintenance plan and a computed forecast of the work each item will need |
| 10.3.2 Manage asset maintenance | scheduled, resourced and checked work orders, register entries kept current, and computed performance against targets |
| 10.3.3 Perform asset maintenance | each maintenance job recorded as it was done |

APQC note (verbatim): "Preserving assets through the planning, managing, and performance of preventative, routine, and critical maintenance work."

### 10.4 Manage asset end-of-life (APQC 21576)

Definition: Decides when an asset leaves and takes it out of service, then sells, returns, dismantles, recycles or abandons it, handles hazardous goods and waste, and drafts the reports a government requires. Owns the asset end-of-life records (hazardous substances and take-back routes), the part dispositions, the site closures, the waste streams and the waste manifests. (drafted, person confirms)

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

Each process group has its own page:

- [10.1 Plan and acquire assets](processes-10-1.md): 10.1.1 to 10.1.4
- [10.2 Design and construct assets](processes-10-2.md): 10.2.1 to 10.2.4
- [10.3 Maintain assets](processes-10-3.md): 10.3.1 to 10.3.3
- [10.4 Manage asset end-of-life](processes-10-4.md): 10.4.1 to 10.4.11
