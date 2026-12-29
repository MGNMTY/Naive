# human-capital

Up: [functions](../README.md)

## What this is

In the box this module is one function node of the 13, the root of the APQC elements beneath it (process group, process and activity) and the home of the programs that perform them and the records they write.

The human capital (HR) function (APQC 7.0, Develop and Manage Human Resources, element 10007). Its governance side is HR policies, the handbook, hiring decision rights; its operations side is recruiting, onboarding, payroll runs. This module holds the templates and frameworks Naive ships for it (EE-118 step 7). A function exists even when it ships nothing yet (EE-115), so the folder is here either way.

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
| [record-types.json](./record-types.json) | The record types this function defines as data (F-record-types): `org-unit` (`people/org-units/[id]`), `skill` (`people/skills/[id]`), `training-plan` (`people/training-plans/[id]`), `training-record` (`people/training-records/[id]`), `shift-schedule` (`people/schedules/[id]`), `timesheet` (`people/timesheets/[id]`), and the 22 of [new-types.ts](./new-types.ts), from `assessment-tool` to `work-assignment`. `node packages/naive/importers/record-catalog.ts` generates each one's schema, transitions block, data-model entry, route and need-now priors; edit this file, never the generated ones. |
| [document-contents.json](./document-contents.json) | The document control register: for each activity, and each process with no activity under it, the document it must produce, the published document it cites, such as a blank template, a filled example or a guide, and whether a field holds each item. An item no existing record type can hold has a null `holder` and a note that starts with `Owed`. `node packages/naive/src/checks/check-document-contents.ts` holds it to the record schemas and to its own baseline, which may only shrink. |
| [document-sources.json](./document-sources.json) | What was found in the document each row of the register cites: the address, the day it was opened, and headings or field labels, word for word and never a passage. `node packages/naive/src/checks/check-document-sources.ts` opens the ones a change touches and looks for them. An entry marked `by_hand` names a site that refuses some programs. |
| [silent-activities.ts](./silent-activities.ts) | The specification Torian agreed on 2026-12-26: what each of 26 activities writes or asks for, who gives each field, from which inputs, and what it does without each one. [`silent-activities-acceptance-test.ts`](./silent-activities-acceptance-test.ts) holds each activity's program to it, run alone on a test business. [`silent-activities-test.ts`](./silent-activities-test.ts) holds the specification to itself. |
| [run-one-activity-for-tests.ts](./run-one-activity-for-tests.ts) | Runs one activity alone on a test business, with a stand-in for the model and for the person, and says in words what it does otherwise than its specification. [`run-one-activity-test.ts`](./run-one-activity-test.ts) proves that a right program passes and a wrong one is found. |
| [writes-one-record.ts](./writes-one-record.ts) | An activity that writes one record: it begins once the inputs it waits for are good enough, goes on without the others with its run graded lower, and draws the record up again when an input changes while nobody has answered it. |
| [start-with-people.use.ts](./start-with-people.use.ts) | A founder starts with any part of the work on people, played from the terminal, with [what it saw](./start-with-people.recording.md). |
| [asks.ts](./asks.ts) | The two ways an activity asks: a request for a record another function owns, named after the record wanted, and an open question for the founder with the options worded and no answer. |
| [good-enough.ts](./good-enough.ts) | When a goal, a budget, a policy, a duty, a training plan or a training record is good enough to work from. |
| [new-types.ts](./new-types.ts), [new-record-types.json](./new-record-types.json) | The specification Torian agreed on 2026-12-26 of the record types the documents need: why each is a fact, what was folded or is worked out, and the answer to each of three choices. The terms of an employee's work have a record of their own (`employment-contract`), so reading rights keep pay apart from supplier contracts; one `compensation-plan` holds pay levels, benefits and leave; and the tasks of a job are on the role. [`new-types-acceptance-test.ts`](./new-types-acceptance-test.ts) holds the built types to it, field by field, and [`new-types-test.ts`](./new-types-test.ts) proves that check, which is in [new-types-for-tests.ts](./new-types-for-tests.ts). [`new-types-on-postgres-test.ts`](./new-types-on-postgres-test.ts) writes and reads one test record of each on a real Postgres. |
| [documents-test.ts](./documents-test.ts) | Writes test records to a local Postgres and reads the organization chart and the hiring plan back: each added section shows its values, is left out when no record holds anything for it, and shows nothing to somebody who may not read the records (EE-773). |
| [decisions.json](./decisions.json) | The decision matrix |
| [FOUNDER_OPERATING_MODEL_CAMPAIGN_2026-10-14.md](./FOUNDER_OPERATING_MODEL_CAMPAIGN_2026-10-14.md) | Operating model campaign (stub) |
| [capabilities/agent-capabilities.json](./capabilities/agent-capabilities.json) | A record |

## Its APQC elements as code

Each element of levels 1 to 5 has its own folder here, with its description in `element.ts` (EE-337) and its program, effects and tests beside it; [`elements.ts`](./elements.ts) lists them all. In a description, APQC's words verbatim, every slot not derived yet a hole. See [`../metamodel/README.md`](../metamodel/README.md).
