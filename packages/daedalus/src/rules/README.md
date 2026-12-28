# Daedalus Unified Rule Registry

Implements the unified Rule Registry designed in `docs/master/daedalus/rule-registry/README.md` (EE-392, EE-429 to EE-436).

## What lives here

- `schema.ts`: Effect `Schema` definitions for `RuleId`, `Subject`, `Move`, `Lands`, `Severity`, `RuleRun`, `Rule`, derived `ruleState(facts)`, `moveForSubject(subject)`, and `validateRegistry(rules)`.
- `registry.ts`: Canonical sorted `RULES` list declaring one permanent `RuleId` per Daedalus check (plus the five advisory candidate rules from EE-431), along with `listRules`, `findRule`, `shrinkOnlyBaselines`, and human/JSON formatters.
- `dispatch.ts`: Effect runner dispatch (`dispatchRule`) through `Process` from `packages/effect-base`, refusing unknown or retired rule IDs and enforcing advisory vs error exit semantics.
- `sarif.ts`: `sarifOf(reports, rules, options)`, one pure mapping from rule runs to a SARIF 2.1.0 log (EE-730), built with `node-sarif-builder` and typed by `@types/sarif` (EE-735). Every rule that is not retired becomes a rule of the log, and each rule run becomes one result that names its rule: kind `pass` at level `none`, or kind `fail` at `error` for an error rule and `warning` for an advisory one. A rule that did not run has no result. A rule that could not run is an error notification on the invocation, which then says the run did not succeed. The log holds no time, machine, account, command line or absolute path, so the same reports give the same log. A rule whose runner hands over its findings one by one (`Located` in `dispatch.ts`: a message, a file inside the repository, a line) is written one result per finding, with the file as a relative address under `SRCROOT`. A finding may also carry the text of its line and the lines around it, written as the region's snippet and a context region. Such rules are named in `LOCATED`; the manifest rule is the first: `packages/daedalus/src/checks/check-config-manifest.ts` reads each finding's real line from the JSON file with `json-lines.ts`, and names in `NO_LINE_KINDS` the kinds that are about a whole file or a missing one, which the standard writes as a location with no region (3.29.4). Every other rule gives one result for its whole run, says so with `wholeRun` in its property bag, and is listed in `sarif-whole-run.json`, which may only shrink (EE-409). A rule that found something is a fail also when it is advisory. The log makes no claim of conformance (EE-734).
- `sarif-test.ts`: holds the log to the clauses of the standard it names, one case each.
- `sarif-advisory-test.ts`: an advisory rule that found something is a fail at `warning` in the log, though the dispatch calls its run ok.
- `sarif-findings-test.ts`: holds a result for each finding to the standard's clauses on locations, refuses a file outside the repository, and holds `sarif-whole-run.json` to the registry.
- `sarif-validator-test.ts`: runs Microsoft's validator (`@microsoft/sarif-multitool`, EE-735) on the log of the real registry as one extra reader beside our own tests. It refuses anything the validator reports at error or warning, checks that a planted fault is reported, and holds the notes we accept in `sarif-validator-notes.json`, each with its reason, a list that may only shrink (EE-409).
- `sarif-schema.ts`: `schemaProblems(log)`, the places where a log departs from OASIS's JSON schema for SARIF 2.1.0 (EE-747), checked with `ajv` and `ajv-formats`. `sarif-schema-2.1.0.json` is OASIS's own file, unmodified, with its notice in `sarif-schema-2.1.0.NOTICE.md`. The schema states a log's shape only and carries no claim of conformance.
- `sarif-schema-test.ts`: holds the schema to the sha256 of OASIS's file, and holds the logs of a whole run, a rule that could not run and a result for each finding to it.
- `rules-test.ts`: Unit tests covering zero `packages/naive` imports, schema and registry invariants, `ruleState` state table, lookup, dispatch refusal/exit handling, and `DaedalusKit` integration.

## Boundary

Every Effect primitive (`CannotRun`, `Refused`, `Process`, `runProcess`) is imported from `packages/effect-base`. Nothing in this folder imports `packages/naive`.
