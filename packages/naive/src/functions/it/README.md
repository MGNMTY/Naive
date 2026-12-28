# it

Up: [functions](../README.md)

## What this is

In the box this module is one function node of the 13, the root of the APQC elements beneath it (process group, process and activity) and the home of the programs that perform them and the records they write.

The information technology function (APQC 8.0, Manage Information Technology (IT)). Its governance side is tool approval (scored by Jev, EE-042); its operations side is accounts, integrations, devices and access. This module holds the templates and frameworks Naive ships for it (EE-118 step 7). A function exists even when it ships nothing yet (EE-115), so the folder is here either way.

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
| [record-types.json](./record-types.json) | The record types this function defines as data (F-record-types): `service` (`it/services/[id]`), `configuration-item` (`it/configuration-items/[id]`), `incident` (`it/incidents/[id]`), `service-request` (`it/service-requests/[id]`), `change-request` (`it/changes/[id]`), `software-release` (`it/releases/[id]`), `architecture-principle` (`it/architecture-principles/[id]`), `venture-data-model` (`it/data-models/[id]`). `node packages/naive/importers/record-catalog.ts` generates each one's schema, transitions block, data-model entry, route and need-now priors; edit this file, never the generated ones. |
| [document-contents.json](./document-contents.json) | The document register: for each of the 251 activities, the document it makes, the published source its contents were taken from, each content, and the record field that holds it or what would. Checked by `packages/naive/src/checks/check-document-contents.ts`; [`documents-on-tables-test.ts`](./documents-on-tables-test.ts) writes the fields it names on eight of this function's record types to a real Postgres, reads them back, and makes the systems inventory and the data and access policy from them |
| [document-sources.json](./document-sources.json) | What was read in the published document of each of the 248 rows that cite one: its address, the day it was opened, and headings found there, word for word. Where a content, or a part of it, is not in that document, its note in document-contents.json says so and says where it comes from |
| [what-it-writes.ts](./what-it-writes.ts) | What each of 126 activities writes, as Torian agreed on 2026-12-26: the records and fields, where each value comes from, and what the activity does about an input that is missing, not good enough, changed or taken back. Each process states its own in the `what-it-writes.ts` of its folder, in the shape of [`writing.ts`](./writing.ts), and names the activities left out with the reason. The programs that write them are a build of their own, and [`built.ts`](./built.ts) lists each activity once its program is there |
| [record-types-asked-for](./record-types-asked-for/index.ts) | The record types this function asks for, because its documents have contents that no record can hold: what one record asserts, its fields and who writes it, with the drafts that were turned down, the types other functions own and the choice a person makes. The nine are agreed and written. [`record-types-asked-for-test.ts`](./record-types-asked-for-test.ts) holds the specifications together and fails unless each of the nine is written as specified |
| [decisions.json](./decisions.json) | The decision matrix. The architect approves a free new dependency (`new-dependency-free`), because the architect holds that grant in the default delegation and product-lead does not |
| [capability-clusters.json](./capability-clusters.json) | The capability cluster catalog (lead agents build plan item 7): the whole-venture monorepo thesis's six clusters, the functions that depend on each and the gap kinds that justify an outside tool. It names no vendor; a venture's connection record (`it/connections/<id>.json`, `packages/naive/src/records/connection.schema.json`) names its own system, and may name `endpoints` (EE-304). Checked by `packages/naive/src/checks/check-connections.ts` |
| [language-rubric.json](./language-rubric.json) | The language rubric (EE-189): eight criteria for judging which programming language fits a system, each with a question, why, a 0 to 4 scale, its sources and a default weight that is an unvalidated prior, and Naive's own choices as worked examples (TypeScript on Effect for the framework, Lean 4 for proofs). `scoreLanguages` in `packages/naive/src/engine/language-rubric.ts` ranks candidates and a person decides; checked by `packages/naive/src/checks/check-language-rubric.ts`. |
| [visibility-rubric.json](./visibility-rubric.json) | The visibility rubric (EE-222): five criteria for judging how far a tool gives the system visibility of an activity and how far the venture owns the record, each with a question, why, a 0 to 4 scale, its sources and a default weight that is an unvalidated prior a venture replaces under `visibility` in `naive.config.json`; a gate on consent and retention; a blind spot where nothing is recorded; the channels an activity is performed on, read from the words of its statement; and the tool kinds that capture each, named as kinds and never as vendors. `scoreTools` in `packages/naive/src/engine/visibility-rubric.ts` ranks candidates and `naive tools recommend` reads a goal (`packages/naive/src/engine/tool-recommendations.ts`); checked by `packages/naive/src/checks/check-visibility-rubric.ts`. A person decides |

## Its APQC elements as code

Each element of levels 1 to 5 has its own folder here, with its description in `element.ts` (EE-337) and its program, effects and tests beside it; [`elements.ts`](./elements.ts) lists them all. In a description, APQC's words verbatim, every slot not derived yet a hole. See [`../metamodel/README.md`](../metamodel/README.md).
