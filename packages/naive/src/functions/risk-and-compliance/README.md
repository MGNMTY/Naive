# risk-and-compliance

Up: [functions](../README.md)

## What this is

In the box this module is one function node of the 13, the root of the APQC elements beneath it (process group, process and activity) and the home of the programs that perform them and the records they write.

The legal, risk and compliance function (APQC 11.0, Manage Enterprise Risk, Compliance, Remediation, and Resiliency). Its governance side is policies, the risk register, contract approval; its operations side is filings, contract work, privacy requests. This module holds the templates and frameworks Naive ships for it (EE-118 step 7). A function exists even when it ships nothing yet (EE-115), so the folder is here either way.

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
| [record-types.json](./record-types.json) | The record types this function defines as data (F-record-types): `policy` (`legal/policies/[id]`), `policy-exception` (`legal/policy-exceptions/[id]`), `control` (`legal/controls/[id]`), `control-test` (`legal/control-tests/[id]`), `audit` (`legal/audits/[id]`), `audit-finding` (`legal/audit-findings/[id]`), `corrective-action` (`legal/corrective-actions/[id]`), `continuity-plan` (`legal/continuity-plans/[id]`), `exercise` (`legal/exercises/[id]`), `legal-hold` (`legal/legal-holds/[id]`), `filing` (`legal/filings/[id]`), `authority-notice` (`legal/authority-notices/[id]`), `insurance-review` (`legal/insurance-reviews/[id]`), `damage-study` (`legal/damage-studies/[id]`), `risk-activity-review` (`legal/risk-activity-reviews/[id]`), `obligation-assessment` (`legal/obligation-assessments/[id]`), `rule-watch` (`legal/rule-watches/[id]`). `legal-opinion` (`legal/legal-opinions/[id]`) belongs to the business, because External Relationships writes it too, and is in [the shared catalog](../shared/record-types.json). `node packages/naive/importers/record-catalog.ts` generates each one's schema, transitions block, data-model entry, route and need-now priors; edit this file, never the generated ones. |
| [document-contents.json](./document-contents.json) | The document control register: for each of the 34 activities, and each of the 11 processes with no activity under it, the document it must produce, what that document must contain, the source it cites or that it is our own proposal, and whether a record can hold each content. A note may say that a content is not in the cited source. `node packages/naive/src/checks/check-document-contents.ts` holds it to the record schemas. |
| [what-an-activity-writes.ts](./what-an-activity-writes.ts) | The shape in which an activity says what it writes. Eleven activities each state it in the `what-it-writes.ts` of their own folder, beside the rule that does it. [what-the-activities-write-test.ts](./what-the-activities-write-test.ts) holds each rule to it, and [what-the-activities-write-run-test.ts](./what-the-activities-write-run-test.ts) runs each in its program through the router. |
| [what-the-activities-write-on-postgres-test.ts](./what-the-activities-write-on-postgres-test.ts) | Runs each of the eleven in its program with the records on a real Postgres 18. The run holds one activity at a time. |
| [what-starts-the-activities-test.ts](./what-starts-the-activities-test.ts) | Asks, over the shipped programs, what makes 11.1.1, 11.1.3, 11.3.3 and 11.4.5 due: a quarter that has passed, an approved risk policy, a new metric reading, a new, resumed or replanned repair, the answer to its question, and a finished repair. |
| [what-the-rules-share.ts](./what-the-rules-share.ts) | Reading the records a run handed over, naming a request after the record wanted and what it is about, and leaving out what an earlier run wrote. |
| [what-is-still-owed.ts](./what-is-still-owed.ts) | The exit of an activity that looks at the records again and passes when nothing is owed. |
| [record-types-asked-for.ts](./record-types-asked-for.ts) | The six record types this function asks for, so its documents can hold what no record held: what each asserts, its fields, who writes it, and which drafts were refused, left to another function or put to a person. [record-types-asked-for-test.ts](./record-types-asked-for-test.ts) holds the types to it, whole schema and all, with [record-types-asked-for-values.ts](./record-types-asked-for-values.ts), and [record-types-asked-for-spec-test.ts](./record-types-asked-for-spec-test.ts) holds it to itself. Five of the types are in [record-types.json](./record-types.json), and legal-opinion, which two functions write, is in [the shared list](../shared/record-types.json). [record-types-that-wait-test.ts](./record-types-that-wait-test.ts) asks for the two parts that stand on types of other functions: a drill of an emergency plan and who may declare a crisis. |
| [decisions.json](./decisions.json) | The decision matrix. It has no `security-tightening` row: the connections (`it/connections/[id]`) are the IT function's to write and this function only reads them, so a control to tighten goes to the IT agent as a handoff naming the control and the duty or risk behind it, and IT decides it ([functions/it/decisions.json](../it/decisions.json)) |

## Its APQC elements as code

Each element of levels 1 to 5 has its own folder here, with its description in `element.ts` (EE-337) and its program, effects and tests beside it; [`elements.ts`](./elements.ts) lists them all. In a description, APQC's words verbatim, every slot not derived yet a hole. See [`../metamodel/README.md`](../metamodel/README.md).
