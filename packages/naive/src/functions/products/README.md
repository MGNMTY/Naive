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

The function's hand-written code steps, each a body that settles a step by rule or a test that says whether a step is needed, are in [`engine/element-code/products.ts`](../../engine/element-code/products.ts), and [`engine/element-code/products-test.ts`](../../engine/element-code/products-test.ts) tests them.
A program attaches each one to its element ([the element code README](../../engine/element-code/README.md)).

| Path | Holds |
|---|---|
| [function.json](./function.json) | The manifest: purpose, intake, measures, capability clusters |
| [decisions.json](./decisions.json) | The decision matrix |

## Its APQC elements as code

[`pcf/`](./pcf/index.ts) holds this function's elements of levels 1 to 5 as Elements of the metamodel (EE-337): one module per process group and one per process with its activities and tasks, APQC's words verbatim, every slot not derived yet a hole. See [`../metamodel/README.md`](../metamodel/README.md).
