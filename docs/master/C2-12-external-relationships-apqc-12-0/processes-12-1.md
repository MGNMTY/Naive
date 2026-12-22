# External relationships: the processes of 12.1 Build investor relationships

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 12.1.1 Plan, build, and manage lender relations (APQC 11035)

Definition: Finds, builds and keeps the business's relationships with banks and other lenders, so credit is there on fair terms when it is needed. It writes the lender relationships, their meetings and the reporting the lenders are owed, and compiles the lender packet from Finance's records. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a goal or budget shows a funding need that debt could meet, a lender's reporting occurrence falls due, or a lender's message is routed here |
| End state | each lender relationship in its next state with evidence; every reporting occurrence due in the period held or sent |
| Primary output | relationship |
| Outputs | relationship (Stored); meeting (Stored); meeting-obligation (Stored); engagement-program (Stored); disclosure (Stored); lender-packet (Compiled); request: record the debt raise and facility (Request) |
| Inputs | stakeholder-profile (boundary); goal (boundary); budget (boundary); money-summary (computed); financial-statement (boundary); raise (boundary); stakeholder-agreement (function) |
| Controls | publication-policy; decision-rights (borrowing is a person's decision); the approved lender profile |
| Mechanisms | external relationships agent (draft, judge); code (store, compute, compile, route, deliver); founder (decide, approve, send, commit) |
| Measures | lender relationships per state; reporting occurrences held on time; days from funding need to signed facility |
| Done conditions | each relationship change that only a person may make is a signed act [code: router authority check]; every figure and claim cites a record of its owner [code: citation check (built)]; the sent bytes are the approved bytes, delivered once [code: disclosure sha256 and intent-log check (C4 send program)]; each covenant in a loan contract has a meeting-obligation [code: reference check] |

APQC note (verbatim): "Building and managing relations with bankers or lenders through strong products/services strategies that bankers would want to invest in. Foster a receptive environment for low rates of interest, easy access to loans, etc."

### 12.1.2 Plan, build, and manage analyst relations (APQC 11036)

Definition: Builds long-term relationships with the analysts who cover the business's market, briefs them from the business's own public records, and brings what they say back to Strategy as market intelligence. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | an analyst covering the market is found or asks for a briefing, or a product or strategy change is due to be told |
| End state | each briefing held, its sent copy logged, and every accepted takeaway routed to its owner |
| Primary output | relationship |
| Outputs | relationship (Stored); meeting (Stored); disclosure (Stored); analyst-briefing (Compiled); request: market intelligence (Request) |
| Inputs | stakeholder-profile (boundary); product (boundary); competitor (boundary); industry-anatomy (boundary); market-analysis (boundary); value-proposition (boundary); strategy brief (computed) |
| Controls | publication-policy (only public records reach an analyst) |
| Mechanisms | external relationships agent (draft, judge); code (store, compute, compile, route, deliver); founder (decide, approve, send, commit) |
| Measures | analysts covering the business; takeaways routed within a week |
| Done conditions | the briefing cites only records the publication policy marks public [code: publication gate]; every accepted takeaway has a request to its owner [code: request node exists]; the sent bytes are the approved bytes, delivered once [code: disclosure sha256 and intent-log check (C4 send program)] |

APQC note (verbatim): "Creating and maintaining long-term relations with analysts. Involve analysts in strategy and product decisions in order to elicit valuable information."

### 12.1.3 Communicate with shareholders (APQC 11037)

Definition: Keeps those who hold a stake in the business informed, regularly and plainly. It keeps the shareholder relationships and the obligations owed to them (information rights, update cadence, meetings), and compiles and sends each update from other functions' records. Widened to equity investors, current and prospective: it also finds potential investors and keeps their relationships from the proposed state (the contract page, [section 4a](contract.md#4a-widenings-in-place-of-added-elements)). (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a meeting-obligation occurrence falls due (the monthly or quarterly update, the annual meeting), a shareholder's question is routed here, or the ownership record gains a holder |
| End state | every occurrence due in the period held or sent and counted once; every open ask answered by its owner; each sent issue logged |
| Primary output | board-update |
| Outputs | board-update (Compiled); relationship (Stored); meeting-obligation (Stored); meeting (Stored); engagement-program (Stored); disclosure (Stored); request: answer the asks (Request) |
| Inputs | shareholder-list (computed); ownership (boundary); money-summary (computed); financial-statement (boundary); goal (boundary); vision (boundary); strategy brief (computed); raise (boundary); stakeholder-agreement (function); stakeholder-profile (boundary) |
| Controls | publication-policy; the information rights in each agreement; decision-rights |
| Mechanisms | external relationships agent (draft, judge); code (store, compute, compile, route, deliver); founder (decide, approve, send, commit) |
| Measures | updates sent on time; asks answered before their due time; shareholders with an overdue cause |
| Done conditions | each occurrence counts once toward its obligation [code: occurrence key (C4 CountsOnce)]; every figure and claim cites a record of its owner [code: citation check (built)]; the sent bytes are the approved bytes, delivered once [code: disclosure sha256 and intent-log check (C4 send program)]; a person approved the exact text, recipients and channel [person: signed act] |

APQC note (verbatim): "Practicing regular, transparent communication with shareholders through annual shareholders' meetings, quarterly earnings calls, shareholders letters, one-on-one emails or calls, etc."
