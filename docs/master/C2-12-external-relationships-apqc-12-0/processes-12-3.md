# External relationships: the processes of 12.3 Manage relations with board of directors

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 12.3.1 Report financial results (APQC 11042)

Definition: Reports the financial results Finance recorded to the board and, where released, to the public, as a document compiled from Finance's statements. Widened: it also keeps the relationship with each director it reports to (the contract page, [section 4a](contract.md#4a-widenings-in-place-of-added-elements)). (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | Finance closes a period's statements, or a board meeting or release falls due |
| End state | the report compiled from the period's statements, approved and sent, each copy logged |
| Primary output | financial-results-report |
| Outputs | financial-results-report (Compiled); relationship (Stored); disclosure (Stored); request: the period's statements (Request) |
| Inputs | financial-statement (boundary); money-summary (computed); budget (boundary); goal (boundary); board (boundary); ownership (boundary) |
| Controls | publication-policy; decision-rights (public release) |
| Mechanisms | code (store, compute, compile, route, deliver); external relationships agent (draft, judge); founder (decide, approve, send, commit) |
| Measures | days from period close to report sent |
| Done conditions | every figure and claim cites a record of its owner [code: citation check (built)]; the report binds the period-keyed statements, so it can be reproduced [code: snapshot rule (B13)]; the sent bytes are the approved bytes, delivered once [code: disclosure sha256 and intent-log check (C4 send program)]; a person approved the exact text, recipients and channel [person: signed act] |

APQC note (verbatim): "Reporting financial results to management, and releasing results to the public. Report financial statements, including the income statement, balance sheet, and statement of cash flows."

### 12.3.2 Report audit findings (APQC 11043)

Definition: Reports the audit findings Risk and compliance recorded to the board, with their causes and the remediation asked for. Widened in the same way as 12.3.1 (the contract page, [section 4a](contract.md#4a-widenings-in-place-of-added-elements)). (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | an audit finding is recorded, or a board meeting falls due |
| End state | the report compiled and sent, and each finding with a remediation request |
| Primary output | audit-findings-report |
| Outputs | audit-findings-report (Compiled); relationship (Stored); disclosure (Stored); request: remediation (Request) |
| Inputs | audit-finding (boundary); audit (boundary); risk (boundary); board (boundary) |
| Controls | publication-policy |
| Mechanisms | code (store, compute, compile, route, deliver); external relationships agent (draft, judge); founder (decide, approve, send, commit) |
| Measures | findings reported within the period |
| Done conditions | every figure and claim cites a record of its owner [code: citation check (built)]; each finding in the report has a remediation request to Risk and compliance [code: reference check]; the sent bytes are the approved bytes, delivered once [code: disclosure sha256 and intent-log check (C4 send program)] |

APQC note (verbatim): "Reporting audit findings to management. Practice an internal audit with criteria for confirming a problem, a description of the situation, and the root cause of the problem. Make recommendations that resolve the issue."
