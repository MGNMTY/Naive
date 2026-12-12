// naive.config.ts (like next.config): wiring only (conventions, decision 10). It picks the bring-your-own adapters
// (record store, vault, trace exporter) as Effect Layers. Venture facts (name, legal entity, pins) are records, never here.
import { ConsoleSpanExporter } from "@opentelemetry/sdk-trace-base"
import { envVault, fileStore } from "@naive/engine/effect/adapters.ts"
import type { NaiveConfig } from "@naive/engine/effect/conventions.ts"

export default {
  recordStore: fileStore(import.meta.dirname),
  vault: envVault,
  traceExporter: new ConsoleSpanExporter(),
} satisfies NaiveConfig
