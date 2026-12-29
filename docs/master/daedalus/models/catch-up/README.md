# Catch-up model

The model of a rule no check follows any more ([EE-777](../../../../decisions/EE-777.json)). From 2026-12-21 to 2026-12-29 two pull requests that touched one topic had to answer each other in their text, and a gate held them until one did. The gate is gone. Of what the model names, only the topic two pull requests share is still read, for [the list of open work](../../../../../packages/daedalus/scripts/catch-up.ts#L93-L110).

The files stay because the pinned release of the kit ([`company/daedalus.json`](../../../../../company/daedalus.json)) runs its own copy of the case [`model-catch-up.json`](../../../../../packages/daedalus/corpus/cases/model-catch-up.json) against this repository, and that case reads this model. They can go once the pin names a release without the case.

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
