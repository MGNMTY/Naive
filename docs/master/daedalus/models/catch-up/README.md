# Catch-up model

The model of [the catch-up gate](../../../D11-build-readiness/gates-before-work.md#1-the-catch-up-gate): two pull requests that may come to touch one topic, each with a gate result computed on a push and kept until its next push. Nothing it models is built yet. The code the gate will join exists: [`readiness` in packages/daedalus/scripts/preflight.ts](../../../../../packages/daedalus/scripts/preflight.ts#L254-L275) derives a build's state from main and the pull request, and reads no other open pull request.

## Files

| File | Holds |
|---|---|
| [`CatchUp.tla`](CatchUp.tla) | The model: two overlapping pull requests never both merge unless one answered the other, or the later one's gate last ran with the earlier one on main (`NoBlindPair`) |
| `cu-design.cfg` | Holds in 154 distinct states, depth 8: the gate runs on every push and each answers every other |
| `cu-open-only.cfg` | Breaks `NoBlindPair` in 5 steps: the gate runs only when a pull request opens |
| `cu-newer-only.cfg` | Breaks `NoBlindPair` in 5 steps: only the later-opened pull request answers |

Run one config:

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/daedalus/models/catch-up cu-design.cfg
```

Not modelled: more than two pull requests, a pull request that stops touching a topic, the `after` and `replaces` waits, and branches with no pull request.
