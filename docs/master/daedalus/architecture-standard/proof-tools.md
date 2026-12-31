# Which proof tool a claim gets

Up: [the architecture standard](README.md)

A part of the architecture standard. Torian took it on recommendation on 2026-12-21 at 06:52Z (message cmsg_01TRojivaFzywKqAKrsycdv8FjUrPT7PwXNMq1b9XVCkpz), after asking why the design leans on model checking and so little on Lean's type checker. The rule is designed here. Nothing below is enforced by a check, and making the Lean build a required check is not built.

## Where the design stands

Counted on main on 2026-12-21: 144 TLA+ models sit under the views, and 33 Lean files sit in [the Lean project](../../../../packages/naive/lean/README.md). The Lean build runs when a pull request that changes that project is marked ready, and it is not a required check. One Lean proof, the placement proof of the theorems view, sits beside its view and outside the Lean project, so no workflow builds it.

## The rule

A claim is proved by the tool that fits its shape.

1. If a claim is about the order of events (two actors, a lock, a retry, a wait, a lifecycle), then it is a model invariant, checked by TLC over a bounded model, with a bug config that breaks it.
2. If a claim holds for every structure of a shape, with no bound (every tree of elements, every assignment of owners, every well-formed contract), then it is a theorem, checked by Lean.
3. If a claim is about one input at one time, then it is a code predicate and its proof is a test.
4. A claim is never proved twice. If a theorem covers it, the model does not restate it, and the model cites the theorem.

A theorem is a fourth test kind of [the conditions table](conditions.md). Its binding names a Lean file inside the Lean project and a theorem in it.

```mermaid
flowchart TD
  C[A claim a view states] --> Q1{About the order of events?}
  Q1 -->|yes| M[model invariant: TLA+ and TLC, with a bug config]
  Q1 -->|no| Q2{True for every structure of a shape?}
  Q2 -->|no| P[code predicate: a test]
  Q2 -->|yes| Q3{All four tests below hold?}
  Q3 -->|yes| T[theorem: Lean]
  Q3 -->|no| P2[code predicate over generated cases, and the gap is recorded]
```

## When a theorem is worth its cost

A theorem costs more to write than a model or a test, and it must be rewritten when its definitions move. A claim gets one only if all four hold.

| Id | Test | Why |
|---|---|---|
| 1 | The claim has no bound: no finite model covers every case. | Otherwise TLC or a test is cheaper and as strong. |
| 2 | Being wrong cannot be undone or cannot be seen: a record placed under the wrong owner, authority granted where none was meant. | A visible, reversible fault is cheaper to fix when it shows. |
| 3 | The definitions the claim rests on have stayed the same through one build. | A proof over moving definitions is rewritten each time they move. |
| 4 | Generated cases tie the Lean definitions to the code: the same cases run against both. | A proof about a definition the code does not share proves nothing about the code. |

## What it costs

- **Time in CI.** The Lean build takes minutes, not seconds. It runs only when the Lean project changes, so most pull requests do not pay it.
- **Time to write.** A proof takes longer to write than the model or test for the same claim, and fewer builders can write one.
- **Drift.** Lean definitions are a second statement of the structure. Without test 4 they drift from the code and the proof goes on passing.
- **False comfort.** A proved theorem covers its statement and nothing more. A wrong statement proves cleanly.
- **A second toolchain.** The Lean version is pinned and moves on its own schedule.

## Conditions of this page

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| PT-1 | If a conditions row has test kind `theorem`, then its binding names a Lean file inside the Lean project and a theorem that the build checks. | code predicate | `none: not built` |
| PT-2 | If a pull request changes a file of the Lean project, then the Lean build is a required check for it. | code predicate | `none: not built` |
| PT-3 | If a Lean file states a theorem a view cites, then the file is inside the Lean project. | code predicate | `none: not built` |

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | A proof is rewritten when its definitions move, so a claim gets one only after they have stayed the same through one build ([the four tests](#when-a-theorem-is-worth-its-cost)) |
| 2 | answered | The code moves and the Lean definitions do not: the same generated cases run against both ([the four tests](#when-a-theorem-is-worth-its-cost)) |
| 3 | answered | A pull request that changes the Lean project starts the Lean build once it is ready ([where the design stands](#where-the-design-stands)) |
| 4 | answered | A claim that misses one of the four tests gets generated cases instead, and the gap is recorded ([the rule](#the-rule)) |
| 5 | not applicable | Choosing a tool asks no person and no outside party |
| 6 | answered | A claim is never proved twice ([the rule](#the-rule)) |
| 7 | answered | A wrong statement proves cleanly, so a theorem is believed for its statement and nothing more ([what it costs](#what-it-costs)) |
| 8 | answered | The Lean build takes minutes and runs only when the Lean project changes ([what it costs](#what-it-costs)) |
| 9 | not applicable | A model and a proof are files in the repository. Nothing leaves it |
| 10 | not applicable | The rule gives one claim one tool and holds nothing that two could change at once |
| 11 | not applicable | The choice is one step, so there is no half of it to end |
| 12 | answered | The claim's shape decides the tool, by the same rule for everybody ([the rule](#the-rule)) |

## Open work

- Not built; owner F-master: the Lean build as a required check when the Lean project changes, and the `theorem` binding in the conditions check.
- Held for a person's go: moving the placement proof into the Lean project, and encoding the element metamodel in Lean.
