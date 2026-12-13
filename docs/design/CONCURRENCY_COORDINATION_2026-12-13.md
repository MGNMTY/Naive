# Concurrency and coordination

Date: Sunday, Dec 13, 2026. Status: agreed by Torian on Dec 12 and 13. D1 is provisional: Torian is still researching coordination. This page records the decisions. The scaffold code is unchanged by this page. The research brief is [../research/COORDINATION_BRIEF_2026-12-12.md](../research/COORDINATION_BRIEF_2026-12-12.md). Where that brief disagrees, this page wins: one model provider, and no cross-family verifier.

The Effect channels this implies are in [EFFECT_TYPES_1_1_1_2026-12-12.md](EFFECT_TYPES_1_1_1_2026-12-12.md). The order of processes stays [PROCESS_DEPENDENCIES_2026-12-12.md](PROCESS_DEPENDENCIES_2026-12-12.md). Diagram: CONCURRENCY_COORDINATION_2026-12-13.png in this folder.

```mermaid
flowchart TD
  L3[L3 workflow] -->|pin hashes| Snap[Pinned snapshot]
  L3 -->|launch ready children| Acts[Pure L4 and L5 activities]
  Acts -->|rows| L3
  Acts -->|query| Search[Shared search service]
  Search -->|raw results| Acts
  L3 -->|seal check| Judge[DecisionModel]
  Judge -->|pass| Commit[Single commit]
  Commit -->|idempotent write| Journal[Journal]
  Exec[Executor Layer] -->|capability, budget, timeout| Acts
```

## C1. Write access is at the process

An L4 or L5 activity is pure. Its success value A is the rows it produced. It holds no writer. Siblings hand each other plain values, not summaries.

The L3 runs the children whose inputs are ready, at the same time, merges the rows, and commits once through its L2 writer. The runtime checkpoints each activity result so a crash does not lose it. Each row keeps the provenance of the activity that produced it.

Reason: one writer inside a process removes the chance that two children commit different versions of the same record. The merge is the one place that sees every row.

## C2. The process is a durable workflow

The L3 is an Effect `Workflow.make`. Each L4 and L5 element is an `Activity`, and the journal keeps its result. The commit is the last activity. Its key is the run id, so a replay of the same run commits once.

Sealing waits on a `DurableDeferred`. A person can answer after the process has stopped, and the workflow resumes on that answer.

The scaffold's activity builder must check for the activity's own saved evidence before it starts an agent. That is the fix for the crash-rerun bug found by the TLA+ model in WORKFLOWS_AS_EFFECT_PROGRAMS_2026-12-07.md: a rerun must not start the agent again when the evidence is already in the journal.

A rerun after an input change is a new run with a new key. It reuses the journaled steps that sit before the changed input.

## C3. Reads are a snapshot

The workflow's first step writes a content hash of every input into the journal. Activities read only those pinned versions. They do not read a record that moved after the pin.

Seal requires every pin to equal that input's sealed version. If one pin differs, the draft is stale. The rerun reuses the steps the changed input does not affect.

Reason: siblings that read different versions of one input make conflicting choices. The pin makes the version explicit.

## C4. Limits

There is one executor pool, shared by every workflow. A semaphore caps each resource: model calls for the one provider, and outside-world searches. A process launches every ready child. The executor queues the work that is over the cap. The caps live in Config.

A per-run spend budget fails with the typed error `BudgetExceeded`. It does not stop the run without a reason. People are not counted in the pool.

## C5. The strategy is a Layer

The coordination strategy is the Layer that provides the executor service in R. Another strategy can replace it without a change to process code. The Layer is a placeholder. Torian is still researching coordination.

## D1. Routing

Provisional: Torian is still researching coordination.

The routing key is the capabilities the element declares. Each element names the executor resources it needs, `model`, `search`, or both. A record read is a snapshot read, so it is not an executor resource. The executor routes on those capabilities through a static capability-to-provider table in Config. There is no LLM router and no bidding. The verb stays a label.

Reason: the table shows a verb does not predict the resources. Ten of the eleven 1.1.1 elements need `model` and `search`. 1.1.1.10 needs `model` only. A key on the verb, or on the element id, adds nothing.

| Element | Verb | Capabilities | Resources it touches |
|---|---|---|---|
| 1.1.1.1 Identify competitors | identify | model, search | outside world, offering, product portfolio, demographic segment |
| 1.1.1.1.N1 Identify competitor key people | identify | model, search | outside world |
| 1.1.1.2 Analyze and evaluate competition | analyze | model, search | outside world, company, signals, product portfolio, ICP, industry |
| 1.1.1.3 Identify potential product or service alternatives | identify | model, search | outside world, company, product portfolio, ICP, problem |
| 1.1.1.4 Identify economic trends | identify | model, search | outside world, product portfolio, trend catalog, ICP, venture profile |
| 1.1.1.5 Identify political and regulatory factors | identify | model, search | outside world, trend catalog, ICP, product portfolio, venture profile, jurisdictions, industry regulation, regulatory compliance |
| 1.1.1.6 Identify environmental factors | identify | model, search | outside world, founder, trend catalog, product portfolio, ICP, signals |
| 1.1.1.7 Identify social and cultural changes | identify | model, search | outside world, trend catalog, customer needs, signals, ICP |
| 1.1.1.8 Assess new technologies | assess | model, search | outside world, founder, product portfolio, trend catalog, industry |
| 1.1.1.9 Analyze demographics | analyze | model, search | outside world, market, demographic segment, ICP |
| 1.1.1.10 Evaluate intellectual property | evaluate | model | venture profile, product portfolio, company, industry, IP portfolio |

## D2. A specialist is a provider

A specialist is a capability provider: a bundle of tools, context and a model, plus one pooled limit. It is not one agent per verb. To add capacity, run more copies of that provider.

## D3. Web search is one service

Web search is one shared service. It owns the cache, the de-duplication, the rate limit, and an evidence record for every result. An activity still writes its own query and reads the raw results, so a summary does not drop the source. A dedicated research worker is optional, and only for a broad open-ended question.

## D4. The board is visible

Every process can read all records and handoffs through its pinned snapshot. There are no private agent channels. Add a filtered relevance feed only if the agent count grows toward 100.

## D5. Parallelism follows the data

A child starts when its inputs are ready. That rule is already the process-dependency graph. Work that must run in order stays with one agent. It is not split across children.

## D6. One provider

Use one model provider. There is no switching between providers, no cross-family verifier, and no cross-provider execution-plan fallback. Torian's reason: the benefit is not worth the tokens and the time.

Checks before seal are Effect `Decision`s from `effect/ai` (a probability, a classify, or a rate). The same `DecisionModel` service in R answers them. That is the judge seam Naive already uses in `packages/naive/src/core/judge-decision.ts` (EE-252).

## D7. Timeouts

Every activity that is not a person's has a time limit in Config. When the limit runs out, `Effect.timeout` turns the silence into the typed error `ActivityTimedOut`. A retry reuses the journal. A person's step waits on a `DurableDeferred` with no timeout, and only a reminder.

Each timeout that is hit is traced to its root cause and fixed. The timeout stays only as a safety net.

## D8. Proof and metrics, planned

Extend the Dec 7 TLA+ model to the executor. The properties to check:

1. A cap is never exceeded.
2. An over-budget run always ends with `BudgetExceeded`.
3. Every activity is routed.
4. The commit is idempotent.

Log four numbers on each run: queue wait, retries, timeouts, and spend.

This is planned work. The four properties are the spec. The model file and the metric log are not in this change.
