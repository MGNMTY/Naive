# assets

Up: [functions](../README.md)

## What this is

In the box this module is one function node of the 13, the root of the APQC elements beneath it (process group, process and activity) and the home of the programs that perform them and the records they write.

The assets and facilities function (APQC 10.0, Acquire, Construct, and Manage Assets). Its governance side is purchase approval; its operations side is equipment, property and leases. This module holds the templates and frameworks Naive ships for it (EE-118 step 7). A function exists even when it ships nothing yet (EE-115), so the folder is here either way.

## Where things are

This function's work is its level 3 programs, one per APQC level 3 process of its category, each in the folder of its element and all listed in [`programs.ts`](./programs.ts) (B15, EE-340, EE-524).
Each program's activities come from the level 4 elements, each an entry guard and an exit check over the records, and its tasks name who performs them.
`node packages/naive/importers/generate-programs.ts` wrote the modules, which are now source; their guards, checks and tasks are holes until a pull request writes them.
How a program is written, run and read is in [the program README](../../engine/program/README.md).

The function's hand-written code steps, each a body that settles a step by rule or a test that says whether a step is needed, are each in the folder of the element they serve, listed in [`code-steps.ts`](./code-steps.ts), and [`code-steps-test.ts`](./code-steps-test.ts) tests them.
A program imports the ones its elements run ([the shape of a rule](../../engine/program/code.ts)).

| Path | Holds |
|---|---|
| [function.json](./function.json) | The function's manifest: purpose, intake, measures and capability clusters |
| [record-types.json](./record-types.json) | The record types this function defines as data (F-record-types): `work-order` (`assets/work-orders/[id]`), `maintenance-plan` (`assets/plans/[id]`), `permit` (`assets/permits/[id]`), `hazardous-substance` (`assets/hazardous-substances/[id]`), `waste-manifest` (`assets/waste-manifests/[id]`), `access-grant` (`assets/access/[id]`), `property-option` (`assets/property-options/[id]`). `node packages/naive/importers/record-catalog.ts` generates each one's schema, transitions block, data-model entry, route and need-now priors; edit this file, never the generated ones. |
| [decisions.json](./decisions.json) | The decision matrix |
| [document-contents.json](./document-contents.json) | The document register: for each of the 64 activities, and each of the 8 processes with no activity under it, the document it must produce, the published source its contents come from, and whether a field holds each content. `node packages/naive/src/checks/check-document-contents.ts` holds it against the record schemas. An item with no holder names in its note the record type it needs, and those types are not built on main. |
| [test-records.ts](./test-records.ts) | One filled test record of each of the twenty-three types this function owns; the fourteen of [`needed-types.ts`](./needed-types.ts) are written in [`test-records-of-needed-types.ts`](./test-records-of-needed-types.ts). [`document-contents-test.ts`](./document-contents-test.ts) holds the register's fields against them, and [`on-its-own-tables-test.ts`](./on-its-own-tables-test.ts) writes them through the door on a real Postgres. |
| [silent-activities.md](./silent-activities.md) | A specification waiting for a person's yes: what each activity that writes no record should write. [`silent-activities.ts`](./silent-activities.ts) holds it, and [`silent-activities-test.ts`](./silent-activities-test.ts) runs each activity and fails until the elements and programs follow it. [`silent-activities-run-test.ts`](./silent-activities-run-test.ts) proves that a wrong build is found. |
| [needed-types.md](./needed-types.md) | A specification waiting for a person's yes: the record types this function needs. [`needed-types.ts`](./needed-types.ts) says what each is for, [`needed-types-catalog.ts`](./needed-types-catalog.ts) writes each out in full, and [`needed-types-test.ts`](./needed-types-test.ts) compares the whole of each with it and fails until they are written. [`needed-types-faults-test.ts`](./needed-types-faults-test.ts) proves that a wrong one is found. |

## Its APQC elements as code

Each element of levels 1 to 5 has its own folder here, with its description in `element.ts` (EE-337) and its program, effects and tests beside it; [`elements.ts`](./elements.ts) lists them all. In a description, APQC's words verbatim, every slot not derived yet a hole. See [`../metamodel/README.md`](../metamodel/README.md).
