# Initiative phases, raw sources and the event log

![Raw sources to gate decision](PHASES_RAW_SOURCES_AND_OWNERSHIP_2026-12-13.png)

Date: Sunday, Dec 13, 2026. Status: proposed, written from Torian's decisions of Dec 13. Scope: Discovery and Validation. This page changes nothing in the repo. Diagram: [PHASES_RAW_SOURCES_AND_OWNERSHIP_2026-12-13.png](PHASES_RAW_SOURCES_AND_OWNERSHIP_2026-12-13.png), source [PHASES_RAW_SOURCES_AND_OWNERSHIP_2026-12-13.mmd](PHASES_RAW_SOURCES_AND_OWNERSHIP_2026-12-13.mmd).

## Summary

- A phase is its goal condition: a set of sealed records plus one gate decision. The processes, the starting inputs and the cycle check are computed backward from that condition, not listed by hand.
- Phases belong to an initiative, not to the company.
- Every record has exactly one owning process. That process builds the record as a projection over events in `effect/eventlog`. Other workflows emit events and never write the record.
- Every event comes from a declared raw source. A source is one Effect service with three Layers (harness connector, sandbox, missing). Every source is read-only.
- Exit readiness is computed, never stored. The only stored gate artifact is the gate decision. The handoff runner, the handoff files and the "evidence" exit records are deleted first.

![Raw sources to gate decision](PHASES_RAW_SOURCES_AND_OWNERSHIP_2026-12-13.png)

```mermaid
flowchart LR
  subgraph KEY["LEGEND"]
    direction TB
    K1["Owned by Naive"]
    K2["Integrated: money stays elsewhere"]
    K3["Shared plumbing"]
  end
  subgraph SRC["1. RAW SOURCES (read-only)"]
    direction TB
    subgraph INT["INTEGRATED: money, liability, identity"]
      direction TB
      I1["Bank: Rho"]
      I2["Payments: Stripe"]
      I3["Email and calendar"]
      I4["Code: GitHub"]
    end
    subgraph OWN["OWNED capture: hosted by Naive, no signup"]
      direction TB
      O1["Usage events and website analytics"]
      O2["Surveys (Ellis question built in)"]
      O3["Contact form and support webhooks"]
      O4["Interview transcripts"]
    end
    subgraph HAR["HARNESS built-ins"]
      direction TB
      H1["Web search and fetch (snapshot saved)"]
      H2["Person input: form, decision"]
    end
  end

  subgraph CON["2. SOURCE CONTRACT: one Effect service per source"]
    direction TB
    C1["Harness connector<br/>read-tool allowlist only"]
    C2["Sandbox<br/>real request, fictional data"]
    C3["Missing<br/>typed SourceUnavailable"]
  end

  LOG[("3. EVENT LOG (effect/eventlog)<br/>every event labeled real or synthetic")]

  subgraph PRO["4. OWNING PROCESSES: exactly one per record (APQC)"]
    direction TB
    P1["2.3.2<br/>Test market"]
    P2["3.2.3<br/>Define pricing strategy"]
    P3["3.3.5<br/>Track customer measures"]
    P4["3.3.1<br/>Set measures"]
    P5["CRM, books, support,<br/>meetings, shipping"]
  end

  subgraph REC["5. RECORDS: projections over events"]
    direction TB
    R1["validation-solution"]
    R2["validation-pricing"]
    R3["validation-product-<br/>market-fit"]
    R4["validation-<br/>tracking-plan (new)"]
    R5["Owned capabilities: CRM customer,<br/>double-entry journal entries,<br/>support, meetings, shipping"]
  end

  READY("6. EXIT READINESS<br/>computed, never stored<br/>goal condition holds:<br/>every required record exists,<br/>has its one owner,<br/>traces to real raw sources")
  GATE["7. GATE DECISION<br/>a person's choice<br/>the only stored<br/>gate artifact"]

  SRC --> CON
  CON -->|"typed facts, or SourceUnavailable"| LOG
  LOG -->|"events"| PRO
  P1 --> R1
  P2 --> R2
  P3 --> R3
  P4 --> R4
  P5 --> R5
  R1 --> READY
  R2 --> READY
  R3 --> READY
  R4 --> READY
  READY -->|"evaluates synthetic events, never passes on them"| GATE
  GATE -.->|"captured as a raw source"| LOG

  classDef integrated fill:#fde8c8,stroke:#b8741a,stroke-width:2px,color:#000;
  classDef owned fill:#d6f0d9,stroke:#2e7d32,stroke-width:2px,color:#000;
  classDef neutral fill:#e3ecf9,stroke:#3b5b9a,stroke-width:2px,color:#000;
  class I1,I2,I3,I4,K2 integrated;
  class K1,O1,O2,O3,O4,R1,R2,R3,R4,R5 owned;
  class K3,H1,H2,C1,C2,C3,P1,P2,P3,P4,P5,LOG,READY,GATE neutral;
```

## 1. Terms

The design reuses words the repo already uses for other things. These are the meanings here.

| Term | Meaning here | Do not confuse with |
|---|---|---|
| Initiative | One offering, one target segment, one business model. Owns a phase. | The existing `strategic-initiative` record (APQC 1.3, a piece of work that serves a goal). See open item 1. |
| Goal condition | The sealed records and the gate decision that define a phase. | The gate questions, which a person answers. |
| Goal regression | Working backward from the goal condition to the processes that must run, as in AI planning. | A precedence list. |
| Raw source | An external system or a person's input that Naive reads facts from. | The `raw-source` record, which stores one captured item (text plus sha256, written by `packages/naive/src/router/raw-source.ts`). That record is how a captured raw item is stored. |
| Harness connector | An MCP server that the agent host (Grok Bot or Claude Code) provides, requested by a prompt. Naive builds no API client. | The store connector (`packages/naive/src/store/connectors/`, EE-037), which reads and writes record files. |
| Event | One fact from a raw source, with an actor, an action, an object, a time, properties, an initiative id and a mode (`live` or `synthetic`). | A telemetry event (`engine/telemetry.ts`, plugin usage). |
| Projection | A record built by folding events in order. | A hand-edited file. |
| Owning process | The one APQC process whose event handler builds a record. | A drafter in `engine/generators/`. |
| Capability | A business function such as CRM, books, surveys. This page says capability where earlier chat said layer. | An Effect Layer, an ontology layer (`records/layers/`), or an architecture layer (`scripts/layers.json`). |
| Evidence | A cited fact inside a validation record (`validation-evidence.schema.json`). | The handoff result record, deleted here. |

## 2. Phases, initiatives and goal conditions

A phase is defined by one goal condition. Discovery's goal condition already exists as the derived exit list in [DISCOVERY_EXIT_DERIVATION_2026-12-12.md](DISCOVERY_EXIT_DERIVATION_2026-12-12.md). This page adds Validation's.

Validation's goal records are `validation-solution`, `validation-pricing` and `validation-product-market-fit`. Torian also made a tracking plan a required Validation record, so the goal condition has a fourth record, `validation-tracking-plan` (new). The product-market-fit record depends on it, because retention is computed against the plan's core value action and usage interval.

Goal regression gives, from that condition:

1. The process set. Each goal record names its one owning process, and each process names its inputs.
2. The starting inputs. A record that no process in the phase produces must come from a raw source, so it is a declared seed.
3. The cycle check. The same graph is checked for loops (section 7).

Today `packages/apqc-scaffold/engine/graph.ts` holds these as hand lists: `DISCOVERY_MAPPED`, `SEEDS`, `START_REASONS`, `PROCESS_PHASE`, `GATE_QUESTIONS` and the `LEGACY` migration table. Section 11 moves them to a goals file and derives the rest.

A phase belongs to an initiative. A company can be past a phase on one initiative while another sits in Discovery. Venture status summarizes its initiatives. Today the phase is one `phase` field in `venture.json` changed by `changePhase` (`packages/naive/src/engine/freshness.ts`), and the Validation records are single files per venture. This design keys every event and every Validation record by initiative id from the start. Moving the `phase` field onto the initiative is deferred until Validation works end to end (section 11, deferred).

## 3. Records come only from events

No record is handwritten. A form answer, a transcript or a gate decision is a raw source captured by a process step. Nobody edits a record file.

`effect/eventlog` gives the path. The module path in the repo's pinned Effect 4.1.5 is `effect/eventlog`, not `effect/unstable/eventlog` (there is no `unstable` folder in `repos/effect/packages/effect/src/`; the modules are tagged `@stability unstable` in their doc comments). Its write path runs the matching handler first and commits the journal entry only if the handler succeeds. That is the owning process:

- Define one `EventGroup` per record, with a `primaryKey` made from the raw source's own id, so reading the same Stripe charge twice writes one event.
- Register one handler with `EventLog.group`. The handler folds the event into the record and writes it through the existing single record writer, with the event ids in provenance.
- Other workflows call `EventLog.makeClient` and emit events. They do not write the record.

This also settles the multi-writer records. `product` has 9 producing workflows and `customer` has 10 (`research/record-producers/inventory.csv`). Each gets one owning process. The other writers become event emitters. Which field changes comes from the event, so there is no per-field writer table.

Event envelope, shared by every source: initiative, actor, action, object, time, properties, mode. This is the Segment spec and Activity Streams shape. `mode` is `synthetic` for sandbox and test data and `live` otherwise. A record is synthetic if any event folded into it is synthetic.

A working sketch ran against the repo's Effect: [sketch/projection.ts](sketch/projection.ts) writes two charges, one synthetic, and the projection ends with `synthetic: true`.

## 4. The Validation goal records

Today `validation-solution` and `validation-pricing` come from one generic step, `write-what-the-run-produced` in `packages/naive/src/functions/strategy/workflows/run-experiment.json` (one prose instruction that writes five record types). `validation-product-market-fit` has no producer. Its retention cohorts and Ellis counts are typed in. The processes below are my proposal, taken from `packages/naive/src/functions/pcf.json`. Torian has not picked them.

| Record | Owning process (proposed) | Declared raw sources |
|---|---|---|
| `validation-tracking-plan` (new) | 3.3.1 Establish goals, objectives, and measures for products/services by channel/segment | interview transcripts, person input (the offer) |
| `validation-solution` | 2.3.2 Test market for new or revised products and services | usage events, interview transcripts, web research |
| `validation-pricing` | 3.2.3 Define pricing strategy | Stripe, Rho, interview transcripts, web research |
| `validation-product-market-fit` | 3.3.5 Track customer management measures | usage events, survey responses, the tracking plan |

The workflow files exist: `functions/marketing-and-sales/workflows/3-3-1-establish-goals-objectives-and-measures-for`, `functions/products/workflows/2-3-2-test-market-for-new-or-revised-products-and`, `functions/marketing-and-sales/workflows/3-2-3-define-pricing-strategy` and `functions/marketing-and-sales/workflows/3-3-5-track-customer-management-measures` (each as `.ts` and generated `.json` under `packages/naive/src/`).

The Validation gate's payment criterion is fed by `validation-pricing`, so willingness to pay is shown by real charges. A usage-event envelope plus the tracking plan gives retention: the share of a cohort that repeats the core value action within one usage interval. The Ellis question ("how would you feel if you could no longer use this?") is built into Naive's survey form and its answers are events.

## 5. The source contract

Each raw source is one file that declares its id, its read-tool allowlist and its three Layers. It is an Effect service:

| Layer | What it does |
|---|---|
| Harness connector | Asks the agent host's MCP server by prompt. Naive writes no client. |
| Sandbox | The same request against fictional data. |
| Missing | Fails with the typed error `SourceUnavailable`. |

Read-only is enforced once, around every Layer. A call to a tool that is not on the source's allowlist fails with `ReadOnlyViolation`. [sketch/source.ts](sketch/source.ts) ran: a sandbox read succeeds, a missing source fails with `SourceUnavailable`, and an ACH write attempt fails with `ReadOnlyViolation`.

One conformance test iterates every source file and checks four things: a workflow step declares it (new `sources` field on the workflow), the sandbox request succeeds, the missing Layer fails with `SourceUnavailable`, and a non-allowlisted call fails with `ReadOnlyViolation`. A new source needs no new test file.

The allowlist names come from each connector's own tool list, read when that source is written. I did not invent them here.

The existing `connection` record stays the per-venture instance (what a venture's connection is authoritative for, and its access). A source file is Naive's catalog entry for the system.

| Source id | Default | Mode | Sandbox | Feeds |
|---|---|---|---|---|
| `bank.rho` | Rho (Mercury, Plaid BYO) | integrated | Rho sandbox: `https://rhoapi-sandbox.rho.co/api/v1/`, MCP `https://rhoapi-sandbox.rho.co/mcp/v1`, any non-empty bearer token, fixed fictional data | pricing, books |
| `payments.stripe` | Stripe (Square, Shopify Payments BYO) | integrated | Stripe test mode, needs a Stripe account | pricing, books |
| `usage.events` | Naive endpoint and SDK; webhooks from Shopify, Stripe, Mindbody; website snippet with no personal identifiers (GA, Plausible BYO) | owned | scripted synthetic events | solution, product-market-fit |
| `survey.responses` | Naive-hosted no-signup forms (Tally, Typeform BYO by webhook) | owned | synthetic responses | product-market-fit |
| `interview.transcripts` | transcripts from Zoom or Meet, Granola, Otter or an upload. Naive never records. | owned | scripted transcripts | tracking plan, solution, pricing |
| `web.research` | the agent host's own web search and fetch. No Exa. | harness | the same search, with each fetched page saved as a raw source with URL, fetch date and snapshot | solution, pricing |
| `person.input` | form, decision, answer, captured by a process step | harness | scripted founder persona | tracking plan, the gate decision |
| `email`, `calendar`, `code.github`, `support.inbound` | Gmail or Outlook, Google or Outlook calendar, GitHub (GitLab BYO), contact form plus Intercom and Zendesk webhooks | integrated, except the owned contact form | no sandbox chosen yet | CRM, meetings, shipping, support |

Stripe's MCP accepts only restricted agent keys from Jan 11, 2027, so each venture gets one read-only restricted key. Torian's rule that Gmail is never read unless he asks means the email sandbox needs a separate test mailbox. Both facts come from [research/raw-sources/RAW_SOURCES.md](../raw-sources/RAW_SOURCES.md).

## 6. What Naive owns and what it integrates

Naive owns a capability when it is a record of venture facts computable from raw sources. Naive integrates when the capability holds money, legal liability or a person's identity. Every owned capability accepts a bring-your-own tool. The preference is no signup and as much out of the box as possible, though some signups are unavoidable.

| Capability | Decision | How |
|---|---|---|
| CRM | Owned | Naive's records, built from the event log, are the system of record. Naive builds its own GUIs. Twenty's UI is inspiration only. `twenty-ui` is MIT. The rest of Twenty is AGPLv3, and files marked `@license Enterprise` are commercial, so no core code is copied (checked against the Twenty LICENSE and `twenty-ui` package.json). |
| Accounting | Owned | Real double-entry from day one, a standard chart of accounts, journal entries derived from bank and payment events, cash basis by default, reconciliation and reports derived. Tax filing and compliance are exported to an accountant or filing service. Money stays at Rho and Stripe. The records exist: `journal-entry.schema.json`, `ledger-account.schema.json` and [CHART_OF_ACCOUNTS_2026-12-03.md](CHART_OF_ACCOUNTS_2026-12-03.md). The owning process is an APQC 9.3 general accounting process, picked in its PR. |
| Product usage and website analytics | Owned | One event endpoint and the shared envelope. |
| Surveys | Owned | Ellis question built in. |
| Support | Owned records | Tickets are records on the CRM customer. Inputs are the email connector (read, never host), the contact form, and Intercom or Zendesk webhooks. |
| Scheduling | Owned | Booking links and meeting records, linked to transcripts and CRM customers. Cal.com is inspiration and BYO. |
| Calendar | Integrated, read-only | Google or Outlook through the harness connector. |
| Payments | Integrated, read-only | Stripe. Naive derives revenue, subscription status and journal entries. |
| Banking | Integrated, read-only | Rho. Bank transactions become journal entries matched against Stripe payouts. Rho's write scopes move money, so none is requested. |
| Interviews | Owned transcripts and extracted records | Quotes, problems and willingness-to-pay signals. The recording stays with the founder's tools because of consent and legal liability. |
| Web research | Owned records | Every claim cites a saved page. |
| Code | Integrated, read-only | GitHub. Shipping records derive from merged pull requests and releases and link to usage events. |
| HR and e-signature | Deferred, then integrated | Gusto and Docusign. Keep only derived records. |

## 7. Exit readiness and the whole-graph cycle check

A subphase is done when its goal condition holds. That means every required record exists, was written by its one owning process, and traces to raw sources whose mode is `live`. This is a query over the process and record graph and the event log. Nothing is stored and nobody writes criteria. The result has three values: ready, not ready, and evaluated on synthetic events. The gate decision refuses a pass in the third case, with a typed error.

The gate decision is a person's choice. It is the only stored gate artifact, and it enters as a raw source like any other input.

The cycle check builds one `Graph.directed` over every process and every record, with an edge from a writer to each reader. It calls `Graph.findCycle` and fails with the named path, for example "A writes X, which B reads to write Y, which A reads". [sketch/cycle.ts](sketch/cycle.ts) ran and printed `A -> B -> C -> A via X, Y, Z`. It becomes a cheap step in the existing `test.ts` suite, which runs the cheap checks first and skips the full suite on docs-only pull requests. It replaces `cyclesOf` in `graph.ts` and the second copy in `packages/naive/src/terms/catalog-test.ts`.

## 8. The test run

One end-to-end test targets the Validation gate decision. It feeds labeled synthetic events through every source's sandbox Layer: Rho's fictional bank data, Stripe test mode, scripted transcripts, fake usage events and survey responses. It builds the four Validation records and has readiness evaluate them. It then asserts three things: readiness reports "evaluated on synthetic events", a pass decision fails with the typed error, and re-running the same events writes no new journal entries.

## 9. Five-step algorithm

| Step | Result |
|---|---|
| 1. Question the requirements | Seven of the eleven sources feed a Validation goal record. Email, calendar, code and support feed CRM, meetings and shipping, which no Validation record needs. Their decisions stay in section 6, and their code waits. Torian asked for a fast required cycle check. A new CI job is not needed, because a cheap step in the existing suite meets it. A per-source test file is not needed, because one conformance test iterates the declarations. The change to `position.ts` is not shown to be needed, because its source says a subphase with no checkpoint is met by its structure alone, so it waits until I have read how `prerequisites.ts` uses `exit.requires`. |
| 2. Delete | Exit `evidence` requirements (d4-test-interest, v2-experiments). The handoff runner, durable runner and review module with their tests. The `evidence` schema and the example handoff and evidence files. Two hand-rolled `cyclesOf` functions. In `graph.ts`: `DISCOVERY_MAPPED`, `SEEDS`, `START_REASONS`, `GATE_QUESTIONS`, `LEGACY`. The `SourceUnavailable` test per source, and the CI workflow and path-filter edits. |
| 3. Simplify | One new folder, not built, `packages/naive/src/source-events/`, so `scripts/layers.json` changes once. One envelope. One conformance test. The owning process is an Effect event handler, not a new projector service. Synthetic status is one field on the event and one taint rule on the record. |
| 4. Accelerate | After Wave 0, Waves 1 and 2 run as parallel pull requests (four, then seven). The longest chain is six pull requests: source-events core, usage source, tracking plan owner, product-market-fit owner, readiness, synthetic run. Deletions land first and run in parallel with each other. |
| 5. Automate | The conformance test, the cycle check and the readiness query read the declarations, so adding a source or a workflow needs no new check. The counts in section 10 regenerate with [hand-authored-counts.py](hand-authored-counts.py). The one-glob test step removes the need to register new tests by hand. |

## 10. Hand-authored checks that duplicate the graph

Counts are at commit 6bcc237 and regenerate with `python3 /workspace/research/design-2026-12-13/hand-authored-counts.py` run from the repo root.

| Where | What is hand-written | Derive from |
|---|---|---|
| `packages/naive/src/phases/*/phase.json` `subphases[].exit.requires` | 17 of 22 subphases list required records | goal condition |
| Same files, `gate.evidence` | 15 statements, each naming a source record | goal condition and the gate questions |
| `packages/naive/src/phases/gate-policies.json` | per gate item, the record that proves it. Its own header says each is "drafted from its phase module's gate asks and exit evidence". | goal condition |
| `packages/naive/src/phases/spec-gates.json` | gate questions, each naming a record type and field | goal condition |
| `packages/naive/src/engine/need-now.json` | 230 record types with hand-set per-phase probabilities, labeled "ours and unevaluated" | goal regression (which phase needs the record) |
| `packages/naive/src/functions/*/workflows/*.json` `done_criteria` | all 400 workflows, 819 criteria, run only by the handoff runner (not traced here) | the workflow's declared writes sealed |
| `packages/apqc-scaffold/engine/graph.ts` | `DISCOVERY_MAPPED`, `SEEDS`, `START_REASONS`, `PROCESS_PHASE`, `GATE_QUESTIONS`, `LEGACY`, and the hand-declared inputs of every process besides 1.1.1 | goal condition and process declarations |
| `packages/naive/src/terms/catalog-test.ts` | a second hand-rolled `cyclesOf` | `Graph.findCycle` |
| `packages/naive/src/checks/check-ready.ts` | a definition of ready for handoffs | goes with the handoff decision (open item 2) |
| `test.ts` at the repo root | 496 hand-listed steps | glob by folder. Done here for the new folder only. |

I looked at `doc-claims.lock.json` and `packages/naive/src/checks/effect-foundation.json`. Both pin code against drift and are confirmed by a person or a counter. They do not duplicate the graph, so they are left alone.

Only the first three rows' Discovery and Validation parts, `graph.ts` and `catalog-test.ts` are in the pull requests below. The rest are listed so each can be handled in its own phase.

## 11. Plan: files to change and landing order

Rules. Each pull request owns its files. No two pull requests in the same wave touch the same file. A file that several pull requests need lands in a chain, and the chain is named. Deletions land first.

New paths are marked (new). Every other path exists at 6bcc237.

### Wave 0: subtract

| PR | Change | Files |
|---|---|---|
| D1 | Drop the `evidence` exit from Discovery d4 and Validation v2. A subphase with no checkpoint is met by its structure alone (`engine/position.ts` header). | change `packages/naive/src/phases/discovery/phase.json`, `packages/naive/src/phases/validation/phase.json` |
| D2 | Delete the handoff runner. | delete `packages/naive/src/engine/run-handoff.ts`, `packages/naive/src/router/orchestration/durable-handoff.ts`, `packages/naive/src/engine/handoff-review.ts`, `packages/naive/src/engine/handoff-review-test.ts`, `packages/naive/src/interfaces/tests/durable-handoff-test.ts`. Change `packages/naive/src/interfaces/cli/naive.ts` (the `handoff run` command), `packages/naive/src/checks/check-records-test.ts`, `packages/naive/src/interfaces/tests/hosted-runtime-test.ts`, `packages/naive/src/engine/features/venture-programs.steps.ts`, `packages/naive/src/engine/venture-program.ts`, `packages/naive/src/records/layers/operations/layer.json`, `packages/naive/src/checks/effect-foundation.json`, `test.ts` (two steps), `AGENTS.md`, `packages/naive/src/engine/README.md`, `packages/naive/src/interfaces/README.md`, `packages/naive/src/interfaces/tests/README.md`, `packages/naive/src/router/orchestration/README.md`, `packages/naive/src/records/README.md` |
| D3 (after D2) | Delete the `evidence` record and the example handoff files. | delete `packages/naive/src/records/evidence.schema.json`, the 6 files in `packages/naive/src/records/examples/software/ventures/relay/operations/handoffs/`, the 4 files in `packages/naive/src/records/examples/coaching/ventures/steadfast/operations/handoffs/`, the 4 results in `packages/naive/src/records/examples/software/ventures/relay/evidence/results/`, and `packages/naive/src/records/examples/coaching/ventures/steadfast/evidence/` (`README.md` and 4 results). Change `packages/naive/src/records/data-model.json`, `packages/naive/src/records/types/records.d.ts` (regenerate), `packages/naive/src/records/handoff.schema.json` (drop the `evidence` field), `packages/naive/src/checks/check-execution.ts` (drop the evidence rules), `packages/naive/src/records/examples/coaching/ventures/steadfast/AGENTS.md`, `packages/naive/src/records/examples/coaching/ventures/steadfast/provenance.jsonl`, `packages/naive/src/records/examples/workspace/ventures/studio/accounts/bakery/account.json`, and the generated Lean and ontology files that `data-model.json` feeds (`packages/naive/lean/Naive/Generated/Ontology.lean`, `GraphTables.lean`, `GraphCases.lean`, `packages/naive/src/terms/ontology.json`, `ontology.md`), by running their generators |
| P1 | Adopt `effect/Graph` in the scaffold. Replace `cyclesOf` and delete it. | change `packages/apqc-scaffold/engine/graph.ts`, `packages/apqc-scaffold/engine/tools/check.ts` (C39, C40), `packages/apqc-scaffold/engine/README.md` |
| P2 | Same in the terms test. | change `packages/naive/src/terms/catalog-test.ts` |

D1, D2, P1 and P2 run in parallel. D3 waits for D2. Check for each: the repo's `node test.ts` stays green. D1 also needs `node packages/naive/src/checks/check-phases.ts`.

### Wave 1: foundation

| PR | Change | Files |
|---|---|---|
| B1 | The source-events core: errors, source contract, envelope, journal, the one conformance test. | add (new) `packages/naive/src/source-events/README.md`, `errors.ts`, `contract.ts`, `envelope.ts`, `journal.ts`, `conformance-test.ts`. Change `scripts/layers.json` (one entry for the folder), `test.ts` (one step: `node --test "packages/naive/src/source-events/**/*-test.ts"`, which I ran against a two-file sample) |
| B2 (after D3) | Workflows declare raw sources. | change `packages/naive/src/records/function-workflow.schema.json` (new `sources` field), `packages/naive/src/engine/workflow-module.ts`, `packages/naive/src/records/types/records.d.ts` (regenerate) |
| B3 (after P1) | Goal conditions, derived starting inputs. | add (new) `packages/apqc-scaffold/engine/goals.ts`. Change `packages/apqc-scaffold/engine/graph.ts` (delete `DISCOVERY_MAPPED`, `SEEDS`, `START_REASONS`, `GATE_QUESTIONS`, `LEGACY`), `packages/apqc-scaffold/engine/tools/check.ts` (C43) |
| B4 (after P1, B1) | Whole-graph cycle check. | add (new) `packages/naive/src/checks/check-graph-cycles.ts`, `check-graph-cycles-test.ts`. Change `test.ts` (two steps) |
| B5 (after B2) | New records. | add (new) `packages/naive/src/records/initiative.schema.json`, `packages/naive/src/records/validation-tracking-plan.schema.json`. Change `packages/naive/src/records/data-model.json`, `packages/naive/src/records/types/records.d.ts` (regenerate) |

B1, B3 and B2 can run together once their dependencies merge. `test.ts`, `records.d.ts` and `data-model.json` are the shared files. Each is chained: `test.ts` goes D2, B1, B4. `records.d.ts` goes D3, B2, B5. `data-model.json` goes D3, B5.

### Wave 2: sources (seven parallel pull requests after B1)

Each adds one new file under `packages/naive/src/source-events/sources/` and touches nothing else: `bank-rho.ts`, `payments-stripe.ts`, `usage-events.ts`, `survey-responses.ts`, `interview-transcripts.ts`, `web-research.ts`, `person-input.ts`. The conformance test picks each up with no registration.

### Wave 3: owning processes

| PR | Change | Files |
|---|---|---|
| O1 (after B5, B2, interview and person sources) | Tracking plan owner. | add (new) `packages/naive/src/source-events/projections/tracking-plan.ts`. Change `packages/naive/src/functions/marketing-and-sales/workflows/3-3-1-establish-goals-objectives-and-measures-for.ts` and its `.json` |
| O2 (after B2, usage, Stripe, Rho, interview, web sources) | Solution and pricing owners, and removal of their writes from the generic step. | add (new) `packages/naive/src/source-events/projections/solution.ts`, `packages/naive/src/source-events/projections/pricing.ts`. Change `packages/naive/src/functions/products/workflows/2-3-2-test-market-for-new-or-revised-products-and.ts` and `.json`, `packages/naive/src/functions/marketing-and-sales/workflows/3-2-3-define-pricing-strategy.ts` and `.json`, `packages/naive/src/functions/strategy/workflows/run-experiment.ts` and `.json` |
| O3 (after O1, usage and survey sources) | Product-market-fit owner. | add (new) `packages/naive/src/source-events/projections/product-market-fit.ts`. Change `packages/naive/src/functions/marketing-and-sales/workflows/3-3-5-track-customer-management-measures.ts` and `.json` |

### Wave 4: readiness and the run

| PR | Change | Files |
|---|---|---|
| E1 (after B3, O1 to O3) | Exit readiness as a graph query. | add (new) `packages/apqc-scaffold/engine/readiness.ts` |
| E2 (after E1) | The synthetic end-to-end run. | add (new) `packages/naive/src/source-events/validation-run-test.ts` |
| E3 (after E2) | `naive position` reads readiness. Starts by reading `packages/naive/src/engine/prerequisites.ts` and `position.ts`. | change `packages/naive/src/engine/position.ts`, `packages/naive/src/records/phase-module.schema.json` if it stops needing `exit.requires` |

Each pull request updates the README of the folder it touches, as the docs conventions require.

### Deferred

- Sources: `email`, `calendar`, `code.github`, `support.inbound`.
- The CRM, books, scheduling and support projections. They follow once the Validation chain works.
- Moving `phase` from `venture.json` to the initiative.
- Beachhead, Scale and Platform goal conditions.
- The other hand-authored lists in section 10.
- Trimming the `handoff` record (open item 2).

## 12. Open items and what I did not verify

1. Name. `strategic-initiative` already exists (APQC 1.3, "one piece of work the business commits to so that a goal is met"). Torian's initiative is a different unit. I recommend keeping `initiative` for the new record and writing both definitions in the glossary. `business-line` is the fallback name.
2. The `handoff` record stays. 177 workflows write it. After D2 its `done_criteria` have no runner. I recommend trimming it to a delegation event (who, what, when) and deriving "done" from the owning process sealing the target record, as its own change after this chain works.
3. Journal location. I recommend SQLite through `packages/naive/src/core/effect/node-sqlite.ts` and `SqlEventJournal`, in an underscore folder the router does not route (`store/connectors/catalog.ts` says it never routes those). Projections stay committed as record files. This is a guess to confirm in B1.
4. The four owning processes in section 4 are my picks. Torian has not chosen them.
5. Every event carries an initiative id before the `initiative` record exists (B5). B1 types it as a string id.
6. The existing [CONCURRENCY_COORDINATION_2026-12-13.md](CONCURRENCY_COORDINATION_2026-12-13.md) has the L3 workflow commit once through its L2 writer. Here the event handler is that writer. The two pages should be reconciled when O1 lands.
7. This page replaces three rows of [BUILD_OR_INTEGRATE_2026-11-30.md](BUILD_OR_INTEGRATE_2026-11-30.md): the ledger (was "integrate now, build later"), booking (was integrate), and bank feeds (was Plaid or the bank's feed, now Rho first). That doc needs a pointer.
8. Not verified: how `prerequisites.ts` consumes `exit.requires` (E3 reads it first), which tests `D2` must delete beyond those I found by grep, whether `D3`'s example edits keep `check-ventures` green, and the contents of the `site/lib/templates/catalog.mjs` mentions of `run-handoff` (a separate template, left alone).
9. The Rho sandbox facts and the Stripe key change come from [RAW_SOURCES.md](../raw-sources/RAW_SOURCES.md) and its linked docs, not re-fetched today.
