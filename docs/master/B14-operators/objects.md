# B14 Operators: the objects

Up: [B14 Operators](README.md)

This is section 4 (The objects) of the earlier view, moved word for word out of [B14 Operators](README.md#4-white-box) to keep the view README under the 32 KB budget.

Every operator object is a node kind with a statechart, or a read derived on demand.

| Node kind | Layer | States |
|---|---|---|
| role | 1, or 2 for a business's own role | proposed, temporary, durable, retired |
| role configuration (today's `permission` kind) | 2 | drafted, active, widening, superseded |
| holding | 2 | proposed, held, suspended, ended; an expiry timer ends it |
| person pointer | 2 | invited, joined, suspended, removed, moved only by acts through the door |
| decision ([B6](../B6-decisions/README.md)) | 2 | B6's lifecycle, with the role it is addressed to |

**A digital worker is a holding** (Torian's yes, 14:49Z). A holding's holder is a person pointer or a worker. A worker's sponsor, deployer, expiry, budget, schedule, instructions and model adapter are fields of its holding. So every actor has one lifecycle and one place for its limits, and today's separate worker kind folds into holding.

Derived reads, never stored: a role's **decision inbox** (open decisions addressed to it), the **org chart** (holdings drawn as a tree, workers marked as agents), and the **operator proposals** of section 6.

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
