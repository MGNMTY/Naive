// instrumentation.ts: the one OpenTelemetry tracing Layer of the venture, provided once (conventions, decision 4).
// Each process run is a span (engine/effect/run.ts); the exporter is the one naive.config.ts picked.
import * as NodeSdk from "@effect/opentelemetry/NodeSdk"
import { BatchSpanProcessor } from "@opentelemetry/sdk-trace"
import config from "./naive.config.ts"
import type { Instrumentation } from "@naive/engine/effect/conventions.ts"

export default NodeSdk.layer(() => ({ resource: { serviceName: "naive-venture" }, spanProcessor: new BatchSpanProcessor({ exporter: config.traceExporter }) })) satisfies Instrumentation
