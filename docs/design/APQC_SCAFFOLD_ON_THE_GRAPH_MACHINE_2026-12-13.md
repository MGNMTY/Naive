# The APQC scaffold on the graph machine

Date: Sunday, Dec 13, 2026. Status: proposed, for Torian's look. Decision behind it: Torian chose "fold into the graph machine" on the review of PRs #553, #554, #555 and #557. This page changes no code. It amends [PHASES_RAW_SOURCES_AND_OWNERSHIP_2026-12-13.md](PHASES_RAW_SOURCES_AND_OWNERSHIP_2026-12-13.md) (#555) and [DECISION_QUEUE_INTERFACE_2026-12-13.md](DECISION_QUEUE_INTERFACE_2026-12-13.md) (#557), and it must land before #555's Wave 0 deletes anything. Models: `docs/design/models/apqc-fold/`.

## Summary

- `packages/apqc-scaffold` holds a second state machine (cells, review, seal, proxy gates, its own phases) and a second log. Both go. Each idea moves onto `packages/naive/src/platform/graph/machine.ts`, and every event goes on the one timeline (`platform/graph/timeline.ts`).
- Five things become node kinds or parts of kinds that exist: the cell (new kind), the baseline (new kind), the initiative (new kind, owns a phase node), the batch (new derived kind, like `route`) and the notification (new kind). A raw source and a delivery channel are not new kinds: both are the `connection` kind that exists.
- `effect/eventlog` stays as the API (EventGroup, handlers, clients), but its journal is a new Layer, `TimelineEventJournal`, that appends to a new `sources` journal on the one counter. The event is logged first and the record is folded after it. TLC found that the library's own order (handler first) leaves a record holding a fact with no event after a crash.
- Readiness is not a second engine in the scaffold. It is the EE-217 judge in `engine/prerequisites.ts` with two more facts (one owner, no synthetic cause), read by the phase kind's advance row at the write. TLC found that a pass trusting what the queue showed lands on a record a synthetic event tainted in between.
- The 819 `done_criteria` get homes before the handoff runner is deleted: 399 are already true of every router write and go, 20 become `code` steps, 400 become the last `judge` step of their workflow. One generated PR, before D2.
- The scaffold package comes under the layer, boundary, effect-foundation and graph-coverage checks, then dissolves into `packages/naive/src`. Its 45 checker rules each land in a kind's table, the router door or an existing checker. The 18 Python scripts are deleted.

## 1. Two shapes, and the pick (pstack architect)

| | Shape A: bridge | Shape B: fold |
|---|---|---|
| What | Keep `@naive/engine` and its proxy, cells and phases. Mirror its state onto node kinds and copy its log into the timeline. | Each scaffold idea becomes a kind table, a door rule or a checker in `packages/naive`. One journal Layer over the timeline. |
| Who owns a cell's state | Two owners: the scaffold's JSON and the mirror. | One: the cell node, replayed from the timeline. |
| Ways to write a record | Two: the proxy and the router. | One: the router and `admit`. |
| Proofs | The scaffold's 45 rules sit outside Lean and the generated cases. | Every kind gets `Graph/Machine.lean` and `GraphCases.lean` by being registered. |
| Cost | Small now, a second store forever. | Larger now, and the scaffold package is deleted at the end. |

Pick: B. It is what Torian chose, and it is the only shape where each piece of state has one owner and each write has one way in.

## 2. The kinds

Every kind below is a table on the one machine, registered in `packages/naive/src/engine/kinds/index.ts`, generated into `GraphTables.lean` and `GraphCases.lean` by `node scripts/graph-lean.ts`, and covered in `graph-coverage.json`.

### 2.1 Cell (new, `cell/<record>#<property>`)

The scaffold's `Cell` (unwritten or written) and its `Review` (draft or approved, per writer) are one statechart, not two axes.

| State | Stage | Meaning |
|---|---|---|
| unwritten | absent | No value yet. |
| drafted | proposed | The one writer wrote a value or "none". |
| approved | done | A person approved the value. |

| Event | Class | Who | Move |
|---|---|---|---|
| write | act | party: the cell's `writer` (the owning process) | unwritten or drafted or approved to drafted. A write after approval sends it back to drafted, as the scaffold's proxy resets review today. |
| approve | act | person; an agent is held | drafted to approved |
| baseline | observation | evidence | a cell written before its events were logged |

The `UNDEFINED` gap marker is not a state: a property whose writer is undefined has no cell node, and `check-graph-coverage` lists it as `not-built` with its gap id. One writer per property (C1) is the `party` authority: any other writer is refused with `wrong-party`.

### 2.2 Baseline (new, `baseline/<element>@v<N>`)

| State | Stage | Absorbing |
|---|---|---|
| draft | open | |
| sealed | done | yes |
| superseded | gone | yes |

`seal` is a person's act, refused for an agent (`person-originates`), with two guards: `cells-approved` (every pinned cell, read over `contains` edges, is approved; C21) and `inputs-sealed` (every seal input's baseline is sealed, read over `requires` edges; C37). A new version is a new node, and `supersede` moves the old one. Sealed bytes never change, which is the machine's "nothing leaves an absorbing state" (C18), proved once in Lean.

### 2.3 Initiative (new, `initiative/<id>`), and the phase it owns

| State | Stage | Absorbing |
|---|---|---|
| proposed | proposed | |
| active | open | |
| suspended | open | |
| closed | gone | yes |

| Event | Class | Who | Move |
|---|---|---|---|
| propose | act | anyone | to proposed |
| start | act | person | proposed to active |
| activity | reaction | projector | same; sets `last_activity` from any source event or person input that names the initiative |
| notice | timer | clock | same; at `last_activity` + 23 days when no notice is logged after it; raises the notification |
| suspend | timer | clock | active to suspended, at `last_activity` + 30 days, guard `noticed`: a notice is on the timeline after `last_activity` |
| resume | act | person; an agent is refused | suspended to active |
| close | act | person | to closed |

The phase stays the `phase` kind in `engine/kinds/phase.ts`, unchanged as a table (five states, `advance` and `recycle`, the `fresh` guard). What changes is the key: `phase/<initiative>` instead of one phase per business. The initiative `contains` its phase node. `venture.json`'s `phase` becomes a projection of the primary initiative's phase node until #555's deferred move lands, so `changePhase` in `engine/freshness.ts` keeps working. The name `initiative` follows #555 open item 1 and stays distinct from `strategic-initiative`.

The advance row gains one guard, `goal-ready`, which reads the goal condition (section 4) through `depends("requires")`. The gate verdict stops being a payload lifecycle.ts computes and hands in.

### 2.4 Batch (new derived kind, `batch/<initiative>/<n>`)

Like `route`, a batch has no acts. Its state is derived from edges: `contains` to the decision nodes in it, `requires` to the batches before it.

| State | Rule |
|---|---|
| locked | an upstream batch is not done |
| ready | every upstream batch is done and a decision in it is open |
| done | every decision in it is decided, withdrawn or deferred at a session's end |

A decision is the `decision` kind that exists (`engine/kinds/decision.ts`), filed by `engine/workflow-wait.ts` for a person's step. The regroup after a session may move only decisions in locked or ready batches, and may never put an unanswered decision into a done batch. TLC found the second half of that rule (section 6.3).

Two decision events are added, both observations by the new system `notifier`: `shown` (the queue showed it) and nothing else. Effort is the time from `shown` to `decide`, read from the timeline, so nothing stores it.

### 2.5 Notification (new, `notification/<initiative>/<event>/<subject>`)

| State | Stage | Absorbing |
|---|---|---|
| owed | open | |
| sending | open | |
| sent | done | yes |
| failed | gone | yes |
| unknown | gone | yes |

`owe` is a reaction raised by four things only: the batch deadline at risk, the goal condition turning ready, a connection going `failing`, and the initiative's `notice` timer. `begin`, `sent`, `failed` and `unknown` are observations by `notifier`. The key carries the event and its subject, so the same prompt is one node. A notification never moves a decision: it links to the queue.

### 2.6 Raw source and delivery channel: the connection kind

No new kind. A source catalog entry (#555 section 5: id, read-tool allowlist, three Layers) is a reference file. Its per-business state is a `connection` node (`engine/kinds/connection.ts`): declared, connected, failing, revoked.

- The Layer in force is a function of the connection: connected gives the harness connector, declared gives Missing (`SourceUnavailable`), and a connection declared with `mode: sandbox` (a frozen field, new) gives the Sandbox Layer. Synthetic taint comes from that field, not from a flag a caller passes.
- A read that fails with `SourceUnavailable` is the connection's `fail` observation, so "source broken" is one state, not a second report.
- Owned and harness sources (usage endpoint, survey forms, transcripts, web research, person input) have no outside system, so they have no connection node. Their events still go on the `sources` journal.
- A delivery channel is a connection too, in the comms capability cluster, with one person preference naming it (or the app, which needs no connection). A failed send is the connection's `fail`, which is exactly #557's rule that a broken channel shows like a broken source.

### 2.7 What is not a node, and why

| Thing | Class in `graph-coverage.json` | Why |
|---|---|---|
| Catalog version (`v<N>.json` hash chain) | reference | Content-addressed and append-only; its state is its hash. |
| Source event | event | A line on the `sources` journal. |
| Session | event | The span between `shown` and the batch's last `decide`. |
| Goal condition | derived kind `goal-condition/<initiative>/<phase>` | Section 4. Listed so it is covered, not excepted. |

## 3. One timeline for the event log

```mermaid
flowchart LR
  SRC[Source Layer<br/>harness, sandbox or missing] -->|typed fact or SourceUnavailable| TEJ[TimelineEventJournal<br/>effect/eventlog EventJournal Layer]
  TEJ -->|appendLine sources, primaryKey dedupe| TL[(one timeline<br/>.naive/timeline.json counter)]
  TL -->|reaction during replay| PROJ[projector system<br/>owning process handler]
  PROJ -->|writeRecordEffect, provenance cites seq| REC[record file]
  REC -->|baseline or record events| NODES[cell, baseline, initiative nodes]
  SRC -.->|fail observation| CONN[connection node]
```

- Add `sources` to `JOURNALS` in `core/timeline-port.ts`. One file, `.naive/sources.jsonl`, chained like the run log.
- `TimelineEventJournal` implements `EventJournal` from `effect/eventlog/EventJournal.ts` (pinned 4.2.1). `write` appends the event through `appendLine` first, keyed by `(event, primaryKey)`, then runs the handler. A key already on the journal returns the logged entry and runs nothing.
- The handler is the owning process. It folds every logged event for its record, in sequence order, and writes the record through `writeRecordEffect` as the `projector` system, with the event sequence numbers in provenance. A handler that fails leaves the event logged and raises an `anomaly` cause on the record, so the projector folds it again on the next read. Folding is idempotent because the record is a fold of the whole journal, not an increment.
- No SQLite. #555 open item 3 (SQLite through `SqlEventJournal`) is answered no: a second store is a second event stream.

## 4. Readiness is the EE-217 judge, not a new engine

#555's E1 put readiness in a new readiness.ts in the scaffold engine. Instead:

- `phases/goals.ts` (moved from the scaffold's B3) declares each phase's goal records. A generator writes each subphase's `exit.requires` in `phase.json` from it, with `--check`, so the hand lists in section 10 of #555 go and the one judge stays.
- `prerequisites.ts` `gatherFacts` gains two facts per record: its one owner (from the workflow `sources` and owning process declarations) and whether any event folded into it is synthetic (the record's `synthetic` cause).
- The derived kind `goal-condition` reads `requires` edges to the goal records and gives `not-ready`, `synthetic` or `ready`. Add `synthetic` to `CauseKind` in `machine.ts`, weight `impaired`, and one rule to `EDGE_RULES` in `propagate.ts` so taint flows along `derives` edges.
- `position.ts` keeps its walk. A subphase's exit is met when its goal-condition node is ready, which is the same judge.

## 5. The 819 done criteria: the plan

Counted at `24c0caa` over `packages/naive/src/functions/*/workflows/*.json`: 819 criteria in 400 workflows.

| Criteria | Count | Home |
|---|---|---|
| `records-valid` (`check-records.ts "$NAIVE_VENTURE"`) | 399 | Deleted. Every write through the router is checked against its schema before it lands, and a hand edit is caught by `naive watch`. |
| `check-connections.ts` | 15 | A final `code` step in the workflow module, running the checker's pure rules as an Effect (`ruledStep` already runs code bodies). |
| `copy.ts check`, `check-documents.ts`, `check-bets.ts`, `check-target.ts`, `check-pre-registration.ts` | 5 | The same, one `code` step each. |
| `review` (one per workflow, a question and a reviewer role) | 400 | The last step becomes `judge`, site `step-criteria` (built), question taken from the criterion. A criterion `codeCheckIn` flags as arithmetic, a date or exact equality becomes a `code` step. Anything but a yes files an open decision for the founder, with the reviewer lead's recommendation. |

One generator, `scripts/done-criteria-to-steps.ts`, writes the module changes, then `scripts/workflow-json.ts` regenerates the JSON, then `function-workflow.schema.json` drops `done_criteria` and `check-functions.ts` refuses it. This is one PR and it lands before D2.

## 6. Statecharts checked with TLC

Each model has a fixed config that holds and a bug config that breaks, kept as a regression. Run with pstack's statechart script, `TLA2TOOLS` set to tla2tools 1.7.4.

| Model | Holds | Bug config | Rule it breaks |
|---|---|---|---|
| `SourceProjection.tla` | event logged first | `SourceProjectionHandlerFirst.cfg` | TracesToEvent, FoldedOnce |
| `GateRun.tla` | readiness asked again at the write | `GateRunShown.cfg` | NoPassOnSynthetic |
| `BatchSession.tla` | regroup leaves done batches alone | `BatchSessionRegroupAll.cfg` | DoneNeverChanges |
| `Suspension.tla` | notice read from the timeline | `SuspensionFlag.cfg` | NoticeBeforeSuspend |
| `Notify.tla` | `sending` logged before the send | `NotifySendFirst.cfg` | AtMostOnce |

### 6.1 Source projection

```mermaid
stateDiagram-v2
  s0: Nothing read
  s1: Event logged, record behind
  s2: Record matches the timeline
  [*] --> s0
  s0 --> s1: a fact is read from the source
  s1 --> s2: the projector folds the event
  s2 --> s1: a fact is read from the source
```

Bug path, handler first: (1) a fact is read and the record is written before the event is logged; (2) the process dies. The record now holds a fact with no event. (3) The same fact is read again: the primary key is not on the journal, so it is folded a second time.

### 6.2 Gate run

```mermaid
stateDiagram-v2
  s0: Not ready, not shown ready
  s1: Tainted, not shown ready
  s2: Ready, not shown ready
  s3: Ready, shown ready
  s4: Passed on live records
  s5: Tainted, shown ready
  [*] --> s0
  s0 --> s1: a synthetic event is folded in
  s0 --> s2: a live event is folded in
  s2 --> s1: a synthetic event is folded in
  s2 --> s3: the queue shows the gate
  s3 --> s4: the person passes
  s3 --> s5: a synthetic event is folded in
  s5 --> s1: the recheck refuses the pass or the queue shows the gate
```

Bug path, pass on what was shown: both records are folded live, the queue shows the gate ready, a synthetic event is folded into one record, and the person passes on a tainted record.

### 6.3 Batch session

Bug path, regroup everything: the person answers d1, so batch 1 is done; the regroup moves d2 into batch 1, so a done batch changed. The first fix (freeze only answered decisions) also failed under TLC, because the regroup could still put an unanswered decision into the done batch. The rule that holds freezes both.

### 6.4 Suspension

```mermaid
stateDiagram-v2
  s0: Active
  s1: Quiet, notice due
  s2: Quiet, notice sent
  s3: Suspended after a notice
  [*] --> s0
  s0 --> s1: a day passes
  s1 --> s0: the person or a source acts
  s1 --> s2: the notice is sent
  s2 --> s0: the person or a source acts
  s2 --> s3: the initiative is suspended
  s0 --> s2: a day passes
  s3 --> s0: the person resumes it
```

Bug path, a `warned` flag: quiet for 23 days, notice sent, a payment arrives on day 25, quiet again, and on the next day 30 the initiative is suspended with no notice for that stretch, because the flag from the first stretch was never cleared.

### 6.5 Notification

```mermaid
stateDiagram-v2
  s0: Owed
  s1: Sending logged
  s2: Failed, channel shown broken
  s3: Sending logged, delivered
  s4: Sent
  s5: Unknown, not resent
  [*] --> s0
  s0 --> s1: the notifier starts a send
  s1 --> s2: the channel refuses
  s1 --> s3: delivered, then the process dies
  s1 --> s4: the channel delivers
  s3 --> s5: the restart finds the send unfinished
```

Bug path, send then log: the channel delivers, the process dies before `sent` is logged, the notification is still owed, and the restart sends it again. Exactly once is not possible across a crash with a channel that takes no idempotency key, so the design picks at most once. An `unknown` notification still shows in the app, and the queue is the answer surface, so nothing is lost to the person.

What the models leave out: real time and real effort minutes, more than one initiative, the Lean side (the new tables get it by generation), and a crash before delivery in Notify (it ends in `unknown` with nothing delivered, which the app still shows).

## 7. Runtime view

### 7.1 A founder passes the Validation gate on one initiative

Trigger: the goal condition turns ready, which owes a "gate ready" notification. Actors: the founder, the projector, the notifier, the clock, Stripe through the harness connector. Runs: hosted Naive (`NAIVE_RUNTIME=hosted`), Stripe outside.

```mermaid
sequenceDiagram
  box Outside
    participant Stripe
  end
  box Hosted Naive
    participant Src as payments.stripe Layer
    participant TL as timeline (sources journal)
    participant Proj as projector
    participant Q as queue and notifier
    participant Door as router and admit
  end
  participant F as Founder
  Src->>Stripe: read charges (restricted read key, the founder's Stripe account)
  Stripe-->>Src: charge ch_1 (live)
  Src->>TL: append sources event, primaryKey ch_1
  Note over TL: connection/stripe: connected to connected
  TL->>Proj: reaction during replay
  Proj->>Door: write validation-pricing (projector)
  Note over Door: route validation/pricing: open. record node: baseline to live, no synthetic cause
  Note over Q: goal-condition/i1/validation: not-ready to ready (derived)
  Q->>TL: notification i1/gate-ready owed, sending, sent
  Q-->>F: one push through the chosen channel, a link to the queue
  F->>Q: opens the gate decision
  Q->>TL: decision gate-i1: shown (notifier)
  F->>Door: pass
  Door->>Door: phase kind advance row: fresh, goal-ready asked again under .naive/phase.lock
  alt a synthetic event was folded in since it was shown
    Note over Door: refused, guard goal-ready. phase/i1 stays validation. The queue shows readiness again
  else still ready
    Note over Door: decision gate-i1: open to decided. phase/i1: validation to beachhead
    Door->>TL: phase event appended, venture.json projected
  end
```

Authority: only the founder passes; an agent's pass is refused (`person-originates`). Credentials: the founder's restricted Stripe key, held by the harness connector, never in a record. End state: `phase/i1` is beachhead and the decision is decided, or the founder sees why it was refused. Built: the phase kind, `fresh`, the decision kind, `writeRecordEffect`, `workflow-wait.ts`. Not built: the sources journal, `TimelineEventJournal`, the Stripe source, the goal-condition kind, the `goal-ready` guard, the notifier.

### 7.2 A founder answers one batch

Trigger: the founder opens the queue. Loop: one session answers one batch, then the background runs the workflows between batches and regroups. Ends when no batch is ready or the founder stops.

```mermaid
sequenceDiagram
  participant F as Founder
  box Hosted Naive
    participant Q as queue (derived views)
    participant Door as router and admit
    participant Run as workflow runner
    participant TL as timeline
  end
  F->>Q: open the queue
  Q-->>F: ready batches in rank order (deadline, critical path, unblocks)
  Note over Q: batch/i1/2: ready (derived). batch/i1/3: locked
  loop each decision in the batch, in dependency order
    Q->>TL: decision shown (notifier)
    F->>Door: answer (approve, choose, write or upload)
    Note over Door: decision kind: open to decided. A notification is never an answer surface
    Door->>Run: completes the DurableDeferred person/<step>
  end
  Note over Q: batch/i1/2: ready to done (derived)
  Run->>Run: runs the workflows between batches
  Run->>Q: regroup locked and ready batches only
  Note over Q: done batches keep their decisions. A new decision goes to a later batch
```

Failure: an agent tries to answer a decision and is held for a person (the decision kind's rule today). A decision a later answer contradicts becomes a new decision in a later batch. Built: the decision kind, `workflow-wait.ts`, `DurableDeferred`. Not built: the `shown` event, the batch kind, ranking, the queue views (`interface-views/`).

### 7.3 An initiative goes quiet, is suspended and resumed

Trigger: the clock. Actors: the clock, the notifier, the founder.

```mermaid
sequenceDiagram
  participant Clock
  box Hosted Naive
    participant Init as initiative/i1
    participant TL as timeline
    participant N as notifier
    participant Sched as scheduler
  end
  participant F as Founder
  Note over Init: active, last_activity day 0
  Clock->>Init: notice timer, day 23 (no notice after last_activity)
  Init->>N: owe notification i1/suspension-coming
  N-->>F: one notice
  alt a payment arrives on day 25
    TL->>Init: activity reaction, last_activity day 25
    Note over Init: active. The next notice is owed at day 48, read from the timeline
  else nothing by day 30
    Clock->>Init: suspend timer, guard noticed holds
    Note over Init: active to suspended. Scheduler skips i1. Records and journal stay
  end
  F->>Init: resume (person act)
  Note over Init: suspended to active. Opening the app or a webhook does not resume
```

Built: the machine's timers. Not built: the initiative kind, the scheduler, the notifier.

### 7.4 A notification is sent, and the channel fails

```mermaid
sequenceDiagram
  box Hosted Naive
    participant N as notifier
    participant TL as timeline
  end
  box Outside
    participant Ch as chosen channel (Slack)
  end
  participant App as Naive app
  N->>TL: notification owed to sending (key: initiative, event, subject)
  N->>Ch: send (the founder's Slack token, held by the connection)
  alt delivered
    N->>TL: sending to sent
  else refused
    N->>TL: sending to failed, connection/slack: connected to failing
    App-->>App: shows the channel as a broken source
  else process dies after delivery
    N->>TL: on restart, sending to unknown, never resent
    App-->>App: the queue still holds the item
  end
```

Built: the connection kind and its `fail` observation. Not built: the notification kind, the notifier, the channel adapters.

## 8. The scaffold under the checks, then dissolved

First PR (no behaviour change): remove the exclusions so the checks see it.

| Exclusion | File |
|---|---|
| `excluded["packages/apqc-scaffold"]` | `scripts/layers.json` (give it layer lines instead) |
| `apqc-scaffold` in `SKIP` | `packages/naive/src/checks/check-boundary.ts` |
| not in `SCOPE` | `check-effect-foundation.ts`: add the folder, record today's counts in `effect-foundation.json`, which then only shrink |
| `packages/apqc-scaffold` excluded | `tsconfig.json`, `tsconfig.strict.json`, `check-types.ts` |
| `no-explicit-any` off | `eslint.config.mjs` |
| its `inputs.ts` and cell states unseen | `check-graph-coverage.ts`: read the scaffold's schemas, so each status lands as uncovered until its kind exists |

Then the fold, where each of the 45 checker rules goes:

| Rules | New home |
|---|---|
| C1, C2, C12, C13 (one writer per property, element writes, role writers, catalog writer) | cell kind, `party` authority |
| C3, C4, C5, C6, C7, C31 (reads, schema, scope, pointers, sensitive fields) | record schemas, `check-ventures.ts`, `check-private.ts` |
| C14, C15, C17, C18, C19, C21, C22 (catalog chain, pins, sealing) | baseline kind and `check-timeline.ts` style chain check |
| C16, C20, C23 (derived landscape, scales, ids) | record schemas and generators |
| C8 to C11, C24 to C30, C32 to C36 (tree, owners, conventions, secrets, exports, public snapshots) | `check-ventures.ts`, `check-boundary.ts`, `check-private.ts`, `check-publication.ts`, the hidden layout rules |
| C37, C39, C40, C41, C42, C43, C45 (process graph) | `phases/goals.ts` with `effect/Graph` and `check-graph-cycles.ts` (#555 B4) |
| C38 (no gate fails silently) | the machine: every refusal carries a rule and a reason. Fixes today's `Effect.ignore` on the failure write in `run.ts` |
| C44 (the banned term) | the term engine (EE-095) |

The proxy's seven refusals map to the door: `not-owner` and `not-part-writer` to `wrong-party`, `invalid-value` to the schema, `unknown-kind` to no route, `ignored-folder` to `syncable`, `raw-sensitive` to `check-private`, `not-built` to the route kind's `locked`. The 18 Python scripts are deleted: the `patch_*` and `make_*` ones were one-off migrations already applied, `generate.py` reads a file this repo does not hold, `prove_checker.py` is replaced by the `checks/test.ts` broken-copy pattern, and the drawings are mermaid in the docs. `@ventures/acme` becomes an example venture under `packages/naive/src/records/examples/`.

## 9. Amendments to the build plan

To #555 (PHASES_RAW_SOURCES_AND_OWNERSHIP):

1. Section 3 and open item 3: the journal is `TimelineEventJournal` on the one timeline, event first. No SQLite.
2. Wave 0: D2 (delete the handoff runner) waits for the done-criteria PR (section 5). D1 and D3 are unchanged. P1 moves the cycle check into `phases/goals.ts`, not the scaffold.
3. Wave 1: B1 adds the `sources` journal and `TimelineEventJournal`. B3 writes `packages/naive/src/phases/goals.ts`. B5 adds the initiative as a kind, not only a schema.
4. Wave 4: E1 is the EE-217 judge with two facts and the goal-condition kind, not `apqc-scaffold/engine/readiness.ts`. E3 is no longer a separate step.
5. Section 5: a source's per-business state is the connection node; sandbox is a frozen `mode` on it.

To #557 (DECISION_QUEUE_INTERFACE):

1. Section 4: batch is a derived kind; the regroup rule is the one TLC holds (section 6.3).
2. Section 3: add the `shown` observation to the decision kind, fired by the new system `notifier`.
3. Section 9: notification is a kind, at most once, `sending` logged first. A delivery channel is a connection.
4. Section 10: suspension is two clock timers on the initiative kind; the guard reads the timeline, not a flag.
5. Section 12: the scheduler ticks per active initiative node, and skips suspended ones by reading their state.

## 10. Order of PRs

| PR | Change | After |
|---|---|---|
| F0 | This design and the five models | none |
| F1 | Scaffold under the checks (section 8, first table) | F0 |
| F2 | Done criteria to steps (section 5) | F0 |
| F3 | `sources` journal and `TimelineEventJournal`, with the SourceProjection bug path as a test | F0 |
| F4 | Cell and baseline kinds | F1 |
| F5 | Initiative kind, phase keyed per initiative | F0 |
| F6 | Goal-condition kind, `synthetic` cause, `goal-ready` guard, GateRun bug path as a test | F3, F5 |
| F7 | Batch kind and `shown` | F0 |
| F8 | Notification kind and notifier port | F5 |
| F9 | Scaffold dissolved into `packages/naive/src` | F4, F6 |
| then | #555 D2 and D3 | F2 |

F1, F2, F3, F5 and F7 run in parallel. Each new kind lands with its coverage line and its generated Lean cases.

## 11. Open items

1. The new system id `notifier` joins `SystemId` in `machine.ts`. Fine as a name?
2. `venture.json`'s phase as a projection of the primary initiative: which initiative is primary when there are two in different phases. Proposed: the furthest along, shown with the others.
3. Approval of a cell by a person, one cell at a time, is a lot of taps. Proposed: approve a whole record's drafted cells in one decision, which the batch already groups.
