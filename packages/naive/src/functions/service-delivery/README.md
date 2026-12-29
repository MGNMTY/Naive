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
| [record-types.json](./record-types.json) | The record types this function defines as data (F-record-types): `service-system` (`service-delivery/service-systems/[id]`), what a service is delivered on, and `service-run` (`service-delivery/service-runs/[id]`), one visit, session or job. The three it writes that another function writes too, `customer-requirement` and `service-solution` with Marketing and Sales and `service-level` with IT, are in [the shared list](../shared/record-types.json). `node packages/naive/importers/record-catalog.ts` generates each one's schema, transitions block, data-model entry, route and need-now priors; edit this file, never the generated ones. |
| [decisions.json](./decisions.json) | The decision matrix |
| [document-contents.json](./document-contents.json) | The document register: for each activity, and each process with no activities, the document it produces, the source its row cites, and for each content the record field that holds it or the record that should. `node packages/naive/src/checks/check-document-contents.ts` holds it to the schemas; the counts in its head may only improve. |
| [document-sources.json](./document-sources.json) | For each row of the register that rests on a published document: its address, the day it was opened and headings found there, word for word. Where our own reading did not find a content there, its note in the register says so; no check decides that. |
| [records-test.ts](./records-test.ts) | What this function's own records must be able to hold, one case per thing its documents need, with the shapes they must refuse |
| [what-silent-activities-write.ts](./what-silent-activities-write.ts) | A specification a person agreed on December 26: for each activity that names no record type that exists, the record it should write and from which fields, and what it does with an input that is missing, not good enough, changed or taken back |
| [what-silent-activities-write-test.ts](./what-silent-activities-write-test.ts) | Whether that specification is whole and true to the records |
| [raises.ts](./raises.ts) | How an activity raises a request or a decision, written once for all of them |
| [run-an-activity-for-tests.ts](./run-an-activity-for-tests.ts) | Runs one activity alone on the real runner and router, and says everything it leaves that is not as its case has it. Each process's `program-test.ts` holds its activities to their rows with it |
| [run-an-activity-for-tests-test.ts](./run-an-activity-for-tests-test.ts) | Proves that runner: thirteen activities built wrongly, each caught |
| [record-types-test.ts](./record-types-test.ts) | What the four record types have to take, refuse, point at and be moved by, as a person agreed them, and that every way to weaken one is caught |

## What the silent activities should write

26 of the 57 activities name no record type as an output.
9 of them rightly store nothing, because their result is worked out on every read.
The other 17, and 5.3.1 and 5.3.4, raise a request or a decision.
Each says in its program only which ones its records call for, and [`raises.ts`](./raises.ts) does the rest: it writes what is missing, writes an open one again when an input changes, asks a person before one is withdrawn, and leaves an answered one alone.
All 19 are built, and each process's `program-test.ts` runs them on the real runner and router.

Process group 5.3 also plans, starts, runs and checks the system each service is delivered on.
APQC names no activity under its four processes, so theirs are numbered by us, such as 5.3.1.N1.

- 5.3.1 asks for the equipment that is missing, has a model draft the parts, and a person agrees them. [`plan-a-service.recording.md`](./5.3-manage-and-operate-service-delivery-system/plan-a-service.recording.md) shows it with a real model.
- 5.3.2 starts an agreed system, has a person try it and put it live, and holds it when a part fails.
- 5.3.3 asks when each run a customer bought starts, and what happened on it.
- 5.3.4 asks for the remedy and for the customer to be told when something was late or missed, and asks a person for the cause.

[`run-a-service.recording.md`](./5.3-manage-and-operate-service-delivery-system/run-a-service.recording.md) shows a founder doing all the rest.

```mermaid
flowchart LR
  read["Service Delivery's records<br/>offer, engagement, service level"] --> act["An activity that writes nothing today"]
  other["Another function's records<br/>forecast, skill, people, invoice"] --> act
  act -->|"a required input is missing"| wants["request: wants that record"]
  act -->|"another function owns the result"| ask["request: requested"]
  act -->|"a person has to choose"| decide["decision-record: open"]
  act -->|"the result can be worked out"| nothing["writes nothing"]
  act -->|"this function owns the result"| own["service-system or service-run"]
  ask --> person["A person grants or refuses it"]
  decide --> person
```

A record a person has approved, refused or answered is left as it stands, whatever its inputs do afterwards.

## Its APQC elements as code

Each element of levels 1 to 5 has its own folder here, with its description in `element.ts` (EE-337) and its program, effects and tests beside it; [`elements.ts`](./elements.ts) lists them all. In a description, APQC's words verbatim, every slot not derived yet a hole. See [`../metamodel/README.md`](../metamodel/README.md).
