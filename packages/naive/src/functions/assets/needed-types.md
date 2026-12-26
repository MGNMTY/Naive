# The record types Assets needs

A specification. None of these types is on main, and Torian has not agreed it.
[`needed-types.ts`](./needed-types.ts) is the specification itself, and [`needed-types-test.ts`](./needed-types-test.ts) holds each type to it.
Eighteen types were drafted for Assets on December 23. One shared draft, the workplace layout, is added here because Supply Chain left it to Assets and nobody else specifies it. Each of the nineteen was held to today's rule: a record is a fact the business asserts, and a document, a section or a computed figure is not.
13 hold up and would close 92 contents of [the register](./document-contents.json). 4 get no type. 2 are for Torian to choose.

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

## The 13 that hold up

| Type | Class | One record says | It leaves out | Written by | Closes |
|---|---|---|---|---|---|
| `construction-plan` | transactional | what one build must do, what it takes, its pieces of work and what counts as finished | the designs compared and the one chosen (decision-record), the money (project.budget), the dates that matter to the business (project.milestones) and the risks (risk.related) | 10.2.2.1, 10.2.2.2, 10.2.2.4, 10.2.2.5, 10.2.3.1 | 20 |
| `maintenance-procedure` | master | how one upkeep job is done on one kind of equipment, how long it takes and what makes it safe | what a business does again and again across its functions (process) | 10.3.1.7 | 14 |
| `waste-stream` | master | one kind of waste the business makes, what is in it and how it was judged | the load that was shipped (waste-manifest) and the material before it was waste (hazardous-substance) | 10.4.11.3, 10.4.11.5, 10.4.11.6 | 10 |
| `asset-condition` | transactional | what one look at one asset found on one day | a pass or fail against a standard (inspection) and the work that follows (work-order) | 10.2.4.3, 10.3.3.1, 10.3.3.3 | 7 |
| `part-disposition` | transactional | one part taken out of one asset, what was settled for it and who has it | the asset itself (fixed-asset.disposal) | 10.4.5, 10.4.6, 10.4.7 | 7 |
| `site-closure` | transactional | what was found, shut off, put right and accepted when the business left one place | each job (work-order), each hazardous load (waste-manifest) and the money (cost of the work orders) | 10.4.10.1, 10.4.10.2, 10.4.10.4 | 6 |
| `site-diary` | transactional | what happened on one building site on one day | an accident (Capabilities' drafted ehs-event) | 10.2.3.3 | 5 |
| `job-readiness` | transactional | whether one job could start on one day, and what it still waited for | the job (work-order) | 10.3.2.2 | 5 |
| `safe-work-permit` | transactional | the leave given inside the business to start one dangerous job, and to whom | what an authority allows (permit) | 10.3.2.5, 10.4.5 | 5 |
| `take-back-route` | master | one way old things are taken back, what it takes and what it costs | who runs it (party, supplier). The draft called it reference data; the business keeps this row itself, so it is master data | 10.4.4 | 4 |
| `asset-booking` | transactional | one stretch of time in which one machine or place is set aside for one use | the hours of people (shift-schedule) | 10.3.2.1 | 2 |
| `workplace-layout` | master | how one place of work is laid out: which area is for what, what stands in it and how people and things move through it | the rent and the address (lease), the design chosen and why (decision-record), and what a build costs | 10.1.2.1 | 6 |
| `site-survey` | transactional | what one study of one place found before the business committed to it | the rent and the score of the place (property-option) | 10.1.2.3 | 1 |

## What the drafts lack

- `construction-plan` needs `resources[].maker`: the maker of a component has no field in the draft.
- `waste-stream` needs `judged.class`: universal waste, used oil and medical waste are one value in the draft, so a form that asks which cannot be filled.
- `site-diary` needs `on_site[].machines` and `instructions`: the draft has no field for the machines on site and their hours, nor for an instruction given to the contractor.
- `workplace-layout` needs `keep[].areas` and `keep[].relation` and `supplies[].kind` and `supplies[].amount` and `allowances[].for` and `allowances[].share`: the draft cannot say that two areas must be close together or kept apart, how much power, water, drainage or data the building gives, or how much floor is left for aisles and growth.

## What other functions need from them

Supply Chain writes `workplace-layout` too, in 4.1.1.9, so its definition names no writer. Its documents need these from it:

- 4.1.1.9: The floor area set aside for each use, such as receiving, making, storing, shipping and offices (`areas[].use`, `areas[].size`)
- 4.1.1.9: The path that materials and people take between the areas (`flows[].who`, `flows[].through`)
- 4.1.1.9: The power, water, drainage and data the building can supply (`supplies[].kind`, `supplies[].amount`)
- 4.1.5.3: Allowance for receiving, staging, aisles and expected growth (`allowances[].for`, `allowances[].share`)
- 4.3.1.1: Where each station stands and the path material takes between them (`fitted[].what`, `fitted[].area`, `flows[].through`)

## The 4 that get no type

| Drafted type | Why | Where its contents go |
|---|---|---|
| `property-strategy` | it is a document | Each need is a requirement, the choice between an own place, a shared one or none is a decision-record, the market is a market-study, and how well today's place serves is a property-option for staying. One fact has no field: the day the position is looked at again, which belongs on the decision. |
| `site-safety-plan` | it is a document | Who may enter is an access-grant, each safeguard and who answers for it is a control, each danger is a risk and each rule is a policy. Risk and Compliance owns the last three, so Assets asks for them. |
| `site-watch` | types on main hold it | The duty is an obligation, each figure a metric-reading and each look at a fence a control-test. One fact has no field: what ends the duty, which belongs on Risk and Compliance's obligation. |
| `waste-outcome` | types on main hold it | What became of a load belongs on the line of the waste-manifest it went under, as one field for the treatment and its code. Assets owns that type. |

## For Torian to choose

- Where the large things the business plans to buy are kept: in the maintenance plan, which holds them today and lacks only who guarantees a loan and which orders pay for a line, or in a capital plan of their own, and the maintenance plan loses its list.
- Where the cost of a build or a place is worked out line by line: in Finance's forecast of kind cost, which has lines and assumptions and lacks what each figure rests on and where the money comes from, or in a cost estimate that Assets owns, which Risk and Compliance also needs for the cost of a repair: its lines, its range and what each figure rests on.

## Not Assets' to specify

`ranking` (shared), `obligation-assessment` (shared), `design-specification` (shared), `supplier-contract` (shared), `data-erasure` (shared), `technical-document` (shared), `asset-book-record` (finance), `variance-explanation` (finance), `supplier-check` (supply-chain), `freight-document` (supply-chain), `ehs-event` (capabilities).

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | a record keeps the version of the definition it was written under, and a new field is optional, so an older record still reads ([the register's fields](./README.md#where-things-are)) |
| 2 | open | not built: what a rerun does to a record a person approved is not settled, so no type here says it. It is one open choice for every process, under "Open: a record that a person already approved" in the page on running again ([pull request 1809](https://github.com/MGNMTY/Naive/pull/1809)) |
| 3 | not applicable | a record type starts nothing. The activity that writes it is started by [its program](./programs.ts) |
| 4 | answered | the schema refuses a record without a required field ([the test](./needed-types-test.ts)) |
| 5 | open | not built: a safe work permit or a booking that nobody answers, and how long the job waits for it |
| 6 | answered | a second write of the same version is refused ([the tables test](./on-its-own-tables-test.ts)) |
| 7 | answered | a field the schema does not name and a value of the wrong shape are refused ([the register test](./document-contents-test.ts)) |
| 8 | not applicable | a definition costs nothing to run |
| 9 | not applicable | a record leaves the business only through an activity of another function |
| 10 | answered | of two writers at the same moment one is kept and the other is told ([the tables test](./on-its-own-tables-test.ts)) |
| 11 | open | not built: a build, a closure or a dismantling that stops part way. Each has a lifecycle that can be cancelled, and what happens to its open jobs is not settled |
| 12 | open | not built: which of these need a person's yes. The drafts say so for a construction plan (money) and a site closure (law), and Torian has not agreed it |
