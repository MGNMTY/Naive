# A master record over application time

A master record is a lasting fact kept as one current record, which makes it the
one class of record that gets edited. [`check-record-obligations.ts`](../../../../../packages/naive/src/checks/README.md)
holds every master record type to owing dated versions, and this is the model of
what that means.

An edit must not destroy what the record said before. A founder revisiting the
problem statement at a phase gate needs to read what it said when the interviews
that shaped it were run, and a quarterly report whose figures rest on the version
that held in March must still find that version in June. So a write does not
overwrite. It closes the period the current version held and opens a new one from
the date of the write.

The time here is application time: the time the fact itself holds, not the time a
row was written. Postgres 18 enforces one fact holding one way on one date with
`primary key (business, id, during without overlaps)`. This model says what that
constraint has to mean, and the three sabotage configs are the three ways an
implementation gets it wrong.

A period is a day. Two writes on one day cannot each have one, so the day's last
value is the day's value: a second write on the same date replaces today's row and
touches no earlier one. That is the common case, not an edge, and the model has it
as `SameDay`.

![the chart](chart.mmd)

## What holds

| Invariant | What it says |
|---|---|
| `NoOverlap` | One fact never holds two ways on one date. This is what `without overlaps` enforces. |
| `OneCurrent` | One version has an open period, or none once the record is taken back. |
| `NoHoles` | Every date inside the record's life is covered by exactly one version, so an as-of read of any date finds what the record then said. After a take-back no period runs past today, so today is outside its life and is owed no version. |
| `ConfirmedWasReadable` | A version a person confirmed at a gate was readable on the date they confirmed it. |
| `PastKept` | What the record said on a date before today, it still says on that date after any act. |

## What breaks

| Config | The mistake it makes | What it breaks |
|---|---|---|
| `DatedMasterRecordOverwrite.cfg` | A write replaces the current version's value in place, which is what an ordinary `update` does. | `PastKept` |
| `DatedMasterRecordTwoOpen.cfg` | A write opens a new period without closing the old one. | `NoOverlap` and `OneCurrent` |
| `DatedMasterRecordGap.cfg` | The new period starts the day after the old one closes. | `NoHoles` |

## The bug path

`DatedMasterRecordOverwrite.cfg`, four states, which is the failure scenario the
runtime view uses:

1. Nothing is written yet; the business is on day 1.
2. The first version is written: one row, saying `a`, its period open from day 1.
3. A day passes. The business is on day 2 and the record still says `a`, including
   for day 1.
4. A second version is written as an in-place update: the one row now says `b`,
   its period still open from day 1. Day 1 said `a` a moment ago and says `b` now.
   Nothing was deleted and no constraint was broken, which is why this mistake
   survives a test suite that only reads the current value.

## What each action stands for

Every action is one part of the copy that fills a dated table, `datedCopyStatements`, which the trigger on `version`
runs for each version of a master record type.

| Action or rule | Code |
|---|---|
| Which records the model is about | [a record type whose class is master](../../../../../packages/naive/src/store/postgres/shape/all-tables.ts#L38), and no other |
| `Start` | [the version becomes a row whose period is open from the day of the write](../../../../../packages/naive/src/store/postgres/shape/table-from-schema.ts#L186-L187) |
| `Supersede` | [the open period closes on the day of the write](../../../../../packages/naive/src/store/postgres/shape/table-from-schema.ts#L183-L185), then the same insert opens the next from that day, so the close and the open use one value |
| `SameDay` | [an open row that started today is deleted before the insert](../../../../../packages/naive/src/store/postgres/shape/table-from-schema.ts#L181-L182), so the day's last value is the day's value |
| `Tick` | [the day is the version's own clock](../../../../../packages/naive/src/store/postgres/shape/table-from-schema.ts#L176), read once for each write |
| `NoOverlap` | [the key Postgres holds the table to](../../../../../packages/naive/src/store/postgres/shape/table-from-schema.ts#L112) |
| A version that arrives late | [a version older than the row changes nothing](../../../../../packages/naive/src/store/postgres/shape/table-from-schema.ts#L179-L180). The model has no such action, because its writes come in order |
| The whole table made again | [`datedRefillStatements` rebuilds every period from the history](../../../../../packages/naive/src/store/postgres/shape/table-from-schema.ts#L207-L213): the next version's day closes each period, and one day keeps its last version |
| `Confirm` | no code yet. Nothing records that a person looked at a version at a phase gate |
| `TakeBack` | no code yet. The copy has no step that closes the open period and opens no other |

## Run it

```
node packages/daedalus/scripts/tla.ts docs/master/B7-ownership-and-master-records/models/dated-master-record DatedMasterRecord.cfg
```

`holds` for `DatedMasterRecord.cfg`, `breaks` for the three sabotage configs.
