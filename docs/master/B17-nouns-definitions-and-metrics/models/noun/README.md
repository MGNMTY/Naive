# noun

Up: [the master design](../../../README.md)

The model of the noun node kind of [the Nouns view](../../README.md) (section 6b, EE-404). Three nouns. A noun's state is derived from which decision ids sit on it, never stored.

Today the code reads only one state. [The gate refuses a retired type noun](../../../../../packages/naive/src/terms/ontology-gate.ts#L293-L293) and [a retired term](../../../../../packages/naive/src/terms/ontology-gate.ts#L298-L298), and passes every other status. The term engine [writes every term as proposed](../../../../../packages/naive/src/terms/admit.ts#L63-L63). todaygate.cfg is that behaviour: code may cite a proposed noun.

| Config | Rule | Result |
|---|---|---|
| design.cfg | all five, and no deadlock | holds, 1,607 distinct states |
| todaygate.cfg | `CodeUsesAdmitted` | breaks in 2 steps: proposed, cited in code |
| agentadmits.cfg | `OnlyPersonAdmits` | breaks in 3 steps |
| noengine.cfg | `AdmittedPassedEngine` | breaks in 2 steps |
| retirekeepsuses.cfg | `CodeUsesAdmitted`, `DesignUsesLive` | break in 8 steps: a cited noun retires and the code still names it |
| norepoint.cfg | `ReplacementLive` | breaks in 11 steps: a retires onto b, b retires onto c, a points at a retired noun |
| reopencited.cfg | `CodeUsesAdmitted`, `ReplacementLive` | break in 5 and 8 steps: an admission reopened while cited or while a retired noun points to it |

Run with `node packages/daedalus/scripts/tla.ts docs/master/B17-nouns-definitions-and-metrics/models/noun <cfg>`, or with pstack's statechart skill and `view.mjs` for the chart ([chart.mmd](./chart.mmd), two nouns). Checked with TLC 1.7.4 on 2026-12-17.
