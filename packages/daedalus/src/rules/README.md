# Daedalus Unified Rule Registry

Implements the unified Rule Registry designed in `docs/master/daedalus/rule-registry/README.md` (EE-392, EE-429 to EE-436).

## What lives here

- `schema.ts`: Effect `Schema` definitions for `RuleId`, `Subject`, `Move`, `Lands`, `Severity`, `RuleRun`, `Rule`, derived `ruleState(facts)`, `moveForSubject(subject)`, and `validateRegistry(rules)`.
- `registry.ts`: Canonical sorted `RULES` list declaring one permanent `RuleId` per Daedalus check (plus the five advisory candidate rules from EE-431), along with `listRules`, `findRule`, `shrinkOnlyBaselines`, and human/JSON formatters.
- `dispatch.ts`: Effect runner dispatch (`dispatchRule`) through `NaiveProcess` from `packages/effect-core`, refusing unknown or retired rule IDs and enforcing advisory vs error exit semantics.
- `rules-test.ts`: Unit tests covering zero `packages/naive` imports, schema and registry invariants, `ruleState` state table, lookup, dispatch refusal/exit handling, and `DaedalusKit` integration.

## Boundary

Every Effect primitive (`CannotRun`, `Refused`, `NaiveProcess`, `runProcess`) is imported from `packages/effect-core`. Nothing in this folder imports `packages/naive`.
