# extension

Up: [the master design](../../../README.md)

The model of one box's install of one extension ([A5 section 6](../../../A5-sdks-and-variation-points/README.md#6-the-extension-sdk)). The kinds an extension carries are registered with the same registry the core kinds use, [`register` in registry.ts](../../../../../packages/naive/src/platform/graph/registry.ts#L12-L17).

| Config | Result |
|---|---|
| design.cfg | holds: `Safe` in 16 distinct states |
| nomigrate.cfg | breaks in 5 steps: an upgrade drops a state with no migration, and the node sits in a state its kind no longer knows |
| nogate.cfg | breaks in 1 step: the door admits an event of the kind while the box has the extension off |

Run with `java -cp tla2tools.jar tlc2.TLC -config <cfg> Extension.tla`.
