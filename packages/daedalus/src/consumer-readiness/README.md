# packages/daedalus/src/consumer-readiness

Implements the Daedalus named-first-consumer and readiness-from-real-use rules (`docs/master/daedalus/consumer-readiness/README.md`, EE-437 to EE-444).

## Contents

- `schema.ts`: Effect Schema definitions and types for capability sorts, rungs, consumer stages, real-use records, capability facts, register entries, and the shrink-only unused baseline.
- `rules.ts`: Pure derivation functions (`memberHash`, `counts`, `rung`, `unused`, `missingFacts`, `consumerStage`, `invertUsesEdges`, `evaluateConsumerReadiness`, `lowerUnusedList`).
- `rule.ts`: Standalone rule registry descriptor for `daedalus:consumer-readiness`.
- `check.ts`: Effect CLI check (`--root`, `--json`, `--fix`, `--max-releases`, `--require-proven`) taking `uses` edges from `check-view-interfaces.ts`.
- `unused.json`: Shrink-only baseline of capabilities not yet pointed at by a consumer `uses` edge.
- `consumer-readiness-test.ts`: Unit, model-bug-path, and CLI integration tests.
