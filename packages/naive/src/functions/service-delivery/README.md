# service-delivery

Up: [functions](../README.md)

## What this is

In the box this module is one function node of the 13, the root of the APQC elements beneath it (process group, process and activity) and the home of the programs that perform them and the records they write.

The service delivery function (APQC 5.0, Deliver Services). Its governance side is service standards; its operations side is delivery runbooks and engagements. This module holds the templates and frameworks Naive ships for it (EE-118 step 7). A function exists even when it ships nothing yet (EE-115), so the folder is here either way.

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
| [record-types.json](./record-types.json) | The record types this function defines as data (F-record-types): `service-level` (`service-delivery/service-levels/[id]`). `node packages/naive/importers/record-catalog.ts` generates each one's schema, transitions block, data-model entry, route and need-now priors; edit this file, never the generated ones. |
| [decisions.json](./decisions.json) | The decision matrix |
| [document-contents.json](./document-contents.json) | The document register: for each activity, and each process with no activities, the document it produces, the published source its contents come from, and for each content the record field that holds it or the record that should. `node packages/naive/src/checks/check-document-contents.ts` holds it to the schemas; the counts in its head may only improve. |
| [records-test.ts](./records-test.ts) | What this function's own records must be able to hold, one case per thing its documents need, with the shapes they must refuse |
| [what-silent-activities-write.ts](./what-silent-activities-write.ts) | A specification no person has agreed yet: for each activity that names no record type that exists, the record it should write and from which fields, and what it does with an input that is missing, not good enough, changed or taken back |
| [what-silent-activities-write-test.ts](./what-silent-activities-write-test.ts) | Whether that specification is whole and true to the records. With `--accept`, one acceptance test per activity on the real runner, which fails until the activity is built |
| [new-record-types.ts](./new-record-types.ts), [new-record-type-shapes.ts](./new-record-type-shapes.ts) | A specification no person has agreed yet: four record types the register waits on, with why each is a record, its class, its shape, who writes it and the contents it closes, and the choices left to a person |
| [new-record-types-test.ts](./new-record-types-test.ts) | Whether that specification is whole. With `--accept`, what has to be true once the types are built |

## What the silent activities should write

30 of the 57 activities name no record type that exists.
9 of them rightly store nothing, because their result is worked out on every read.
19 are specified over record types that exist today, and 2 wait for a new type: these 21 are not built.

```mermaid
flowchart LR
  read["Service Delivery's records<br/>offer, engagement, service level"] --> act["An activity that writes nothing today"]
  other["Another function's records<br/>forecast, skill, people, invoice"] --> act
  act -->|"a required input is missing"| wants["request: wants that record"]
  act -->|"another function owns the result"| ask["request: requested"]
  act -->|"a person has to choose"| decide["decision-record: open"]
  act -->|"the result can be worked out"| nothing["writes nothing"]
  act -->|"no type holds the result"| wait["waits for service-system or service-run"]
  ask --> person["A person grants or refuses it"]
  decide --> person
```

What an activity does to a record a person has already approved is not settled, and each row leaves such a record alone.

## Its APQC elements as code

Each element of levels 1 to 5 has its own folder here, with its description in `element.ts` (EE-337) and its program, effects and tests beside it; [`elements.ts`](./elements.ts) lists them all. In a description, APQC's words verbatim, every slot not derived yet a hole. See [`../metamodel/README.md`](../metamodel/README.md).
