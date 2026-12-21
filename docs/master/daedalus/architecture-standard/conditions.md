# Every condition names its test

Up: [the architecture standard](README.md)

A part of the architecture standard. Torian agreed it on 2026-12-21 at 05:43Z (message cmsg_01TRojivaFzywKqAKrsycdv81AZBcAuF6gTMWPpRH2YcLi), after a resolution order in the needs view stated a condition that had no test behind it. The rule is designed here. Its check is not built, and until it is built nothing below is enforced.

## The rule

A view that states a condition states its test. A condition is any sentence that makes one thing depend on another: "if", "only when", "unless", "until", "must", "may only". A condition with no test is a wish, and a builder cannot tell whether the code meets it.

Every view holds a conditions table under its Quality section. A view with no condition says so in one line.

| Column | Holds |
|---|---|
| Id | a short id, unique in the view, such as `N-3` |
| Condition | the if-then sentence, stated once |
| Test kind | `code predicate`, `model invariant`, `theorem` or `person's act` |
| Binding | what proves it: a code path and export, a model config, or the kind and event a person fires; or `none: <reason>` |

1. If a row's test kind is `code predicate`, then its binding names a file and an export that exist.
2. If a row's test kind is `model invariant`, then its binding names a model config that names the invariant.
3. If a row's test kind is `theorem`, then its binding names a Lean file and a theorem ([which proof tool a claim gets](proof-tools.md)).
4. If a row's test kind is `person's act`, then its binding names a kind contract and an event whose sender is a person.
5. If a row's binding is `none: <reason>`, then the row is on the shrink-only list of the check, and its reason is one of: `not built`, `open decision`.
6. If a sentence of a view states a condition, then it cites the id of its row.

An element's own conditions slot (the [element contract view](../../B2-the-element-contract-icom/README.md), "The explicit element") points at rows of the same table. A view's conditions and an element's conditions are one set.

```mermaid
flowchart LR
  V[A view states a condition] --> R[A row of its conditions table]
  R --> K{Test kind}
  K -->|code predicate| C[a file and an export]
  K -->|model invariant| M[a model config]
  K -->|theorem| T[a Lean file and a theorem]
  K -->|person's act| P[a kind and a person's event]
  K -->|none: reason| L[the shrink-only list]
  C --> X[check-conditions]
  M --> X
  T --> X
  P --> X
  L --> X
  X --> F[findings: unbound row, unlisted gap, uncited condition]
```

## The check

`check-conditions` (not built) reads every view the 13-section check reads.

| Finding | When |
|---|---|
| unbound row | rule 1, 2, 3 or 4 fails: the binding does not resolve |
| unlisted gap | rule 5 fails: a `none:` row is not on the list |
| uncited condition | rule 6 fails: a sentence matches the condition words and cites no row |

It ships with a shrink-only baseline of today's findings, registered as the other baselines are ([EE-409](../../../decisions/EE-409.json)). Bindings resolve the way white-box bindings already do ([EE-410](../../../decisions/EE-410.json)).

## What it does not prove

- Rule 6 is a word match. It finds most uncited conditions and some harmless sentences, and it cannot prove a view hides no condition. The gap hunt still reads for them.
- A bound test is not a sufficient test. The check proves each condition has a test, not that the test is right. Frozen acceptance tests and a person's read cover that.

## Worked example

The sentence that started the rule was a resolution order: "widen an existing element, then add tasks and steps, then a new activity, then a new process". Its second step had no test. As a row:

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| N-2 | If no existing element can be widened to cover the thing, then add tasks or steps under the nearest activity. "Cannot be widened" means every existing activity's pressure test failed and each failure is recorded with its reason. | code predicate | none: not built |

## Conditions of this page

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| AS-C1 | If a view states a condition, then a row of its conditions table holds it and names a test. | code predicate | none: not built |
| AS-C2 | If a row says `none:`, then it is on the shrink-only list. | code predicate | none: not built |
