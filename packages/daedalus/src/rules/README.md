# Daedalus Unified Rule Registry

Implements the unified Rule Registry designed in `docs/master/daedalus/rule-registry/README.md` (EE-392, EE-429 to EE-436).

## What lives here

- `schema.ts`: Effect `Schema` definitions for `RuleId`, `Subject`, `Move`, `Lands`, `Severity`, `RuleRun`, `Rule`, derived `ruleState(facts)`, `moveForSubject(subject)`, and `validateRegistry(rules)`.
- `registry.ts`: Canonical sorted `RULES` list declaring one permanent `RuleId` per Daedalus check (plus the five advisory candidate rules from EE-431), along with `listRules`, `findRule`, `shrinkOnlyBaselines`, and human/JSON formatters.
- `dispatch.ts`: Effect runner dispatch (`dispatchRule`) through `Process` from `packages/effect-base`, refusing unknown or retired rule IDs and enforcing advisory vs error exit semantics.
- `sarif.ts`: `sarifOf(reports, rules, options)`, one pure mapping from rule runs to a SARIF 2.1.0 log (EE-730), built with `node-sarif-builder` and typed by `@types/sarif` (EE-735). Every rule that is not retired becomes a rule of the log, and each rule run becomes one result that names its rule: kind `pass` at level `none`, or kind `fail` at `error` for an error rule and `warning` for an advisory one. A rule that did not run has no result. A rule that could not run is an error notification on the invocation, which then says the run did not succeed. The log holds no time, machine, account, command line or absolute path, so the same reports give the same log.
- `sarif-test.ts`: holds the log to the clauses of the standard it names, one case each.
- `rules-test.ts`: Unit tests covering zero `packages/naive` imports, schema and registry invariants, `ruleState` state table, lookup, dispatch refusal/exit handling, and `DaedalusKit` integration.

## Boundary

Every Effect primitive (`CannotRun`, `Refused`, `Process`, `runProcess`) is imported from `packages/effect-base`. Nothing in this folder imports `packages/naive`.

## SARIF: what is not built

- Daedalus does not claim SARIF conformance from this log (EE-734): checking it against the OASIS schema file and running Microsoft's validator on it are not built.
- A result for each finding, with its file and line, is not built: every result still stands for a whole rule run and says so with `wholeRun` in its property bag, and a checker's own output text is not in the log.
- No command writes the log yet: calling `sarifOf` from the `daedalus` command line and from CI is not built.
- Baselines and waivers as SARIF `baselineState` and `suppressions`, and ESLint's findings through Microsoft's formatter, are not built.
