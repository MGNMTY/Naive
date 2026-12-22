# unity

Up: [the master design](../../../README.md)

The model of how a system's unity is read off the graph ([The architecture standard](../../architecture-standard/README.md), EE-493). One system with two parts, and eight facts the graph holds about them: whether a node contains both parts, which parts a derived node reads, which parts are wholes themselves, whether a part's own derivations read the other, whether one owner holds both, whether a shared purpose node exists, whether it has authority over the parts, and whether the parts use each other. Any fact may flip at any step, and a person may sign or withdraw a goal.

| Config | Result |
|---|---|
| design.cfg | holds: `ExactlyOne` and `Truthful` in 8,192 distinct states. Every combination of the facts gives exactly one class, and the description, generated from the facts, always matches them |
| declared.cfg | breaks `Truthful` in 1 step: a node comes to contain the parts, the hand-written class still says fragments, and the description lies |
| goalwrites.cfg | breaks `Truthful`: a person signs a goal, the goal is shown as the description, and the description says what the system should become instead of what it is |

So the class is derived and never stored, and a goal is a separate signed record whose difference from the class is a gap on the roadmap. Today no code classifies a system: the nearest is [the architecture graph's `contains` and `realizes` edges](../../../../../packages/daedalus/src/graph.ts#L26-L41), which the classifier reads.

Run with `java -cp tla2tools.jar tlc2.TLC -config <cfg> Unity.tla`, or `node packages/daedalus/scripts/tla.ts docs/master/daedalus/models/unity <cfg>`.
