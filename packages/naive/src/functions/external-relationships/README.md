# external-relationships

Up: [functions](../README.md)

## What this is

In the box this module is one function node of the 13, the root of the APQC elements beneath it (process group, process and activity) and the home of the programs that perform them and the records they write.

The external relationships function (APQC 12.0, Manage External Relationships). Its governance side is who may speak for the venture; its operations side is investor relations, partners, press and government affairs. This module holds the templates and frameworks Naive ships for it (EE-118 step 7). A function exists even when it ships nothing yet (EE-115), so the folder is here either way.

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
| [record-types.json](./record-types.json) | The record types this function defines as data (F-record-types): `partner` (`relationships/partners/[id]`), `advocacy-position` (`relationships/advocacy/[id]`), `press-release` (`relationships/press-releases/[id]`), `board-meeting` (`relationships/board-meetings/[id]`), `contract` (`relationships/contracts/[id]`), `ip-asset` (`relationships/ip/[id]`), `relationship-assessment` (`relationships/assessments/[id]`), `engagement-program` (`relationships/engagement-programs/[id]`), `interest-declaration` (`relationships/interests/[id]`), `matter-budget` (`relationships/matter-budgets/[id]`), `counsel-work` (`relationships/counsel-work/[id]`), `ip-use` (`relationships/ip-uses/[id]`). The legal matter (`relationships/matters/[id]`) belongs to the business, because this function and Risk and Compliance both write it (EE-602), so [the shared list](../shared/record-types.json) holds it. `node packages/naive/importers/record-catalog.ts` generates each one's schema, its transitions block where it has a lifecycle, its data-model entry, route and need-now priors; edit this file, never the generated ones. |
| [decisions.json](./decisions.json) | The decision matrix |
| [document-contents.json](./document-contents.json) | The document control register: for each activity, and each process with no activity under it, the document it produces, the published template its contents come from, and which record holds each item. [`check-document-contents.ts`](../../checks/check-document-contents.ts) holds it to the schemas, and [`document-contents-test.ts`](./document-contents-test.ts) holds its notes to them too |
| [document-sources.json](./document-sources.json) | What was read in the published template of each row of the register: its address, the day it was opened, and at least three headings or field labels found there, word for word (EE-746) |
| [silent-activities.ts](./silent-activities.ts) | What each activity that wrote no record should write, or why that cannot be said yet. A person agreed it on 2026-12-26, except what its header says nobody has agreed. [`silent-activities-acceptance-test.ts`](./silent-activities-acceptance-test.ts) runs the program of each of the 12 that could be said |
| [calls-for.ts](./calls-for.ts) | The two shapes those 12 activities are built from: `asksFor` asks the owner of a record for a change, and `putsToAPerson` puts a decision to a person. [`calls-for-test.ts`](./calls-for-test.ts) plays both over several days |
| [new-types.ts](./new-types.ts) | The seven record types this function's documents needed, agreed on 2026-12-26 and built: which contents each closes, which drafts are no record type, and the two that wait until the business has one to record. [`new-types.json`](./new-types.json) holds each type in full, and [`new-types-acceptance-test.ts`](./new-types-acceptance-test.ts) holds the built types to it. Writing `ip-use` is not built: it has to say where a right was seen in use, and no record holds that, because a licence says who may use it and not that somebody was found using it |

## Its APQC elements as code

Each element of levels 1 to 5 has its own folder here, with its description in `element.ts` (EE-337) and its program, effects and tests beside it; [`elements.ts`](./elements.ts) lists them all. In a description, APQC's words verbatim, every slot not derived yet a hole. See [`../metamodel/README.md`](../metamodel/README.md).
