# Revisiting a master record at a phase gate

A business locks a record in during a phase and looks at it again at the next one.
Discovery is where the content moves most; the later phases are where more rests on
it, which is why the review gets stricter rather than lighter as the business grows.

At a gate the record is presented and the founder does one of three things:

- **confirm**: looked at it, still true. No new version.
- **supersede**: a new version, holding from today ([the dated master record](../../../B7-ownership-and-master-records/models/dated-master-record/README.md)).
- **skip**: chose not to look now.

All three are recorded. Recording a skip is the point: silence cannot be told from
neglect, so a business that never touches its business plan ends with a clean record
of deciding that five times, not five blanks. What is optional stays optional, and a
skip never refuses the phase change.

![the chart](chart.mmd)

## What holds

| Invariant | What it says |
|---|---|
| `EveryPhaseLeftIsAnswered` | A phase the business has left has an answer on the record: confirmed, superseded or skipped, never nothing. |
| `NotStuckOnASkip` | A skipped record never blocks the move to the next phase. |
| `ConfirmRecordsWhatWasOpen` | A confirm names the version the founder had open, never a later one a run wrote while they were reading. |

## What breaks

| Config | The mistake it makes | What it breaks |
|---|---|---|
| `GateRevisitSilence.cfg` | A phase may be left with nothing recorded. | `EveryPhaseLeftIsAnswered` |
| `GateRevisitStaleConfirm.cfg` | A confirm records whatever is current rather than what was shown. | `ConfirmRecordsWhatWasOpen` |
| `GateRevisitBlocking.cfg` | A skip refuses the phase change. | `NotStuckOnASkip` |

## The bug path

`GateRevisitStaleConfirm.cfg`, four states, and it is the failure scenario the runtime
view uses because it is the one a real founder meets:

1. Nothing recorded; the record is at version 1.
2. The gate presents it. The founder is reading version 1.
3. A run writes the record while they read. It is now at version 2.
4. The founder presses confirm. The business records that they confirmed version 2,
   which is words they never saw.

Nothing failed and nothing was lost. The business simply now holds a false record of
what a person agreed to, which is why the gate carries the version it showed and the
confirm is about that version.

## What each action stands for

This model is a design only. No action of the revisit has code, so each pin below is on the code that stands today
where the action would act, and each row says what is missing.

| Action | Code |
|---|---|
| `Present` | no code yet. Today [the gate scores each item from its record](../../../../../packages/naive/src/engine/phase-gate.ts#L279-L291) and puts no record in front of a person. The records a gate reads are its items in [the gate policies](../../../../../packages/naive/src/phases/gate-policies.json#L9-L14) |
| `WrittenMeanwhile` | any write of the record through the door while the founder reads. The gate keeps no version it showed, so nothing compares one with the write |
| `Confirm`, `Skip` | no code yet. Nothing records an answer |
| `Supersede` | the write is [the dated master record](../../../B7-ownership-and-master-records/models/dated-master-record/README.md)'s own. Recording it as the answer to a revisit has no code yet |
| `NextPhase` | [an advance of one phase passes the `gate` guard](../../../../../packages/naive/src/engine/kinds/phase.ts#L90), which [holds when the gate is passed or a person overrides it](../../../../../packages/naive/src/engine/kinds/phase.ts#L111). What blocks the gate today is [exit criteria, gate strength, proof and gaps](../../../../../packages/naive/src/engine/lifecycle.ts#L126-L138). An unanswered revisit is not among them, which is the `Silence` mistake, and no skip is read, so nothing can make the `Blocking` one |

## Run it

```
node packages/daedalus/scripts/tla.ts docs/master/C1-the-venture-and-the-13-functions/models/gate-revisit GateRevisit.cfg
```

`holds` for `GateRevisit.cfg`, `breaks` for the three sabotage configs.
