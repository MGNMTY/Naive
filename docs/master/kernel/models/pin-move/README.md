# Pin move model

Up: [the shared kernel](../../README.md)

A release moves an executable model's pin. The door moves it with no person when the whole history replays the same under the old and the new code and the release declares no new table version; every other move is a person's ([EE-518](../../../../decisions/EE-518.json)). Its design is in [releases and consumers](../../releases-and-consumers/README.md#moving-the-pin).

| File | Holds |
|---|---|
| [`PinMove.tla`](PinMove.tla) | The rules this model checks |
| `design.cfg` | Holds: QuietMoveChangesNothing and VersionWaitsForPerson, 200 distinct states |
| `nocheck.cfg` | Breaks `QuietMoveChangesNothing`: the door moves the pin though a line replays differently |
| `stalecheck.cfg` | Breaks `QuietMoveChangesNothing`: a line lands after the check, and the door moves on the old answer |
| `versioned.cfg` | Breaks `VersionWaitsForPerson`: the door moves the pin to a release that declares a new table version |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/kernel/models/pin-move design.cfg
```

The model covers recorded lines only. It does not say that a line not yet written would be judged the same by both.

## The code it is held to

- [Who moves the pin: the door, a person, or nobody until the check has read the last line](../../../../../packages/naive/src/platform/graph/compare-append.ts#L115-L119), the constants `CHECK`, `ATHEAD` and `UNVERSIONED`.
