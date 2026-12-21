# driven-port

Up: [the master design](../../../README.md)

The model of a physical realization driven port, its vendor-registry adapters and its make-vs-buy gap rule ([physical realization ports](../../physical-realization-ports/README.md), [EE-373](../../../../decisions/EE-373.json), [EE-423](../../../../decisions/EE-423.json)). Every driven port is designed from its open standard before any adapter exists; an adapter lives in vendor registry data (never hardcoded in code) and is built only when a real user needs it; building a tool ourselves requires a recorded gap and a person's decision. At the step bound the model stutters, so no config needs `-deadlock`.

| Config | Guard left out | Result |
|---|---|---|
| design.cfg | none | holds: `TypeOK`, `AdapterNeedsPortAndUser`, `CodeNamesNoVendor` and `SelfBuildRequiresGapAndPerson` |
| adapterwithoutuser.cfg | adapter requires a real user need | breaks: `AdapterNeedsPortAndUser` fails when an adapter is built speculatively with no user |
| vendorincode.cfg | code names no vendor | breaks: `CodeNamesNoVendor` fails when a vendor product is hardcoded instead of loaded from registry data |
| buildwithoutgap.cfg | self-build requires a recorded gap and a person's decision | breaks: `SelfBuildRequiresGapAndPerson` fails when Daedalus builds a tool without a recorded gap and person sign-off |

The code it mirrors today: [the `decide` move of the decision kind in `decision.ts`](../../../../../packages/naive/src/engine/kinds/decision.ts#L86-L86) enforces that a person records the make-vs-buy determination after code ranks the options.
