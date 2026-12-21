# vendor-fact

Up: [the master design](../../../README.md)

A lifecycle of [Aspects and the registry](../../aspects-and-registry/README.md).

The code it mirrors today: [the freshness states a record reads as, derived on read, in freshness.ts](../../../../../packages/naive/src/engine/freshness.ts#L61-L61). The model itself is not built in code.

[`VendorFact.tla`](VendorFact.tla). A fact about a vendor is written with a source and a date, and its freshness is derived from the clock and its fact kind's max age on every read.

| Config | Result |
|---|---|
| design.cfg | holds: `FreshMeansRecent` and `NeverRankedOnStale` (freshness derived on every read) |
| storedflag.cfg | breaks: a fresh flag set at check time and never aged. `FreshMeansRecent` breaks in 3 steps (checked, then the clock passes the max age, and the flag still says fresh), and `NeverRankedOnStale` breaks in 4 (a ranking then rests on it) |

Run with `node packages/daedalus/scripts/tla.ts docs/master/daedalus/models/vendor-fact <cfg>`, or `java -cp tla2tools.jar tlc2.TLC -config <cfg> VendorFact.tla` in this folder.
