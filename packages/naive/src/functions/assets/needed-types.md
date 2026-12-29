# The record types Assets needs

A specification. Torian agreed it on December 26, 2026.
[`needed-types.ts`](./needed-types.ts) is the specification itself, and [`needed-types-catalog.ts`](./needed-types-catalog.ts) writes every type out in full: each field, what it takes, what a record must have, the references and the lifecycle.

| Test | What it shows | Today |
|---|---|---|
| [`needed-types-test.ts`](./needed-types-test.ts) | It compares the whole of each built schema with the specified one, both ways, and then the references, the class, who may write it, the activities, the register and a filled test record. | passes |
| [`needed-types-faults-test.ts`](./needed-types-faults-test.ts) | The test above lets a right build pass and finds each of sixteen wrong ones, such as a type whose fields have the right names and take anything. | passes |
| [`needed-types-specification-test.ts`](./needed-types-specification-test.ts) | The specification covers what the register found, and every type in it could be built as written. | passes |

Six fields name a record of a type nobody has written yet: `workplace-layout.specification` for `design-specification`, `part-disposition.data_erasure` for `data-erasure`, `maintenance-procedure.maker_document` for `technical-document`, `construction-plan.builders[].supplier_contract` for `supplier-contract`, `asset-booking.clashes[].agreement` for a unit agreement, `safe-work-permit.emergency.plan` for an emergency plan. Each has to become a reference the day that type exists.
Added on December 27, 2026: `cost-estimate.replaces` names the estimate a new version takes the place of. The specification left it out, and the agreed rule on new versions (EE-633) needs it.
A field that may name a person or an outside party cannot be one reference today, so it is kept as a name and nothing checks that the record is there.

Eighteen types were drafted for Assets on December 23. One shared draft, the workplace layout, is added here because Supply Chain left it to Assets and nobody else specifies it. Finance's asset-book-record is weighed here too, because it describes an asset. Each of the twenty was held to today's rule: a record is a fact the business asserts, and a document, a section or a computed figure is not.
14 hold up and close 152 contents of [the register](./document-contents.json). 6 get no type.

## How they hang together

```mermaid
erDiagram
  CONSTRUCTION_PLAN ||--o{ SITE_DIARY : "a day of"
  PROJECT ||--o| CONSTRUCTION_PLAN : "is built by"
  MAINTENANCE_PROCEDURE ||--o{ WORK_ORDER : "is followed in"
  WORK_ORDER ||--o{ JOB_READINESS : "is looked at by"
  WORK_ORDER ||--o{ SAFE_WORK_PERMIT : "starts on"
  WORK_ORDER ||--o{ ASSET_BOOKING : "takes the time of"
  FIXED_ASSET ||--o{ ASSET_CONDITION : "is looked at in"
  FIXED_ASSET ||--o{ PART_DISPOSITION : "is taken apart into"
  TAKE_BACK_ROUTE ||--o{ PART_DISPOSITION : "takes"
  WASTE_STREAM ||--o{ WASTE_MANIFEST : "is shipped on"
  LEASE ||--o| SITE_CLOSURE : "ends with"
  LEASE ||--o{ WORKPLACE_LAYOUT : "is laid out in"
  PROPERTY_OPTION ||--o{ SITE_SURVEY : "is studied in"
```

## The 14 that hold up

| Type | Class | One record says | It leaves out | Written by | Closes |
|---|---|---|---|---|---|
| `construction-plan` | transactional | what one build must do, what it takes, its pieces of work and what counts as finished | the designs compared and the one chosen (decision-record, which the plan names), the budget (project.budget), the project's own dates (project.milestones) and the risks (risk.related) | 10.2.2.1, 10.2.2.2, 10.2.2.4, 10.2.2.5, 10.2.3.1 | 34 |
| `maintenance-procedure` | master | how one upkeep job is done on one kind of equipment, how long it takes and what makes it safe | what a business does again and again across its functions (process) | 10.3.1.7 | 18 |
| `waste-stream` | master | one kind of waste the business makes, what is in it and how it was judged | the load that was shipped (waste-manifest) and the material before it was waste (hazardous-substance) | 10.4.11.3, 10.4.11.5, 10.4.11.6 | 19 |
| `asset-condition` | transactional | what one look at one asset found on one day | a pass or fail against a standard (inspection) and the work that follows (work-order) | 10.2.4.3, 10.3.3.1, 10.3.3.3 | 7 |
| `part-disposition` | transactional | one part taken out of one asset, what was settled for it and who has it | the asset itself (fixed-asset.disposal) | 10.4.5, 10.4.6, 10.4.7 | 16 |
| `site-closure` | transactional | what was found, shut off, put right and accepted when the business left one place | each job (work-order), each hazardous load (waste-manifest) and the money (cost of the work orders) | 10.4.10.1, 10.4.10.2, 10.4.10.4 | 10 |
| `site-diary` | transactional | what happened on one building site on one day | an accident (Capabilities' drafted ehs-event) | 10.2.3.3 | 5 |
| `job-readiness` | transactional | whether one job could start on one day, and what it still waited for | the job (work-order) | 10.3.2.2 | 8 |
| `safe-work-permit` | transactional | the leave given inside the business to start one dangerous job, and to whom | what an authority allows (permit) | 10.3.2.5, 10.4.5 | 6 |
| `take-back-route` | master | one way old things are taken back, what it takes and what it costs | who runs it (party, supplier). The draft called it reference data; the business keeps this row itself, so it is master data | 10.4.4 | 5 |
| `asset-booking` | transactional | one stretch of time in which one machine or place is set aside for one use | the hours of people (shift-schedule) | 10.3.2.1 | 2 |
| `workplace-layout` | master | how one place of work is laid out: which area is for what, what stands in it and how people and things move through it | the rent and the address (lease), the design chosen and why (decision-record), and what a build costs | 10.1.2.1 | 9 |
| `site-survey` | transactional | what one study of one place found before the business committed to it | the rent and the score of the place (property-option) | 10.1.2.3 | 2 |
| `cost-estimate` | transactional | what one piece of work is expected to cost, line by line, on one day's prices, and how far it could run over | the purchase itself (maintenance-plan.capital_lines), the price of taking one place (property-option) and what was really spent (project.cost_to_date) | 10.1.2.2, 10.2.2.2 | 11 |

## What the drafts lack

- `construction-plan` needs `resources[].maker`: the maker of a component has no field in the draft.
- `waste-stream` needs `judged.class`: universal waste, used oil and medical waste are one value in the draft, so a form that asks which cannot be filled.
- `asset-condition` needs `found` and `where` and `with`: a physical count has to say that a thing was not there, or where it was and who had it. Soundness is no longer demanded, because nobody can judge a thing that was not found. Its `reason` must also take `count`.
- `site-diary` needs `on_site[].machines` and `instructions`: the draft has no field for the machines on site and their hours, nor for an instruction given to the contractor.
- `workplace-layout` needs `keep[].areas` and `keep[].relation` and `supplies[].kind` and `supplies[].amount` and `allowances[].for` and `allowances[].share`: the draft cannot say that two areas must be close together or kept apart, how much power, water, drainage or data the building gives, or how much floor is left for aisles and growth.
- `cost-estimate` needs `lines[].lasts_months` and `risk`: the draft cannot say how long a thing will last, nor that the work it prices is the remedy for a risk, which Risk and Compliance needs for the cost of a repair.

## What other functions need from them

Finance is to write `asset-condition` too, in 9.3.3.8, so its definition names no writer. Its documents need these from it:

- 9.3.3.8: For each one, whether it was seen, where, when and by whom (`found`, `where`, `with`, `looked_on`, `looked_by`)
- 9.3.3.8: The state each one was in (`works`, `soundness`)

Supply Chain is to write `workplace-layout` too, in 4.1.1.9, so its definition names no writer. Its documents need these from it:

- 4.1.1.9: The floor area set aside for each use, such as receiving, making, storing, shipping and offices (`areas[].use`, `areas[].size`)
- 4.1.1.9: The path that materials and people take between the areas (`flows[].who`, `flows[].through`)
- 4.1.1.9: The power, water, drainage and data the building can supply (`supplies[].kind`, `supplies[].amount`)
- 4.1.5.3: Allowance for receiving, staging, aisles and expected growth (`allowances[].for`, `allowances[].share`)
- 4.3.1.1: Where each station stands and the path material takes between them (`fitted[].what`, `fitted[].area`, `flows[].through`)

## The 6 that get no type

| Drafted type | Why | Where its contents go |
|---|---|---|
| `property-strategy` | it is a document | Each need is a requirement, the choice between an own place, a shared one or none is a decision-record, the market is a market-study, and how well today's place serves is a property-option for staying. One fact has no field: the day the position is looked at again, which belongs on the decision. |
| `site-safety-plan` | it is a document | Who may enter is an access-grant, each safeguard and who answers for it is a control, each danger is a risk and each rule is a policy. Risk and Compliance owns the last three, so Assets asks for them. |
| `site-watch` | other types hold it | The duty is an obligation, each figure a metric-reading and each look at a fence a control-test. One fact has no field: what ends the duty, which belongs on Risk and Compliance's obligation. |
| `waste-outcome` | it becomes fields of another type | What became of a load belongs on the line of the waste-manifest it went under, as one field for the treatment and its code. Assets owns that type. The waste-manifest holds the day the facility received the load and any difference it found, and has no field for the treatment. |
| `asset-book-record` | it becomes fields of another type | Finance's draft. The day an asset was put to use, its moves, its worth and how its cost is spread are facts of the asset, so they become fields of fixed-asset, as Finance and Assets both propose. Depreciation and the value in the books stay worked out. |
| `capital-plan` | other types hold it | The maintenance plan already lists each large thing to buy, with its cost, the day it is needed and how it is paid for. It lacked who guarantees a loan and which orders pay for a line, and gains both. |

## What fixed-asset gains instead of an asset-book-record

Assets stays the only writer. Finance asks for a change with a request. Torian agreed both functions' specifications on December 26, 2026.

| Field | What it holds |
|---|---|
| `in_use_on` | The day it was put to use, which can be months after it was bought |
| `moves[].on` | The day it was moved |
| `moves[].from` | The place it left |
| `moves[].to` | The place it went to. location says where it is now, and a new holder is a line of handovers and not of this |
| `moves[].why` | Why it was moved |
| `worth[].amount` | What it would fetch, or a new valuation |
| `worth[].as_of` | The day of that figure |
| `worth[].basis` | How it is known, such as an offer, an appraisal or a price list |
| `worth[].by` | Who gave it |
| `spread[].for` | Whether this line is for the books or for tax, one line for each |
| `spread[].method` | How the cost is spread, such as straight-line, or the name the tax rule gives it |
| `spread[].life_months` | The life tax sets. The life in the books stays in useful_life_months and is not repeated |
| `spread[].end_worth` | What it should still fetch at the end |
| `spread[].tax_class` | The class tax puts it in |
| `spread[].business_share` | How much of its use is business, in percent |
| `spread[].first_year` | The part of the cost deducted in the first year |
| `changes[].kind` | An improvement, a new valuation or a correction |
| `changes[].on` | The day its cost changed |
| `changes[].amount` | By how much |
| `changes[].why` | Why |

It closes 6 contents of the register: 10.1.4.2 Where it was, where it goes and the day it moved; 10.1.4.2 Why it is being moved; 10.1.4.2 Who held it before and who holds it now; 10.2.4.3 The date it went into use and how long it should last; 10.3.2.4 When it was bought and when it was put to use; 10.4.1.2 What the old item would fetch today.

## What the maintenance plan gains instead of a capital plan

The large things the business plans to buy stay in the maintenance plan. Each line gains two fields: `guaranteed_by`, who guarantees the loan or lease with their own money, by people record id, where someone does; `purchase_orders`, the purchase orders placed for it, by id. What they promise and is not paid yet is worked out from them.

## Not Assets' to specify

`ranking` (shared), `obligation-assessment` (shared), `design-specification` (shared), `supplier-contract` (shared), `data-erasure` (shared), `technical-document` (shared), `variance-explanation` (finance), `supplier-check` (supply-chain), `freight-document` (supply-chain), `ehs-event` (capabilities).

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | a new field is optional, so an older record still reads ([the register's fields](./README.md#where-things-are)) |
| 2 | open | not built: what a rerun does to a record a person approved is not settled, so no type here says it. It is one open choice for every process, under "Open: a record that a person already approved" in the page on running again ([pull request 1809](https://github.com/MGNMTY/Naive/pull/1809)) |
| 3 | not applicable | a record type starts nothing. The activity that writes it is started by [its program](./programs.ts) |
| 4 | answered | the schema refuses a record without a required field ([the test](./needed-types-specification-test.ts)) |
| 5 | open | not built: a safe work permit or a booking that nobody answers, and how long the job waits for it |
| 6 | answered | a second write of the same version is refused ([the tables test](./on-its-own-tables-test.ts)) |
| 7 | answered | a field the schema does not name and a value of the wrong shape are refused ([the register test](./document-contents-test.ts)) |
| 8 | not applicable | a definition costs nothing to run |
| 9 | not applicable | a record leaves the business only through an activity of another function |
| 10 | answered | of two writers at the same moment one is kept and the other is told ([the tables test](./on-its-own-tables-test.ts)) |
| 11 | open | not built: a build, a closure or a dismantling that stops part way. Each has a lifecycle that can be cancelled, and what happens to its open jobs is not settled |
| 12 | open | not built: which of these need a person's yes. The drafts say so for a construction plan (money) and a site closure (law). Each is agreed as written, with that decision class |
