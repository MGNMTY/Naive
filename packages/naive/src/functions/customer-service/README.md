# customer-service

Up: [functions](../README.md)

## What this is

In the box this module is one function node of the 13, the root of the APQC elements beneath it (process group, process and activity) and the home of the programs that perform them and the records they write.

The customer service function (APQC 6.0, Manage Customer Service). Its governance side is support policies and refunds authority; its operations side is support channels, help content, customer feedback. This module holds the templates and frameworks Naive ships for it (EE-118 step 7). A function exists even when it ships nothing yet (EE-115), so the folder is here either way.

## Where things are

This function's work is its level 3 programs, one per APQC level 3 process of its category, in folders nested by level (B15, EE-340, EE-524): a folder per process group, process and activity, the program beside its process and the code of a task beside its activity. [`programs.ts`](./programs.ts) lists every program.
Each program's activities come from the level 4 elements, each an entry guard and an exit check over the records, and its tasks name who performs them.
`node packages/naive/importers/generate-programs.ts` wrote the modules, which are now source; their guards, checks and tasks are holes until a pull request writes them.
How a program is written, run and read is in [the program README](../../engine/program/README.md).

The function's hand-written rules, each a body that settles a task or a test that says whether an activity is needed, are each in the folder of the element it serves (EE-523), and its program imports it.
[`code-steps.ts`](./code-steps.ts) lists them for the check, [`code-steps-test.ts`](./code-steps-test.ts) tests them, and [`support-records.ts`](./support-records.ts) holds what more than one process reads.

Case triage (EE-258) is activity 6.2.2.2, in [`case-triage.ts`](./6.2-plan-and-manage-customer-service-contacts/6.2.2-manage-customer-service-problems-requests-and-inquiries/6.2.2.2-analyze-problems-requests-and-inquiries/case-triage.ts) with its questions beside it.
The program asks the judge one request per new case; code writes each sure label (reason, severity, bug, capability, repeat) through the door; and a person takes on each case that may match an escalation rule or has no sure reason or severity.
The route the judge gives (defect, buying interest or neither) is in the run's trace only.
Run it with `node packages/naive/importers/run-program.ts <business dir> 6.2.2`.

| Path | Holds |
|---|---|
| [function.json](./function.json) | The manifest: purpose, intake, measures, capability clusters |
| [record-types.json](./record-types.json) | The record types this function defines as data (F-record-types): `survey` (`support/surveys/[id]`), `survey-response` (`support/survey-responses/[id]`), `recall` (`support/recalls/[id]`), `return-authorisation` (`support/returns/[id]`). `node packages/naive/importers/record-catalog.ts` generates each one's schema, transitions block, data-model entry, route and need-now priors; edit this file, never the generated ones. |
| [decisions.json](./decisions.json) | The decision matrix |
| [document-contents.json](./document-contents.json) | The document control register: for each of the 49 activities and the 15 processes with no activity, the document it produces, what that document must hold, the source that says so, and the record field that holds it. [`check-document-contents.ts`](../../checks/check-document-contents.ts) holds it to the schemas. Run it for the counts. `holder` names the record type that would hold each content nothing holds; it is empty where a record type drafted on December 23, and not on main, would, and `note` names that type. |
| [document-sources.json](./document-sources.json) | For each row whose basis is `sourced`: the address of the published document it cites, the day it was opened, and headings or field labels found there, word for word. A `note` in the register may say that a content, or a part of it, is not in its source. That is our own reading, and no check decides it. |
| [support-documents-test.ts](./support-documents-test.ts) | Writes test records of this function through the door into Postgres, with some of the fields the register asked for. It sees the channel, the refund rule and a reason to escalate in the support policy document, and that each record refuses a wrong value |

## Its APQC elements as code

Each element of levels 1 to 5 has its own folder here, with its description in `element.ts` (EE-337) and its program, effects and tests beside it; [`elements.ts`](./elements.ts) lists them all. In a description, APQC's words verbatim, every slot not derived yet a hole. See [`../metamodel/README.md`](../metamodel/README.md).
