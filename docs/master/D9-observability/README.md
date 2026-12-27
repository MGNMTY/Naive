# D9 Observability

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Binding to the Effect platform |
| Layer (MOF) | Binding (realizes M2 and M1 on the Effect platform) |
| Platform (MDA, relative) | Specific to the Effect platform (effect@4.2.1, `Tracer`, `Metric`, `Logger`, `effect/observability`, `effect/ai/Telemetry`) and to any OTLP collector (outside) |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition |
| Verification method | none yet |
| Evidence | none yet |
| Encoded as schema | no |
| Implemented | no |
| Sources | new 2026-12-15 (A0 found observability unserved); D5 rows for `observability` and ai `Telemetry` |
| Fold pass | new 2026-12-15, verified by Torian 05:49Z |

**Serves:** A0 drivers reliability (a crash loses no act and writes none twice: shown, not assumed), compatibility (conformance of harness and model pairs, [D3](../D3-models-and-ai/README.md)), and cost per verified outcome (feeds [B11](../B11-outcomes-and-cost-metering/README.md) metering without replacing timeline facts). **Binds:** [B1](../B1-levels-0-to-6/README.md) (levels: one span per run, task, and step), [B6](../B6-decisions/README.md) (decisions: the judge's answers), [B11](../B11-outcomes-and-cost-metering/README.md), [B17](../B17-nouns-definitions-and-metrics/README.md), [D1](../D1-the-levels-in-effect/README.md), [D3](../D3-models-and-ai/README.md), [D4](../D4-durability-cluster-and-workers/README.md).

## 1. Stakeholders and concerns

| Stakeholder | Concern | How this view answers it |
|---|---|---|
| Naive platform on-call staff | Diagnose stalled runs, door refusals, mailbox backlogs, and model/harness conformance regressions without touching customer content | Provides structured traces per B1 level joined by timeline `seq` and `traceId`, RED metrics per program and route, and OTLP export |
| Venture founders and security | Guarantee that telemetry never leaks secrets, contact details, record contents, or prompts, and never alters business truth when a collector fails | Enforces `Redacted` secrets, id/kind/state/count-only attributes, default-off prompt export, and strict separation from the timeline |
| Naive builders | Emit replay-safe metrics and spans using `effect@4.2.1` primitives behind a pinned Naive port | Maps spans, metrics, logs, sampling, and OTLP export to `Tracer`, `Metric`, `Logger`, `effect/observability`, and `Activity` boundaries |

## 2. Context

### The rule: telemetry is never a fact

Two streams leave a run, and they never mix:

| | The timeline | Telemetry |
|---|---|---|
| What | facts: signed acts, writes, state moves | traces, metrics, logs about how the work ran |
| Who may read it as truth | everyone; checks and proofs read only this | the Naive platform's on-call staff and dashboards only |
| Lost if the collector is down | never (written through the door first) | may be lost; nothing depends on it |
| Lives | inside the box (zone 2) | outside the box, in a collector (zone 3) |

So no check, gate, proof of work, or decision ever reads telemetry. A number that matters to the business (cost per verified outcome, retries per run) is either computed from the timeline (a derived record, B4) or recorded as a fact by code at the step that knows it ([B11](../B11-outcomes-and-cost-metering/README.md)), and telemetry only mirrors it (confirmed by Torian 05:49Z).

## 3. Black box

| Aspect | Specification |
|---|---|
| Purpose | Expose operational traces, metrics, and logs for Naive runs, door calls, and model calls so operators can debug and monitor reliability, conformance, and latency without ever treating telemetry as business truth or leaking private data. |
| Function | Emit one span per door act, workflow run, task attempt, step (`Activity`), and model call; emit RED metrics (rate, errors, duration) plus door refusals, mailbox depth, and harness/model conformance; export over OTLP (and `OtlpProxy` for browser spans) or Prometheus scrape. |
| Authority | Telemetry is read-only operational data for Naive platform on-call staff; prompt/completion export is off by default and can only be turned on per business by a person in development; multi-tenant collector read scoping for operators is open work (gap 12). |
| Behavior | Replays count once: metrics increment only inside an `Activity` or at the door after timeline append, while replay spans carry `replay=true` and `attempt`. Head sampling runs per business from `Config` while keeping 100% of error traces; logs below level drop at source; a down or slow collector drops telemetry via bounded queues without blocking runs. |
| Structure | Hierarchical spans keyed by B1 level (level 0 door act, level 3 workflow run, level 5 task attempt, level 6 step, plus model call child spans), joined to timeline facts by `seq` and `traceId`. |
| Derivation | Telemetry derives nothing authoritative; RED summaries, error rates, and latency histograms are operational rollups over emitted spans and counters, while business cost and retry metrics are derived solely from the timeline ([B11](../B11-outcomes-and-cost-metering/README.md), [B17](../B17-nouns-definitions-and-metrics/README.md)). |
| Effects | Non-blocking outbound HTTP OTLP export (JSON or protobuf) to an outside OpenTelemetry Collector or vendor endpoint via bounded exporter queues (`maxQueueSize`, `onDrop`), plus optional Prometheus metrics exposition. |
| Observation | Self-observing queue drops (`onDrop` counts) and collector export failures log locally without failing the run; workflow-run nodes carry `traceId` so a person can jump from an object on screen to its execution trace. |

## 4. White box

| Aspect | Realization and bindings |
|---|---|
| Purpose | Realized as a Naive observability port wrapping `effect@4.2.1` (`tools/repos/effect/packages/effect/src/observability/Otlp.ts`, `tools/repos/effect/packages/effect/src/Tracer.ts`, `tools/repos/effect/packages/effect/src/Metric.ts`, `tools/repos/effect/packages/effect/src/Logger.ts`). |
| Function | Spans bind to `Effect.fn` and `Effect.withSpan` (`tools/repos/effect/packages/effect/src/Tracer.ts`); model call spans bind to `effect/ai/Telemetry` (`gen_ai.*` attributes); metrics bind to `tools/repos/effect/packages/effect/src/Metric.ts` and `tools/repos/effect/packages/effect/src/observability/PrometheusMetrics.ts`; RED definitions bind to `B17:metric` and `B17:metric-state`. |
| Authority | Secrets bind to `tools/repos/effect/packages/effect/src/Redacted.ts` and `tools/repos/effect/packages/effect/src/Config.ts`; operator read access in a shared collector is `none: open work (gap 12, owner F-master)`. |
| Behavior | Replay-once metric gating binds to Effect `Activity` boundaries ([D4](../D4-durability-cluster-and-workers/README.md)) and post-append door handlers; bounded OTLP drop behavior binds to `tools/repos/effect/packages/effect/src/observability/OtlpExporter.ts` (`maxQueueSize`, `onDrop`). |
| Structure | Span hierarchy maps directly to [B1](../B1-levels-0-to-6/README.md) levels and [B17](../B17-nouns-definitions-and-metrics/README.md) metric contracts (`B17:metric`, `B17:metric-state`), with `OtlpResource` (`tools/repos/effect/packages/effect/src/observability/OtlpResource.ts`) tagging service name and version. |
| Derivation | Business cost and verified-outcome figures remain derived on the timeline via `B11:target-part` and `B11:gap` ([B11](../B11-outcomes-and-cost-metering/README.md)); operational RED rollups derive from `OtlpMetrics` (`tools/repos/effect/packages/effect/src/observability/OtlpMetrics.ts`). |
| Effects | Export binds to `Otlp.layer` (`tools/repos/effect/packages/effect/src/observability/Otlp.ts`), `tools/repos/effect/packages/effect/src/observability/OtlpTracer.ts`, `tools/repos/effect/packages/effect/src/observability/OtlpLogger.ts`, `tools/repos/effect/packages/effect/src/observability/OtlpMetrics.ts`, and `tools/repos/effect/packages/effect/src/observability/OtlpProxy.ts` (browser span proxy for [D10](../D10-the-web-app/README.md)) behind a version-pinned Naive port ([D5](../D5-other-effect-modules/README.md)). |
| Observation | Structured logs bind to `tools/repos/effect/packages/effect/src/Logger.ts` tied to the active span; `onDrop` callbacks report exporter overflow counts without throwing into workflow code. |

### What is traced

| Level (B1) | Span | Key attributes |
|---|---|---|
| 0 venture | the door's handling of one signed act | business id, act id, timeline seq written |
| 3 process | one workflow run | run id (the workflow-run node), process element id |
| 5 task | one attempt of a task | task element id, performer role, attempt |
| 6 step | one step (Effect `Activity`) | engine (code, judge, model, person), operation (store, compute, compile, judge, decide, communicate) |
| model calls | one call through the model port | `gen_ai.*` attributes from `effect/ai/Telemetry` (system, request model, token usage, finish reasons) |

Spans come from `Effect.fn("name")` and `Effect.withSpan`, which Naive code already uses for every reusable effect. Each span that touches the timeline carries the `seq` it read as of or wrote, so a trace can be joined to the facts it describes, and the workflow-run node carries its trace id so a person can go from an object on screen to how its work ran (confirmed by Torian 05:49Z).

### Metrics and logs

- **Metrics** (`Metric`): counters and histograms for runs started, finished, and failed per process; step duration per engine; door refusals per reason; mailbox depth of the Business entity ([D4](../D4-durability-cluster-and-workers/README.md)); conformance results per harness and model pair ([D3](../D3-models-and-ai/README.md)). Exported as OTLP or read as Prometheus (`PrometheusMetrics`).
- **Logs** (`Logger`): structured, tied to the current span. A log line is never the only record of something that matters.
- **Replays count once.** A workflow replays its body from the journal after every wake, so code in the body runs again. Run and step metrics are incremented only inside an `Activity` (recorded once, not rerun on replay) or by the door after the timeline append, never in the replayed body. A span emitted during a replay carries a `replay` attribute and the attempt, and counters leave those spans out.
- **Volume.** Traces are sampled per business by head sampling set in `Config`, and every trace with an error is kept. Logs below the configured level are dropped at the source. Sampling can never lose a cost, because cost comes from the provider's report on the timeline, not from telemetry ([B11](../B11-outcomes-and-cost-metering/README.md), [D3](../D3-models-and-ai/README.md)).

### Redaction

- Secrets are `Redacted` values and are never written to a span, metric label, or log ([D5](../D5-other-effect-modules/README.md): `Config` and `Redacted`).
- No contact details, message bodies, or record contents go into telemetry: only ids, kinds, states, and counts. People's contact details are in one table and in no record (C3, EE-563), and telemetry must not become a side door for them.
- Prompt and completion text is not exported by default; turning it on is a per-business setting a person makes, scoped to development (confirmed by Torian 05:49Z).

### Export

`effect/observability`'s `Otlp.layer` installs the OTLP logger, metrics exporter, and tracer from one configuration, over HTTP as JSON or protobuf, to an OpenTelemetry Collector or a vendor endpoint. `OtlpProxy` lets the web app's browser spans go through our own server rather than straight to a vendor. The collector is outside the box; which vendor is generic (A0: integrate, not build). Like every Effect module, it sits behind a Naive port with the version pinned ([D5](../D5-other-effect-modules/README.md)). The vendored OTLP exporters bound their pending queue (`maxQueueSize`) and drop new items on overflow, reporting the count to `onDrop`, so a dead collector cannot exhaust memory.

### Metrics template (EE-346)

Every program and route reports the RED template metrics [B17](../B17-nouns-definitions-and-metrics/README.md) declares (rate, errors, duration), and each budget in a program raises an alert before it is spent. Not built (owner F-master).

## 5. Relationships

- **Uses `B17:metric` and `B17:metric-state`** ([B17](../B17-nouns-definitions-and-metrics/README.md)): implements the RED metrics template (rate, errors, duration) for every program and route.
- **Uses `B11:target-part` and `B11:gap`** ([B11](../B11-outcomes-and-cost-metering/README.md)): mirrors cost and budget alerts operationally while keeping timeline facts as the sole source of metering truth.
- **Uses `B6:decision`** ([B6](../B6-decisions/README.md)) and [B1](../B1-levels-0-to-6/README.md): names spans per level (0, 3, 5, 6) and traces judge/decision execution without feeding back into gates.
- **Binds to D1, D3, D4, D5, and D10** ([D1](../D1-the-levels-in-effect/README.md), [D3](../D3-models-and-ai/README.md), [D4](../D4-durability-cluster-and-workers/README.md), [D5](../D5-other-effect-modules/README.md), [D10](../D10-the-web-app/README.md)): emits `gen_ai.*` model spans, Business entity mailbox depth, replay-safe `Activity` metrics, pinned Effect ports, and `OtlpProxy` for browser traces.

## 6. Runtime view: a workflow step runs, replays, and exports telemetry

Trigger: a workflow run executes a step (`Activity`), later replays its body after a wake, and exports spans and metrics while the outside collector is degraded. Where: the worker and door run hosted on the Naive platform; the OTLP collector is outside the box.

```mermaid
sequenceDiagram
  box Hosted (Naive platform)
    participant D as Door (Business entity)
    participant W as Workflow / Activity
    participant O as OTLP Exporter (bounded queue)
  end
  box Outside
    participant C as OTLP Collector
  end
  D->>W: append act (seq 18), start run span (traceId, seq=18)
  W->>O: Activity executes once: increment step counter + duration histogram
  W->>W: wake and replay workflow body
  W->>O: emit replay span (replay=true, attempt=2); counters unchanged
  O->>C: HTTP OTLP batch (ids, kinds, states, counts only)
  alt collector reachable
    C-->>O: 200 OK
  else collector down or slow
    O-->>O: queue hits maxQueueSize; drop new items, report onDrop count
    Note over D,W: timeline and workflow continue unaffected
  end
```

Failure path: if the collector is unreachable or stalls, the OTLP exporter queue reaches `maxQueueSize`, drops excess telemetry, and reports the drop count to `onDrop`. Neither the door nor any workflow step retries or blocks on telemetry.

## 7. Models

No separate TLA+ state machine is required for telemetry because telemetry holds no shared mutable business state and no check, gate, proof, or decision reads it. Replay-once counting relies on the Effect `Activity` durability boundary described in [D4](../D4-durability-cluster-and-workers/README.md).

## 8. Quality

- **Non-interference:** Telemetry failures, collector outages, or dropped batches never block, delay, or fail a door append or workflow step.
- **Bounded memory and volume:** Per-business head sampling (always keeping errors), source-level log filtering, and bounded OTLP exporter queues (`maxQueueSize`) cap resource usage.
- **Privacy and redaction:** Secrets use `Redacted`; contact details, record contents, and message bodies are prohibited from telemetry attributes; prompt/completion export is off by default.
- **Joinability:** Every span touching the timeline carries `seq`, and every workflow-run node records `traceId`.

### Conditions

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| D9-C1 | Telemetry is strictly observability; cost metering and billing never read from OTel `Telemetry` spans (cost comes from provider response usage reconciled in B11). | code predicate | none: pending implementation (see Open work) |
| D9-C2 | Telemetry export drops on overflow rather than blocking business work, and losing a trace or metric point never fails or alters a business act. | code predicate | none: pending implementation (see Open work) |
| D9-C3 | Outbound spans and metrics carry only ids, kinds, states, and counts; secrets are `Redacted`, and prompt or completion text is off by default (development opt-in only). | code predicate | none: pending implementation (see Open work) |
| D9-C4 | Every timeline-touching span attaches the timeline `seq` and workflow-run nodes record `traceId`, and workflow replays count once rather than inflating RED metrics. | code predicate | none: pending implementation (see Open work) |
| D9-C5 | Multi-tenant collector access restricts which operators may read which business's traces (Gap 12). | person's act | none: open decision (Gap 12) |

## 9. Standards

- [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010): view header and Effect-platform binding viewpoint.
- [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288): design definition lifecycle stage.
- [arc42](ref:arc42): context, black-box/white-box decomposition, runtime view, and quality sections.

## 10. Decisions

- **Telemetry is never a fact** (confirmed by Torian 2026-12-15 05:49Z): no check, gate, proof, or decision reads telemetry; business numbers live on the timeline.
- **Trace join via `seq` and `traceId`** (confirmed by Torian 2026-12-15 05:49Z): spans touching the timeline carry `seq`; workflow-run nodes carry `traceId`.
- **Prompt and completion export off by default** (confirmed by Torian 2026-12-15 05:49Z): opt-in per business by a person, scoped to development only.
- **EE-346**: every program and route reports RED template metrics (rate, errors, duration) and raises pre-spend budget alerts.
- **2026-12-15 gap rule (R10)**: replays count once (metrics only inside `Activity` or at the door) and per-business head sampling bounds volume.

## 11. Gap table

The 12 questions of the [gap table](../README.md#gap-table) for this view.

| # | State | Answer |
|---|---|---|
| 1 | not applicable | telemetry is never read as a fact, so a renamed span or metric changes no outcome, only dashboards ([Context](#2-context)) |
| 2 | not applicable | telemetry reads nothing back as truth; it carries the seq it read as of or wrote, which never changes ([What is traced](#what-is-traced)) |
| 3 | answered | spans come from `Effect.fn` and `Effect.withSpan` at each level, and metrics from the code doing the work ([What is traced](#what-is-traced), [Metrics and logs](#metrics-and-logs)) |
| 4 | answered | a collector that is down loses telemetry, and nothing depends on it ([Context](#2-context)) |
| 5 | answered | a collector that never answers loses telemetry; the OTLP exporter's queue is bounded ([Context](#2-context), [Export](#export)) |
| 6 | answered | replays count once: metrics only inside an `Activity` or at the door, and replay spans marked ([Metrics and logs](#metrics-and-logs)) |
| 7 | answered | no check, gate, proof or decision reads telemetry ([Context](#2-context)) |
| 8 | answered | head sampling per business, every error trace kept, logs dropped below the level ([Metrics and logs](#metrics-and-logs)) |
| 9 | answered | only ids, kinds, states and counts leave; secrets are `Redacted`; prompt text is off by default ([Redaction](#redaction)) |
| 10 | not applicable | spans and metric points from concurrent runs are separate records; telemetry has no shared state two writers could corrupt |
| 11 | not applicable | a trace cut short loses only telemetry, which nothing depends on ([Context](#2-context)) |
| 12 | open | not built: on the hosted Naive platform a business's traces are shown only to its founder and the founder's own AI, not to the on-call staff ([EE-587](../../decisions/EE-587.json)), and nothing holds a shared collector to that (owner F-master) |

## 12. Open work

- **Observability port and OTLP layer** (owner: F-master): wrap `Otlp.layer`, `OtlpProxy`, and `PrometheusMetrics` behind a pinned Naive port with per-business head sampling, error-trace retention, and `maxQueueSize`/`onDrop` configuration.
- **Span naming and timeline join attributes** (owner: F-master): standardize span names across B1 levels 0, 3, 5, 6 and model calls, attach `seq` to timeline-touching spans, and persist `traceId` on workflow-run nodes.
- **RED metrics template and pre-spend budget alerts** (owner: F-master): implement EE-346 RED counters/histograms per program and route and budget-threshold alerting inside `Activity` and door boundaries.
- **Redaction enforcement and test suite** (owner: F-master): enforce schema/attribute allowlists (ids, kinds, states, counts only), `Redacted` secret stripping, and development-only opt-in for prompt/completion text.
- **Multi-tenant collector operator access (gap 12)** (owner: F-master): keep a shared collector to the rule that a business's traces are shown only to its founder and the founder's own AI ([EE-587](../../decisions/EE-587.json)). What the on-call staff may see instead, such as error codes, is not decided.

### Not built

Everything in this view: the span naming per level, the seq and run attributes, the metrics list, the redaction rules and the OTLP layer.

## Folded out of this view
- 2026-12-15 gap rule (R10) and local fix: replays count once, and sampling bounds the volume. [D1](../D1-the-levels-in-effect/README.md)'s coverage table no longer names `Telemetry` as a source of usage, which contradicted section 1.
- 2026-12-15 review: the "Points for Torian" list is deleted. Torian confirmed both points at 05:49Z, and the text above records them.
