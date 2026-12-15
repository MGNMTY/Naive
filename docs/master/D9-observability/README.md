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
| Who may read it as truth | everyone; checks and proofs read only this | operators and dashboards only |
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

## 4. Redaction

- Secrets are `Redacted` values and are never written to a span, metric label or log (D5: `Config` and `Redacted`).
- No contact details, message bodies or record contents go into telemetry: only ids, kinds, states and counts. People's contact details are not in the box at all (C3), and telemetry must not become a side door for them.
- Prompt and completion text is not exported by default; turning it on is a per-business setting a person makes, scoped to development (confirmed by Torian 05:49Z).

## 5. Export

`effect/observability`'s `Otlp.layer` installs the OTLP logger, metrics exporter and tracer from one configuration, over HTTP as JSON or protobuf, to an OpenTelemetry Collector or a vendor endpoint. `OtlpProxy` lets the web app's browser spans go through our own server rather than straight to a vendor. The collector is outside the box; which vendor is generic (A0: integrate, not build). Like every Effect module, it sits behind a Naive port with the version pinned (D5).

## 6. Not built

Everything in this view: the span naming per level, the seq and run attributes, the metrics list, the redaction rules and the OTLP layer.

## Points for Torian

1. Telemetry is never a fact; anything that matters is computed from the timeline or recorded at the step (recommend yes).
2. Prompt and completion text is off by default, on only per business in development (recommend yes).
