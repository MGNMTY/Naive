# Connector key model

Up: [the shared kernel](../../README.md)

A connector key rotates with an overlap and is revoked from the time it was compromised; the thief's lines are marked, never deleted. Its design is in [the door](../../door-and-entry-classes/README.md#connector-keys).

| File | Holds |
|---|---|
| [`ConnectorKey.tla`](ConnectorKey.tla) | The rules this model checks |
| `design.cfg` | Holds: rotation never leaves a gap and every line a thief signed is marked once the key is revoked |
| `nooverlap.cfg` | Breaks `NoGap`: the old key retires before the successor is active |
| `nomark.cfg` | Breaks `ThiefMarked`: revocation stops new lines but leaves the thief's earlier lines unmarked |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/kernel/models/connector-key design.cfg
```

## The code it is held to

- [The door's connector keys](../../door-and-entry-classes/README.md#connector-keys) and [identity's key checks](../../../../../packages/naive/src/core/identity.ts#L105-L125), which hold person keys today.
