# Store box model

Up: [the shared kernel](../../README.md)

One hosted executable model and the program runs that write to it. Its timeline is in a Durable Object's own database, each line is shipped outside the object, and a run sends an act until it is told the act landed. The object can crash at any step, and its database can be put back once to any earlier point. Its design is in [the timeline](../../timeline/README.md#how-a-line-is-shipped-and-taken-back), [hosts and executable models](../../hosts-and-boxes/README.md#a-run-saves-its-signed-act-before-it-sends-it) and [projections and reads](../../projections-and-reads/README.md#the-records-service).

| File | Holds |
|---|---|
| [`StoreBox.tla`](StoreBox.tla) | Rules `SeenIsKept`, `OneHistory`, `RetryIsAnswered`, `Once`, `FileIsThere` and `ToldIsStored` |
| `design.cfg` | Holds: the first five rules, 2,960 distinct states, two acts and three tries each. A write to R2 lands at once or not at all |
| `late.cfg` | Holds: every rule but `OneHistory`, 11,626 distinct states. One write to R2 may land long after the object gave up on it |
| `sealeach.cfg` | Breaks `RetryIsAnswered` in 6 states: a run builds its act again after a crash, and a landed act is refused |
| `nowakecheck.cfg` | Breaks `OneHistory` in 7 states: an object put back to an earlier point serves without the lines it shipped |
| `readhead.cfg` | Breaks `SeenIsKept` in 7 states: a reader outside was shown a line that is then gone |
| `filelast.cfg` | Breaks `FileIsThere` in 3 states: a line names a file that was never stored |
| `overwrites.cfg` | Breaks `ToldIsStored` in 13 states: the late write replaces a line that a sender was told about |
| `nocompare.cfg` | Breaks `ToldIsStored` in 12 states: the object finds a line at its sequence, takes it for its own, and tells a sender about a line that is stored nowhere |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/kernel/models/store-box design.cfg
```

In `late.cfg` an object that was put back can write a new line at a sequence, and the late write then stores another line there. So `OneHistory` fails for the moment between that and the next look outside, when the object stops and a person is called. `ToldIsStored` is why that is safe: nobody was told either line.

Not modelled: the cache of folded records, which [Cache.tla](../../../A1-the-box-and-its-zones/models/graph-propagation/Cache.tla) covers, and a second roll-back.

## The code it is held to

- [Nothing about a line leaves before the line is shipped](../../../../../packages/kernel/src/ports/timeline.ts#L130), the constant `READSHIPPED` and the action `Receipt`.
- [Shipped lines are taken back in order, and a gap is refused](../../../../../packages/kernel/src/ports/timeline.ts#L134-L140), the action `Wake`.

[The kernel's README](../../../../../packages/kernel/README.md) says what is built of shipping, the check on waking and files by hash. The run's saved act is not built.
