# Kept records model

Up: [what stays when a person is erased](../../what-stays.md)

One record about a person who is being erased. A connected vendor may hold the same record, and a person or a vendor may have entered how long it must be kept. The model checks that the record goes only for a reason that holds, that what stays can still be opened, and that the person is told the truth. The connection can fail and end, the host can crash at any step, and it can be put back once.

| File | Holds |
|---|---|
| [`KeptRecords.tla`](KeptRecords.tla) | Rules `NeverGuessed`, `NothingLost`, `GoneIsExplained`, `ToldTheTruth`, `StaysOut`, `FirstKeyGoes`, `PeriodEnds`, `EndIsTold` and `MoveIsTold` |
| `design.cfg` | Holds: all nine rules, 36,900 distinct states |
| `oldanswer.cfg` | Breaks `NeverGuessed` in 4 states: the vendor is silent, an answer from before the erasure is used, and the vendor no longer holds the record |
| `unsetisnone.cfg` | Breaks `NeverGuessed` in 4 states: nobody entered a period, and that is taken for "need not be kept" |
| `copylast.cfg` | Breaks `NothingLost` in 6 states: the person's key is destroyed before the copy is stored, and a record that had to stay cannot be opened |
| `waits.cfg` | Breaks `FirstKeyGoes`: the connection ends before the vendor answers, and nothing about the person is ever erased |
| `fixedend.cfg` | Breaks `NeverGuessed` in 11 states: a person makes the period longer, and the record goes on the day that was noted at the erasure |
| `noted.cfg` | Breaks `PeriodEnds`: the end is a note on the host, the host is put back, and the record stays for good |
| `keyfirst.cfg` | Breaks `GoneIsExplained` in 7 states: the second key is destroyed before the line that lets the record go is stored outside the host |
| `saysgone.cfg` | Breaks `ToldTheTruth` in 8 states: the person is told that everything is gone while a record stays |
| `unmarked.cfg` | Breaks `StaysOut` in 4 states: the next import from the vendor brings the person back |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/D13-hosted-platform/models/kept-records design.cfg
```

Not modelled: two records or two vendors at once, a legal hold that is placed after the erasure, a person who begins to deal with the business again, and the other stores, which [PersonErasure.tla](../person-erasure/PersonErasure.tla) covers.

## The code it is held to

- [A part whose key is gone reads as erased, and the others are still proved](../../../../../packages/naive/src/platform/graph/payload-parts.ts#L26-L32), the actions `DestroyFirst` and `DestroySecond`.
- [Nothing about a line leaves before the line is stored outside its host](../../../../../packages/kernel/src/ports/timeline.ts#L130), the action `Ship`.

The keys of people, the keeping periods, the question to a vendor and the copy under a second key are not built.
