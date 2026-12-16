# D9 Observability

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Binding to the Effect platform |
| Layer (MOF) | Binding (realizes M2 and M1 on a platform) |
| Platform (MDA, relative) | Specific to the Effect platform (effect@4.2.1, `Tracer`, `Metric`, `Logger`, `effect/observability`, `effect/ai/Telemetry`) and to any OTLP collector (outside) |
| Stage (ISO/IEC/IEEE 15288) | design definition |
| Verification method | none yet |
| Evidence | none yet |
| Encoded as schema | no |
| Implemented | no |
| Sources | new 2026-12-15 (A0 found observability unserved); D5 rows for `observability` and ai `Telemetry` |
| Fold pass | new 2026-12-15, verified by Torian 05:49Z |

**Serves:** A0 drivers reliability (a crash loses no act and writes none twice: shown, not assumed), compatibility (conformance of harness and model pairs, D3), and cost per verified outcome (feeds B11 metering). **Binds:** B1 (levels: one span per run, task and step), B6 (decisions: the judge's answers), D1, D3, D4.

## 1. The rule: telemetry is never a fact

Two streams leave a run, and they never mix:

| | The timeline | Telemetry |
|---|---|---|
| What | facts: signed acts, writes, state moves | traces, metrics, logs about how the work ran |
| Who may read it as truth | everyone; checks and proofs read only this | the Naive platform's on-call staff and dashboards only |
| Lost if the collector is down | never (written through the door first) | may be lost; nothing depends on it |
| Lives | inside the box (zone 2) | outside the box, in a collector (zone 3) |

So no check, gate, proof of work or decision ever reads telemetry. A number that matters to the business (cost per verified outcome, retries per run) is either computed from the timeline (a derived record, B4) or recorded as a fact by code at the step that knows it (B11), and telemetry only mirrors it. (confirmed by Torian 05:49Z)

## 2. What is traced

| Level (B1) | Span | Key attributes |
|---|---|---|
| 0 venture | the door's handling of one signed act | business id, act id, timeline seq written |
| 3 process | one workflow run | run id (the workflow-run node), process element id |
| 5 task | one attempt of a task | task element id, performer role, attempt |
| 6 step | one step (Effect `Activity`) | engine (code, judge, model, person), operation (store, compute, compile, judge, decide, communicate) |
| model calls | one call through the model port | `gen_ai.*` attributes from `effect/ai/Telemetry` (system, request model, token usage, finish reasons) |

Spans come from `Effect.fn("name")` and `Effect.withSpan`, which Naive code already uses for every reusable effect. Each span that touches the timeline carries the seq it read as of or wrote, so a trace can be joined to the facts it describes, and the workflow-run node carries its trace id so a person can go from an object on screen to how its work ran. (confirmed by Torian 05:49Z)

## 3. Metrics and logs

- **Metrics** (`Metric`): counters and histograms for runs started, finished and failed per process; step duration per engine; door refusals per reason; mailbox depth of the Business entity (D4); conformance results per harness and model pair (D3). Exported as OTLP or read as Prometheus (`PrometheusMetrics`).
- **Logs** (`Logger`): structured, tied to the current span. A log line is never the only record of something that matters.
- **Replays count once.** A workflow replays its body from the journal after every wake, so code in the body runs again. Run and step metrics are incremented only inside an `Activity` (recorded once, not rerun on replay) or by the door after the timeline append, never in the replayed body. A span emitted during a replay carries a `replay` attribute and the attempt, and counters leave those spans out.
- **Volume.** Traces are sampled per business by head sampling set in `Config`, and every trace with an error is kept. Logs below the configured level are dropped at the source. Sampling can never lose a cost, because cost comes from the provider's report on the timeline, not from telemetry ([B11](../B11-outcomes-and-cost-metering/README.md), [D3](../D3-models-and-ai/README.md)).

## 4. Redaction

- Secrets are `Redacted` values and are never written to a span, metric label or log (D5: `Config` and `Redacted`).
- No contact details, message bodies or record contents go into telemetry: only ids, kinds, states and counts. People's contact details are not in the box at all (C3), and telemetry must not become a side door for them.
- Prompt and completion text is not exported by default; turning it on is a per-business setting a person makes, scoped to development (confirmed by Torian 05:49Z).

## 5. Export

`effect/observability`'s `Otlp.layer` installs the OTLP logger, metrics exporter and tracer from one configuration, over HTTP as JSON or protobuf, to an OpenTelemetry Collector or a vendor endpoint. `OtlpProxy` lets the web app's browser spans go through our own server rather than straight to a vendor. The collector is outside the box; which vendor is generic (A0: integrate, not build). Like every Effect module, it sits behind a Naive port with the version pinned (D5). The vendored OTLP exporters bound their pending queue (`maxQueueSize`) and drop new items on overflow, reporting the count to `onDrop`, so a dead collector cannot exhaust memory.

## 6. Not built

Everything in this view: the span naming per level, the seq and run attributes, the metrics list, the redaction rules and the OTLP layer.

## 7. Metrics template (EE-346)

Every program and route reports the RED template metrics [B17](../B17-nouns-definitions-and-metrics/README.md) declares (rate, errors, duration), and each budget in a program raises an alert before it is spent. Not built (owner F-master).

## Gap table

The 12 questions of the [gap table](../README.md#gap-table) for this view.

| # | State | Answer |
|---|---|---|
| 1 | not applicable | telemetry is never read as a fact, so a renamed span or metric changes no outcome, only dashboards ([section 1](#1-the-rule-telemetry-is-never-a-fact)) |
| 2 | not applicable | telemetry reads nothing back as truth; it carries the seq it read as of or wrote, which never changes ([section 2](#2-what-is-traced)) |
| 3 | answered | spans come from `Effect.fn` and `Effect.withSpan` at each level, and metrics from the code doing the work ([section 2](#2-what-is-traced), [section 3](#3-metrics-and-logs)) |
| 4 | answered | a collector that is down loses telemetry, and nothing depends on it ([section 1](#1-the-rule-telemetry-is-never-a-fact)) |
| 5 | answered | a collector that never answers loses telemetry; the OTLP exporter's queue is bounded ([section 1](#1-the-rule-telemetry-is-never-a-fact), [section 5](#5-export)) |
| 6 | answered | replays count once: metrics only inside an `Activity` or at the door, and replay spans marked ([section 3](#3-metrics-and-logs)) |
| 7 | answered | no check, gate, proof or decision reads telemetry ([section 1](#1-the-rule-telemetry-is-never-a-fact)) |
| 8 | answered | head sampling per business, every error trace kept, logs dropped below the level ([section 3](#3-metrics-and-logs)) |
| 9 | answered | only ids, kinds, states and counts leave; secrets are `Redacted`; prompt text is off by default ([section 4](#4-redaction)) |
| 10 | not applicable | spans and metric points from concurrent runs are separate records; telemetry has no shared state two writers could corrupt |
| 11 | not applicable | a trace cut short loses only telemetry, which nothing depends on ([section 1](#1-the-rule-telemetry-is-never-a-fact)) |
| 12 | open | which operators may read which business's traces in a shared collector is not built (owner F-master) |

## Folded out of this view
- 2026-12-15 gap rule (R10) and local fix: replays count once, and sampling bounds the volume. [D1](../D1-the-levels-in-effect/README.md)'s coverage table no longer names `Telemetry` as a source of usage, which contradicted section 1.
- 2026-12-15 review: the "Points for Torian" list is deleted. Torian confirmed both points at 05:49Z, and the text above records them.
