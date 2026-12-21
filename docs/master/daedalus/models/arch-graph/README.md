# arch-graph

Up: [the master design](../../../README.md)

The model of the architecture graph's placement check ([D14](../../../D14-the-build-method-in-effect/README.md)). The hand-kept list it shows to be unsafe is today's layer map, read by [`parseLayers` in layer-rules.ts](../../../../../packages/daedalus/scripts/layer-rules.ts#L41-L47): it sees only the paths it lists.

| Config | Result |
|---|---|
| design.cfg | holds: `Truthful` in 54 distinct states, with the check walking every folder on main |
| registry.cfg | breaks in 2 steps: a folder is created, the list is not updated, and the check passes while the folder is an orphan |

Run with `java -cp tla2tools.jar tlc2.TLC -config <cfg> ArchGraph.tla`.
