# B14 Adding operators, compensating controls, and template derivation

Up: [B14 Operators](README.md)

This section moved word for word out of [B14 Operators](README.md#4-white-box) to keep the view README under the 32 KB budget.

### Adding operators, compensating controls, and template derivation

**Operators are added only when a need shows up or a projection calls for one** (Torian, 14:47Z). There is no upfront set of roles per business. Code proposes "you may need a CFO" from four detectors, and a person appoints:

| Detector | Fires when |
|---|---|
| decision load | the decisions climbing to the CEO for one role's scope pass a line the business sets |
| separation conflict | one holder would hold two duties that COSO separates, and a second person is available |
| task kind | a process needs a worker the business does not have yet |
| projection | the business's own plan or phase projects a need (a hire, a raise, a regulated activity) |

Until then, everything in that role's scope goes to the CEO (rule 5).

**Separation of duties for a solo founder works through compensating controls** (COSO). Separation cannot hold while one person holds every duty, so the conflict is recorded, not waived, and a detective control applies: a delay before the act takes effect, a worker reviewer that flags but never decides, or an outside reviewer. When a second person joins, the separation conflict detector proposes the split.

**An operator template is a role definition scoped to level 0 or one level 1 function.** It is not a second kind: a CFO is Finance's accountable role and a CEO is level 0's. Templates are derived on the Naive platform by rules from the element modules, which are the same for every business:

1. **Decision classes.** Every step whose operation is `decide` ([B4](../B4-output-types-and-derivation/README.md), [B6](../B6-decisions/README.md)) is one decision class. Decision is not an output type, so the classes come from decide steps.
2. **Accountability points.** Level 0 and each of the 13 functions get one accountable template.
3. **Split or merge by rule.** Separation of duties, coupling (decisions that feed each other stay together) and load.
4. **Configuration.** A template's decision rights are the decision classes in its scope. Its default limits are the controls on those elements. What it may delegate to workers is everything in scope that is not person-only.

Analogs (O*NET, ESCO, APQC's role mapping, real org charts) check the derivation and never source it. A disagreement becomes a question for a person. The derived templates wait until the 13 function passes are done (Torian, 12:08Z), because the decision classes are complete only then.

### Holding statechart

```mermaid
stateDiagram-v2
  [*] --> proposed: code proposes on a need, or Human capital proposes
  proposed --> held: a person signs the appointment
  held --> suspended: suspend act (carries to its delegates)
  suspended --> held: resume act
  held --> ended: end act or the expiry timer (carries to its delegates)
  suspended --> ended: end act
  proposed --> ended: dropped
  ended --> [*]
```
