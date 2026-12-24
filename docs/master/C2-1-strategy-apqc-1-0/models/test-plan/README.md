# Test plan model

Up: [Bets and test plans](../../bets-and-test-plans.md)

One bet and two plans that may test it. The model asks whether the claim and the standard a plan was registered with stay what they were for as long as the plan counts, whether anything can be read before the standard is fixed, and whether two plans can replace each other.

| File | Holds |
|---|---|
| [`TestPlan.tla`](TestPlan.tla) | The rules `FixedAsRegistered`, `StandardFirst` and `NeverEachOther` |
| `design.cfg` | Holds in 7,447 distinct states |
| `proposed.cfg` | Breaks `FixedAsRegistered` in 5 states: a plan is registered against a bet that is only proposed, and the bet is reworded |
| `brought-back.cfg` | Breaks `FixedAsRegistered` in 8 states: the bet is withdrawn, brought back and reworded while its plan counts |
| `early.cfg` | Breaks `StandardFirst` in 3 states: a result is written into a draft, whose standard can still change |
| `loop.cfg` | Breaks `NeverEachOther` in 9 states: a plan is replaced by one that it replaced itself |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/C2-1-strategy-apqc-1-0/models/test-plan design.cfg
```

## The code it is held to

- [The guard a plan's registration asks](../../../../../packages/naive/src/engine/kinds/pre-registration.ts#L72-L75) is `bet = "registered"` in `Register`.
- [The guard a withdrawn bet asks before it comes back](../../../../../packages/naive/src/engine/kinds/bet.ts#L87-L90) is `BringBack`.
- [The fields fixed in each state of a plan](../../../../../packages/naive/src/engine/kinds/pre-registration.ts#L87-L87) are why `Rewrite` and `Observe` never share a state.
- [What may take a plan's place](../../../../../packages/naive/src/engine/kinds/replaced.ts#L10-L16) is `Supersede`.
