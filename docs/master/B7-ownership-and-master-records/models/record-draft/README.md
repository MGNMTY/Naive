# Record in draft model

The model of [a record in draft](../../record-draft.md): one record with two required fields, the people and agents who write it, a program that reads it, and an upload of the folder it sits in. The validator, the folder checker and the rule that refuses an incomplete record leaving draft are built. The program's read, the door that takes an incomplete draft and the upload are [open builds](../../record-draft.md#13-open-builds-in-order).

## Files

| File | Holds |
|---|---|
| [`RecordDraft.tla`](RecordDraft.tla) | The model: a live record is complete (`LiveIsComplete`), a program reads live records only (`ReadIsLive`), and a person accepted what is live (`LiveIsAccepted`) |
| [`view.mjs`](view.mjs) | How the chart on the page groups the states |
| `rd-design.cfg` | Holds in 42 distinct states, depth 12 |
| `rd-noguard.cfg` | Breaks `LiveIsComplete` in 3 steps: a record leaves draft with a field missing |
| `rd-early.cfg` | Breaks `LiveIsComplete` in 6 steps: completeness is checked when the form opens and not when the act lands |
| `rd-silent.cfg` | Breaks `LiveIsComplete` in 6 steps: a write empties a field of a live record |
| `rd-replay.cfg` | Breaks `LiveIsComplete` in 2 steps: an upload enters a draft as live |
| `rd-anyread.cfg` | Breaks `ReadIsLive` in 2 steps: a program reads a draft |
| `rd-agent.cfg` | Breaks `LiveIsAccepted` in 4 steps: an agent accepts a person's record |

## What each action stands for

| Action | Code |
|---|---|
| `SomeoneDrafts`, `SomeoneFillsAField`, `SomeoneEmptiesAField` | [a record in draft may lack fields and is listed](../../../../../packages/naive/src/engine/record-draft.ts#L40-L44) |
| `PersonAccepts` with `COMPLETE_GUARD` and `CHECK_AT_LAND` | [an incomplete record may not leave draft](../../../../../packages/naive/src/engine/record-draft.ts#L51-L54), asked [when the write lands](../../../../../packages/naive/src/router/router.ts#L775-L780) |
| `AgentAccepts`, which `PERSON_ONLY` removes | [the kind's own table, at the door](../../../../../packages/naive/src/router/router.ts#L845-L848) |
| `ProgramReads`, which `LIVE_ONLY` holds to live records | [a record in draft does not count for a reader](../../../../../packages/naive/src/engine/record-draft.ts#L76-L84), asked by [the prerequisite lock](../../../../../packages/naive/src/engine/prerequisites.ts#L293-L303) and by [a program's reads](../../../../../packages/naive/src/engine/program/run.ts#L124-L137) |
| `FounderUploads` | no code yet |

Run one config:

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/B7-ownership-and-master-records/models/record-draft rd-design.cfg
```

Not modelled: fields a schema requires only when another field has a value, the raw idea a draft came from, more than one record, and a schema that changes while a record is in draft.
