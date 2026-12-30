# products

Up: [functions](../README.md)

## What this is

In the box this module is one function node of the 13, the root of the APQC elements beneath it (process group, process and activity) and the home of the programs that perform them and the records they write.

The products and services function (APQC 2.0, Develop and Manage Products and Services). Its governance side is product decision rights; its operations side is specs, roadmaps and the work of building (MAD, for software). This module holds the templates and frameworks Naive ships for it (EE-118 step 7). A function exists even when it ships nothing yet (EE-115), so the folder is here either way.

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
| [record-types.json](./record-types.json) | The record types this function defines as data (F-record-types): `warranty-claim-code` (`product/warranty-claim-codes/[id]`). `node packages/naive/importers/record-catalog.ts` generates its schema, transitions block, data-model entry, route and need-now priors; edit this file, never the generated ones. |
| [decisions.json](./decisions.json) | The decision matrix |
| [record-types-needed.md](./record-types-needed.md) | Why this function has `warranty-claim-code`, agreed by Torian on 2026-12-26: the content of its register ([document-contents.json](./document-contents.json)) no other type could hold, with the type's class, its writer and the content it holds; each field with its shape, whether a record must carry it and where a reference points; the record types drafted on December 23 held against the rule for what a record is; and what was agreed on each choice. [`needed-record-types-products.ts`](../../checks/needed-record-types-products.ts) is the specification as data, `node packages/naive/src/checks/needed-record-types-spec-test.ts` holds it to itself, and `node packages/naive/src/checks/needed-record-types-products-test.ts` is its acceptance test, which the built type passes. Agreed the same day and not built: `warranty-policy`, a master record of the warranty's terms, told to the Risk and Compliance thread first |

## Its APQC elements as code

Each element of levels 1 to 5 has its own folder here, with its description in `element.ts` (EE-337) and its program, effects and tests beside it; [`elements.ts`](./elements.ts) lists them all. In a description, APQC's words verbatim, every slot not derived yet a hole. See [`../metamodel/README.md`](../metamodel/README.md).
