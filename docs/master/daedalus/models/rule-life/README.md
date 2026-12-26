# rule-life

Up: [the master design](../../../README.md)

The lifecycle of one rule of [Daedalus's rule registry](../../rule-registry/README.md) (EE-392, EE-429 to EE-436). A rule is written in a branch, claims an id, merges into the registry as advisory, registered or required, may be promoted or demoted by a person, and may be retired. Its state is derived on every read from the registry, the suite's steps, the required status checks and the corpus, and is never stored. Five constants switch one design rule off each, one per bug config. At the step bound the model stutters through `Done`, so no config needs `-deadlock`.

| Config | Guard left out | Result |
|---|---|---|
| design.cfg | none | holds: `TypeOK`, `RequiredIsCanaried`, `AdvisoryNeverBlocks`, `OneIdPerRule`, `RetiredNeverRuns`, `RequiredIsRegistered`, `AdvisoryOrRequired` and `RequiredIsWired` over the complete graph, 2,927 distinct states of 13,549 generated, depth 11, 0 left on the queue |
| nocanary.cfg | a rule may become required before the corpus covers it | `RequiredIsCanaried` breaks in 3 steps: a rule claims an id and merges as required with no known-bad case |
| advisoryblocks.cfg | an advisory rule may refuse a pull request | `AdvisoryNeverBlocks` breaks in 4 steps: a rule lands advisory, is wired, and refuses |
| blindtoprs.cfg | a claim sees only the ids on main | `OneIdPerRule` breaks in 5 steps: two branches each claim id 1 while nothing is on main, and both merge |
| unwired.cfg | an entry may land without the suite step that runs it | `RequiredIsWired` breaks in 5 steps: a rule merges as required and no step runs it |
| reuseid.cfg | a retired rule's id may be handed on | `OneIdPerRule` breaks in 6 steps: a rule is retired and its id is claimed again |

The design answers each: the promotion gate reads the corpus, an advisory rule's findings are findings and never a failure, a claim avoids the ids on main and the ids every other open pull request claims, a registry entry lands with its suite step, and an id is permanent whatever happens to the rule.

## Run it

```sh
cd docs/master/daedalus/models/rule-life
java -cp ~/.cache/naive/tla2tools-1.7.4.jar tlc2.TLC -config design.cfg -workers 4 RuleLife.tla
```

[`packages/daedalus/scripts/tla.ts`](../../../../../packages/daedalus/scripts/tla.ts) runs the same configs from the pinned jar, and the canary cases in [`packages/daedalus/corpus/cases/model-rule-life.json`](../../../../../packages/daedalus/corpus/cases/model-rule-life.json) replay all six on every pull request. Measured on 2026-12-18 with four workers; a breaking config's counts are the states explored before TLC stopped at the first violation, so they move with the worker count, while `design.cfg`, which explores the complete graph, does not.

## The eight rules

| Rule | In words |
|---|---|
| `TypeOK` | every variable keeps its type |
| `RequiredIsCanaried` | no rule refuses a pull request before the corpus holds a known-good and a known-bad case for it |
| `AdvisoryNeverBlocks` | an advisory rule reports and never fails a build |
| `OneIdPerRule` | two rules never share an id, and a retired rule's id is never handed on |
| `RetiredNeverRuns` | a retired rule runs nowhere |
| `RequiredIsRegistered` | a rule refuses a build only while the registry holds it |
| `AdvisoryOrRequired` | a rule either reports or refuses, never both |
| `RequiredIsWired` | a rule that refuses a build is one a step of the suite actually runs |

## Where the code holds each action

- `State(r)`, the derived state: [`checkState` in packages/daedalus/src/kinds.ts](../../../../../packages/daedalus/src/kinds.ts#L114-L118) derives four of the six states from the same facts today, in the same order; `advisory` and `retired` are not built.
- `RequireCanary`, the promotion gate: [`CheckId` in packages/daedalus/src/testing/case.ts](../../../../../packages/daedalus/src/testing/case.ts#L8-L9) gives a rule the id the corpus and the health run key their cases by; the gate that reads the corpus before a promotion is not built.

## What the model leaves out, and why

- **Pinning and the upgrade pull request.** [models/inherit](../inherit/README.md) already proves under EE-371 that a consumer's main stays green when a release adds a rule, and that only an upgrade pull request grows a shrink-only list. This model does not repeat that and has no `pin` variable.
- **The `failing` state.** A run's result is an observation of a rule, not a move of it, so the model carries `Refuse` and leaves `failing` to the node kind.
- **More than two rules.** `MaxR = 2`. An id collision needs two rules and nothing in the design counts past two.
- **A rule's findings.** The model treats a rule as one thing. Whether one check file holds 1 rule or 23 is the registry's shape (EE-432), not its lifecycle.
