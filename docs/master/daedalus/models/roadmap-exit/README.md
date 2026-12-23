# roadmap-exit

Up: [the master design](../../../README.md)

The model of one phase of one product in the master roadmap ([D12](../../../D12-roadmap-state/README.md#the-master-roadmap), EE-418). Items finish and reopen, the evidence behind each exit row holds or regresses, the uses edges between items change, and an agent may propose a pin that a person signs. The constant `Bugs` names the guards a config leaves out. At the step bound the model stutters, so no config needs `-deadlock`.

| Config | Guard left out | Result |
|---|---|---|
| design.cfg | none | holds: `TypeOK`, `ExitHolds`, `RankFresh` and `PinSigned` in 7,810 distinct states (3 items, 2 exit rows, up to 6 steps) |
| no-exit-check.cfg | a phase reads done when its items are done, whatever its exit rows say | `ExitHolds` breaks in 3 steps: a, b and c finish, no exit evidence holds, the phase reads done |
| stored-rank.cfg | the order is stored and refreshed only when an item changes | `RankFresh` breaks in 1 step: a uses edge is added and the shown order keeps the old first place |
| unsigned-pin.cfg | a proposed pin applies before a person signs it | `PinSigned` breaks in 1 step: an agent proposes a pin and the item moves first |

The design answers each: the phase state reads the exit rows' evidence on every read, the order is derived from the uses edges on every read and never stored, and a pin counts only once its `agreed_by` names a person's message or an EE id.

Not modelled: several phases and products (each phase is read on its own, and a product's phases are ordered by number), and what each readiness level's evidence is (the exit evidence build defines it per level).

## Where the code holds each action

- `First` (the derived order) for views: [`rankViews` in packages/daedalus/scripts/claims.ts](../../../../../packages/daedalus/scripts/claims.ts#L369-L385) counts the views that depend on each view through the declared uses edges; [`roadmap-rank.ts`](../../../../../packages/daedalus/scripts/roadmap-rank.ts) ranks the items from it, and signed pins are not built.
- `PhaseDone` with exit rows: [the phase read in packages/daedalus/scripts/roadmap-state.ts](../../../../../packages/daedalus/scripts/roadmap-state.ts#L358) rolls up a phase's items and passes the result through `phaseRead` in [`roadmap-exit.ts`](../../../../../packages/daedalus/scripts/roadmap-exit.ts), so a phase whose items are done reads exit-unmet until every exit row names `met_by`.
