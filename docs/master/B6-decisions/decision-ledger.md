# Decisions: only standing decisions, and our own ledger on the decision kind

Companion to [the Decisions view](README.md). Torian agreed the rule on 2026-12-15 at 06:20Z: only standing decisions are in the current state, and our company's own ledger of EE decisions runs on Effect and on the same decision kind a business uses. The change to the kind below is designed and model-checked outside the repository. It is not in [the decision contract](kinds/decision.json) yet.

## The rule

A decision is standing while it is open, deferred or decided. The current state holds only standing decisions. Superseded and withdrawn decisions leave the current state and stay on the timeline.

| Whose decisions | Current state | Timeline |
|---|---|---|
| A business's | its records | its timeline |
| Our company's EE ledger, in the repository | the main branch | git history |

## The change to the decision kind

```mermaid
stateDiagram-v2
  [*] --> open: propose
  open --> deferred: defer (person)
  deferred --> open: resume (person)
  open --> decided: decide (person)
  deferred --> decided: decide (person)
  decided --> open: reopen (person, override past Validation)
  open --> withdrawn: withdraw (person)
  deferred --> withdrawn: withdraw (person)
  decided --> superseded: a person decides a successor that names it
  withdrawn --> [*]
  superseded --> [*]
```

The new state is `superseded`. It is absorbing, as `withdrawn` is. Nothing fires it by itself: it moves only inside the act that decides the successor. That one act carries the successor's id, the ids it supersedes, and for each one the commit that holds its last text. An agent's decide is held as a draft, as today, so an agent can never supersede anything.

## Runtime view: a person supersedes one decision with another

The ids below are placeholders: EE-A is a decided decision, and EE-B is its successor.

1. Trigger: Torian answers a decision card in a thread, outside the box.
2. The harness relays his answer, and the router takes it as his signed act (the Naive platform, the one door).
3. The decision kind admits the act: EE-B open to decided, EE-A decided to superseded. Both move in one transition.
4. The Effect program writes the successor's file, with `supersedes: [{ id: "EE-A", commit: <sha> }]`, and deletes the predecessor's file, in one commit and one pull request.
5. The check confirms three things: no superseded or withdrawn record is on main, every cited predecessor resolves to a commit that holds it, and no decided record sits beside one it names.
6. End state: main shows EE-B only. Git history reads EE-A back at the cited commit.

```mermaid
sequenceDiagram
  box Outside
    participant P as Torian
  end
  box Hosted Naive platform
    participant D as Door (router)
    participant K as Decision kind
  end
  box Repository
    participant M as main
    participant C as Check
  end
  P->>D: answers the card (signed act)
  D->>K: decide EE-B, superseding EE-A
  Note over K: EE-B open to decided, EE-A decided to superseded, one transition
  K->>M: one commit: write EE-B with supersedes, delete EE-A
  C->>M: only standing on main, predecessor resolves, none beside its successor
  alt supersede left as a later act (the split bug path)
    K->>M: EE-B decided and merged, EE-A still decided
    Note over M: main holds both, and a reader takes EE-A as standing
    C-->>M: refused: supersede exists only inside the successor's decide
  end
```

Failure path: this is the model's bug path for the split config, which was the practice before the rule. EE-B is decided and merged, and flipping EE-A is left for a later hand edit. Between the two, main holds both.

## Model check

The model `Ledger.tla` covers three decisions with the invariants `OnlyStandingOnMain`, `NoSupersededBeside` and `Recoverable`. It was run on 2026-12-15 and is not in the repository; bringing it in beside the view's other models is part of the open build.

| Config | Change | Result |
|---|---|---|
| atomic | the design | no error, 90,001 states |
| split | supersede as a later act | `NoSupersededBeside` fails in 6 steps |
| nolog | delete without the act on the timeline | `Recoverable` fails in 5 steps |

## What exists today

- [decisions-unsettled.ts](../../../packages/daedalus/scripts/decisions-unsettled.ts) holds the decisions on main that are not in force to a list that may only shrink. It listed 46 on 2026-12-21.
- The decision kind has no `superseded` state, and a superseding decision does not carry the predecessor's commit.
- The ledger is written by a script, not by an Effect program through the router.
- The decision schema's sentence "Entries are appended, never rewritten" is to change to: the timeline is appended and never rewritten, and the current state holds only what stands.

## Conditions

Each condition this page states, with its test ([the conditions rule](../daedalus/architecture-standard/conditions.md)).

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| DL-1 | If a decision is on main, then it is standing; one that is not is on the list that may only shrink. | code predicate | [decisions-unsettled.ts](../../../packages/daedalus/scripts/decisions-unsettled.ts) `problems` |
| DL-2 | If a decision is superseded, then it moved inside the act that decided its successor, and a person made that act. | model invariant | `none: not built` |
| DL-3 | If a decision names a predecessor, then the commit it cites holds the predecessor's text. | code predicate | `none: not built` |
| DL-4 | If a decided decision names a predecessor, then the predecessor's file is not on main beside it. | model invariant | `none: not built` |
| DL-5 | If a decision's file is deleted from main, then the act that removed it is on the timeline. | model invariant | `none: not built` |
