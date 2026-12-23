# Search index model

Up: [the shared kernel](../../README.md)

The search index of one executable model: two records, the passages cut from them, the vectors a model outside sends back late, the generations of the index and their keys. Record 1 is about a person who can be erased. Record 2 may be read by the owner only. The host's database can be saved, and put back once. The design is [search by meaning and by words](../../projections-and-reads/search.md).

| File | Holds |
|---|---|
| [`SearchIndex.tla`](SearchIndex.tla) | Rules `NoErasedText`, `ShownAsItIs`, `OwnAccess`, `ErasedIsUnreadable`, `SameModel`, `ReadyIsWhole` and `ErasureEnds` |
| `design.cfg` | Holds: all seven rules, 691,490 distinct states |
| `noreread.cfg` | Breaks `NoErasedText` in 5 states: a hit is shown from the index, and a search returns an erased person's text |
| `noaccess.cfg` | Breaks `OwnAccess` in 4 states: a helper is shown the owner's record |
| `keepkey.cfg` | Breaks `ErasedIsUnreadable` in 5 states: the old generation's key is kept after the cleaned copy takes over |
| `latewrite.cfg` | Breaks `ErasedIsUnreadable` in 5 states: a vector comes back after the erasure and is written |
| `rebuildkept.cfg` | Breaks `ErasedIsUnreadable` in 6 states: a rebuild goes on through an erasure with the person's passage in it |
| `forgeterase.cfg` | Breaks `ErasedIsUnreadable` in 6 states: a host put back to before the erasure does not clean the index again |
| `keyleft.cfg` | Breaks `ErasedIsUnreadable` in 8 states: the key of a generation the host forgot is never deleted |
| `mixedmodels.cfg` | Breaks `SameModel` in 5 states: a question read by the new model is compared with the old model's vectors |
| `swapearly.cfg` | Breaks `ReadyIsWhole` in 5 states: a new generation serves before every record is in it |
| `nodeadline.cfg` | Breaks `ErasureEnds` in 12 states: the cleaned copy fails again and again, and the old key stays |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/kernel/models/search-index design.cfg
```

Not modelled: the order of the hits, words beside meaning, a consent that is taken back, a second erasure, a second put-back, the rebuild that starts again after an erasure, and a key store that answers with an old value. That records and their erasure come back whole when a host is put back is taken from [models/store-box](../store-box/StoreBox.tla).

## The code it is held to

- [Who may see a remembered thing](../../../../../packages/naive/src/engine/memory-search.ts#L122-L126), the action `Search` with `READERACCESS`. It is today's search by words.

The index, its generations, its keys and the erasure of a person are not built.
