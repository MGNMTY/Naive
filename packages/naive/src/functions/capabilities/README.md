# capabilities

Up: [functions](../README.md)

## What this is

In the box this module is one function node of the 13, the root of the APQC elements beneath it (process group, process and activity) and the home of the programs that perform them and the records they write.

The business capabilities function (APQC 13.0, Develop and Manage Business Capabilities). Its governance side is process ownership; its operations side is process improvement, knowledge management, quality. This module holds the templates and frameworks Naive ships for it (EE-118 step 7). A function exists even when it ships nothing yet (EE-115), so the folder is here either way.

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
| [record-types.json](./record-types.json) | The record types this function defines as data (F-record-types): `metric` (`capabilities/metrics/[id]`), `metric-reading` (`capabilities/metric-readings/[id]`), `benchmark-comparison` (`capabilities/benchmarks/[id]`), `knowledge-article` (`capabilities/knowledge-articles/[id]`), `project` (`capabilities/projects/[id]`), `project-stakeholder-register` (`capabilities/stakeholders/[id]`), `element-retirement`, and the 13 listed in [new-types.ts](./new-types.ts). `node packages/naive/importers/record-catalog.ts` generates each one's schema, transitions block, data-model entry, route and need-now priors; edit this file, never the generated ones. |
| [decisions.json](./decisions.json) | The decision matrix |
| [document-contents.json](./document-contents.json) | What each activity, and each process with no activity, must document, from published templates and methods named per row, and whether a record can hold each part. `node packages/naive/src/checks/check-document-contents.ts` holds it to the record schemas |
| [documents-on-tables-test.ts](./documents-on-tables-test.ts) | Every document of this function made from the business's own tables on a real Postgres, with every field its sections name on the page |
| [writes.ts](./writes.ts) | What each activity that writes no record today should write, from which fields, and what it does when an input is missing, not good enough, changed or taken back; one `writes.ts` beside each process's program, in the shape of [specified.ts](./specified.ts). A person agreed it on 2026-12-26. The activities themselves are not built. [writes-test.ts](./writes-test.ts) holds it to the schemas and to the register, and [writes-acceptance-test.ts](./writes-acceptance-test.ts) runs each activity for real and fails until the activities are written. [writes-run-for-tests.ts](./writes-run-for-tests.ts) does the running, with a stand-in for the model and for the person, and [writes-stand-in-test.ts](./writes-stand-in-test.ts) shows that a right build passes it and eight kinds of wrong build do not |
| [new-types.ts](./new-types.ts) | The 13 record types and the fields this function's documents need, each held to one rule: a record is a fact the business asserts. [new-record-types.ts](./new-record-types.ts) holds their fields, who writes them and what they settle. A person agreed them on 2026-12-26, and they are defined in [record-types.json](./record-types.json). Six fields asked of other functions are not built. [new-types-test.ts](./new-types-test.ts) held the proposal to the register before the build and shows that a right build passes the check and wrong ones do not, and [new-types-acceptance-test.ts](./new-types-acceptance-test.ts) fails for each until it is there, with the whole schema as proposed |
| [design-documents.registry.json](./design-documents.registry.json) | A record |
| [handoff-v2.md](./handoff-v2.md) | Handoff v2: the handoff format |

## Time

Code here reads business time from the one clock, `packages/naive/src/platform/clock.ts` (`now`, `nowMs`, `nowIso`), so `NAIVE_NOW` pins it for a simulation or a test, and reads `wallClock()` only for elapsed time, timeouts, lock staleness and unique names (EE-281). `node packages/naive/src/checks/check-clock.ts` fails on a direct read of the system clock.

## Its APQC elements as code

Each element of levels 1 to 5 has its own folder here, with its description in `element.ts` (EE-337) and its program, effects and tests beside it; [`elements.ts`](./elements.ts) lists them all. In a description, APQC's words verbatim, every slot not derived yet a hole. See [`../metamodel/README.md`](../metamodel/README.md).
