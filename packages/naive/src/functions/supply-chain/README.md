# supply-chain

Up: [functions](../README.md)

## What this is

In the box this module is one function node of the 13, the root of the APQC elements beneath it (process group, process and activity) and the home of the programs that perform them and the records they write.

The supply chain function (APQC 4.0, Manage Supply Chain for Physical Products). Its governance side is supplier approval; its operations side is sourcing, production, inventory and shipping. This module holds the templates and frameworks Naive ships for it (EE-118 step 7). A function exists even when it ships nothing yet (EE-115), so the folder is here either way.

## Where things are

This function's work is its level 3 programs, one per APQC level 3 process of its category, each in the folder of its element and all listed in [`programs.ts`](./programs.ts) (B15, EE-340, EE-524).
Each program's activities come from the level 4 elements, each an entry guard and an exit check over the records, and its tasks name who performs them.
`node packages/naive/importers/generate-programs.ts` wrote the modules, which are now source; their guards, checks and tasks are holes until a pull request writes them.
How a program is written, run and read is in [the program README](../../engine/program/README.md).

The function's hand-written code steps, each a body that settles a step by rule or a test that says whether a step is needed, are each in the folder of the element they serve, listed in [`code-steps.ts`](./code-steps.ts), and [`code-steps-test.ts`](./code-steps-test.ts) tests them.
A program imports the ones its elements run ([the shape of a rule](../../engine/program/code.ts)).

| Path | Holds |
|---|---|
| [function.json](./function.json) | The manifest: purpose, intake, measures, capability clusters |
| [record-types.json](./record-types.json) | The record types this function defines as data (F-record-types): `inventory-item` (`supply-chain/items/[id]`), `stock-count` (`supply-chain/stock-counts/[id]`), `shipment` (`supply-chain/shipments/[id]`), `bill-of-materials` (`supply-chain/bills-of-materials/[id]`), `requisition` (`supply-chain/requisitions/[id]`), `procurement-plan` (`supply-chain/procurement-plans/[id]`), `production-order` (`supply-chain/production-orders/[id]`), `lot` (`supply-chain/lots/[id]`), `inspection` (`supply-chain/inspections/[id]`), `production-strategy` (`supply-chain/strategies/[id]`), `quality-standard` (`supply-chain/quality-standards/[id]`), `distribution-limit` (`supply-chain/distribution-limits/[id]`), `plant-event` (`supply-chain/plant-events/[id]`), `plant-alarm` (`supply-chain/plant-alarms/[id]`), `request-for-quotation` (`supply-chain/requests-for-quotation/[id]`), `supplier-capacity` (`supply-chain/supplier-capacities/[id]`). `node packages/naive/importers/record-catalog.ts` generates each one's schema, transitions block, data-model entry, route and need-now priors; edit this file, never the generated ones. |
| [decisions.json](./decisions.json) | The decision matrix |
| [document-contents.json](./document-contents.json) | The document each of the 121 activities produces, what it must contain with the source for it, and which record field holds each item or which record would. `node packages/naive/src/checks/check-document-contents.ts` checks it against the record definitions |
| [silent-activities.ts](./silent-activities.ts) | What each of the 40 activities that wrote no record should write, or why it writes nothing, as agreed. [silent-activities-cases.ts](./silent-activities-cases.ts) tries every record that the 18 with something to write read: missing, not good enough, changed and taken back. [silent-activities-spec-test.ts](./silent-activities-spec-test.ts) holds the specification to itself, and [silent-activities-test.ts](./silent-activities-test.ts) runs the activities on a real Postgres and passes |
| [new-record-type-shapes.ts](./new-record-type-shapes.ts) | Seven record types this function's documents rest on, as agreed, in the shape of `record-types.json`. [new-record-types.ts](./new-record-types.ts) says why each stays a type, who writes it, the six fields that go on types that exist and the 106 contents they close. [new-record-types-cases.ts](./new-record-types-cases.ts) holds the records each must take and refuse, [new-record-types-spec-test.ts](./new-record-types-spec-test.ts) holds the specification to itself, and [new-record-types-test.ts](./new-record-types-test.ts) holds what is built to the specification |

### The activities that ask

40 activities had nothing that wrote a record.
18 of them now do: 12 ask for something, 2 draft a demand forecast and 4 put a decision to a person.
Four wait for a type or a field another function owns, and 18 are worked out on each read, so they store nothing.
Each of the 18 has one rule in its own folder that says what it wants, and [`raise.ts`](./raise.ts) makes that rule its guard, task and check.
A request is named after the record wanted and what it is about, never after who asks.

A founder reaches each of the 18 with `naive process` and the number of its process, such as `naive process 4.3.4`.
No process waits for another ([EE-604](../../../../../docs/decisions/EE-604.json)), and one that finds no record of a type it reads says which the business lacks.
[`ask-for-what-is-missing.use.ts`](./ask-for-what-is-missing.use.ts) plays two of them, and [its recording](./ask-for-what-is-missing.recording.md) shows what a founder sees.

```mermaid
flowchart LR
  read[Read the records it names] --> enough{Enough to go on?}
  enough -- no --> nothing[Write nothing]
  enough -- yes --> there{Already asked?}
  there -- same words --> nothing
  there -- no --> ask[Request, draft forecast or decision, waiting]
  there -- figure moved, for 4.1.5.3 and the forecasts of 4.1.2.1 and 4.1.2.5 --> second[Second request or draft that names the first]
  there -- figure moved, for the others --> nothing
  ask --> person{A person answers}
  second --> person
```

## Its APQC elements as code

Each element of levels 1 to 5 has its own folder here, with its description in `element.ts` (EE-337) and its program, effects and tests beside it; [`elements.ts`](./elements.ts) lists them all. In a description, APQC's words verbatim, every slot not derived yet a hole. See [`../metamodel/README.md`](../metamodel/README.md).
