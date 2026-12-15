# Trial: record types as Effect Schema modules (2026-12-14)

Torian said "go" (06:50Z) to a trial before flipping JSON Schema to generated output. Five record types with the
most conditional keywords were written as Effect 4.2.1 Schema modules (`src/records/`), and each module's exported
JSON Schema (`Schema.toJsonSchemaDocument`, `onExcessProperty: "error"`) was compared with today's hand-written schema.
Base: naive main c45ceaf. Scratch only, no PR.

## Verdicts compared

Four readers per case: today's schema in Naive's `validate.ts`, the module's own decoder, the exported schema in
`validate.ts`, and the exported schema in Ajv (draft 2020-12). Cases are every example record of the type in the repo,
each leaf deleted or replaced by a palette of bad values and every enum value the schema names (`src/compare.ts`),
plus 400 values generated from each module by Effect's Arbitrary with each key dropped or grafted (`src/generate.ts`).

| Type | Mutation cases | Today rejects | Module agrees | Exported agrees (validate.ts / Ajv vs Ajv on today's) | Generated variants agree |
|---|---|---|---|---|---|
| bet | 5,682 | 3,168 | all | all / all | 11,506 of 11,506 |
| idea-profile | 2,246 | 1,688 | all | all / all | 2,189 of 2,189 |
| reception | 464 | 385 | all | all / all | not generated (lookahead regex) |
| experiment | 2,184 | 1,778 | all | all / all | not generated (rules too tight for rejection sampling) |
| target-architecture | 2,996 | 2,388 | all | all / all | 3,016 of 3,016 |

Ablation: with the conditional rules switched off, agreement drops (bet 11,001 of 12,307 generated; experiment
3,688 of 7,200), so the cases do reach the rules.

## What differs in form (not in verdict)

1. Descriptions were left out of the trial modules; Effect exports `description` from `.annotate`, so carrying them is mechanical.
2. No `$ref` unless a piece is named: `.annotate({ identifier: "sha" })` gives `$defs/sha` and `$ref`. Cross-file refs (`eval-plan.schema.json#/$defs/sha`) become local definitions, imported as modules instead.
3. `oneOf` becomes `anyOf` (Effect's union). Every union here has disjoint branches, so verdicts are the same.
4. `Int` adds `maximum: 9007199254740991`. `Schema.Number` exports non-finite strings, so records use `Schema.Finite`.
5. A pattern needs the `u` flag or Effect omits it from the export as an approximation.
6. Conditionals (`if`/`then`, `not`, `dependentRequired`) have no Effect builder. One helper, `when` in `lib.ts`, writes each rule once as data and gives both the check and the exported fragment. One rule reaching into a nested field (holdout actor is a person) needed its own check and fragment, written twice.

## What the module adds

The bet's kind rule is a type: a selection rule without `rule`, or with `claim`, fails `tsc` (`src/types-check.ts`).
Lifecycle rules on optional fields (`when`) stay runtime checks, not types.
