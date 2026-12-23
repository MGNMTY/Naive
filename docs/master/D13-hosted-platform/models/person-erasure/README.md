# Person erasure model

Up: [keys, and erasing a person](../../keys-and-erasure.md)

One person is erased from one business. What the business holds about them sits in five kinds of place: under the person's own key (lines, folded records, files, run journals), in the lookups, in the search index, and in the accounts database's list of members. The host can crash at any step. The host's database and the accounts database can each be put back once to an earlier point, and the key store never is.

| File | Holds |
|---|---|
| [`PersonErasure.tla`](PersonErasure.tla) | Rules `KeyGoneIsExplained`, `DoneMeansGone`, `ErasureEnds` and `ListForgetsAgain` |
| `design.cfg` | Holds: all four rules, 9,828 distinct states |
| `keyfirst.cfg` | Breaks `KeyGoneIsExplained` in 2 states: the key is destroyed before the erasure line is stored outside the host, so a crash leaves unreadable records and no line that says why |
| `earlyreport.cfg` | Breaks `DoneMeansGone` in 4 states: the person is told as soon as the line is stored, while the lookups and the search index still hold them |
| `remembered.cfg` | Breaks `ErasureEnds`: a note says that an erasure is under way, the host is put back, the note is gone and nothing goes on |
| `nodeadline.cfg` | Breaks `ErasureEnds`: the search index fails to be cleaned again and again, its key stays, and the person is never told |
| `oneshot.cfg` | Breaks `ListForgetsAgain`: the accounts database is put back after the report, and the person is listed as a member for good |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/D13-hosted-platform/models/person-erasure design.cfg
```

A record that has to stay is copied before `DestroyKey`, and [KeptRecords.tla](../kept-records/KeptRecords.tla) covers what lets it stay or go.

Not modelled: two people erased at once, a key of an index that no row names any more, which [SearchIndex.tla](../../../kernel/models/search-index/SearchIndex.tla) covers (`keyleft.cfg`), and the minute in which a key store may still show an old value.

## The code it is held to

- [A part whose key is gone reads as erased, and the others are still proved](../../../../../packages/naive/src/platform/graph/payload-parts.ts#L26-L32), the action `DestroyKey`.
- [Nothing about a line leaves before the line is stored outside its host](../../../../../packages/kernel/src/ports/timeline.ts#L130), the action `Ship` and the constant `LINEFIRST`.

The erasure act, the keys of people and the steps after the line are not built.
