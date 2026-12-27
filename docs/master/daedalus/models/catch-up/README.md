# Catch-up model

The model of [the catch-up gate](../../../D11-build-readiness/gates-before-work.md#1-the-catch-up-gate): two pull requests that may come to touch one topic, each with a gate result computed on a push and kept until its next push. The gate it models is built: [`gateOf` in packages/daedalus/scripts/catch-up.ts](../../../../../packages/daedalus/scripts/catch-up.ts#L183-L200) holds two overlapping pull requests until one of them has a line for the other, whichever opened first (the bug path of `cu-newer-only.cfg`), and the preflight workflow runs it on every push and body edit (the bug path of `cu-open-only.cfg`). [`catch-up-gate-test.ts`](../../../../../packages/daedalus/scripts/catch-up-gate-test.ts) holds both bug paths as cases the gate refuses, and [`catch-up-either-test.ts`](../../../../../packages/daedalus/scripts/catch-up-either-test.ts) holds the one line that serves both (EE-629).

## Files

| File | Holds |
|---|---|
| [`CatchUp.tla`](CatchUp.tla) | The model: two overlapping pull requests never both merge unless one answered the other, or the later one's gate last ran with the earlier one on main (`NoBlindPair`) |
| `cu-design.cfg` | Holds in 154 distinct states, depth 8: the gate runs on every push, and both are held until one has answered the other |
| `cu-open-only.cfg` | Breaks `NoBlindPair` in 5 steps: the gate runs only when a pull request opens |
| `cu-newer-only.cfg` | Breaks `NoBlindPair` in 5 steps: only the later-opened pull request is asked |

Run one config:

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/daedalus/models/catch-up cu-design.cfg
```

Not modelled: more than two pull requests, a pull request that stops touching a topic, the `after` and `replaces` waits, and branches with no pull request.
