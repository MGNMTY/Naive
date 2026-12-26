# A record an element read gets a new version

Proposed. The owner has not chosen the default, which inputs run again at once, or what a
run started again may do to an approved record. The choices are listed in
[the build record](../../../builds/run-again-on-change.json) and this model checks the
proposal as written, so each choice can be weighed against a path that breaks.

A master record is kept as dated versions
([B7 4.8](../../../B7-ownership-and-master-records/README.md#48-a-master-record-keeps-the-period-each-version-held)),
so the store can say "this element read version 1 and the record is now at version 2".
Each input says beside itself what its element does then:

- **gate**: raise it at the next phase gate, where a person looks at it
  ([the gate revisit](../../../C1-the-venture-and-the-13-functions/models/gate-revisit/README.md)).
- **again**: run the element again at once.
- **leave**: do nothing, because the read was a snapshot by design.
- **unstated**: the input says nothing, and the default, the gate, answers for it.

The answer of every element that read the record is recorded in the step that writes the
new version. Leaving alone is an answer too. A change that raised nothing anywhere could
not be told from one nobody thought about.

![the chart](chart.mmd)

The chart is one element's reading of one record, drawn by hand from the model's actions.

## What holds

`RecordChanged.cfg`: two elements, three versions, two phases, and every way the two inputs
can be written as a start state. TLC 1.7.4, 2026-12-26: holds, 257,386 states generated,
68,160 distinct, depth 16.

| Invariant | What it says |
|---|---|
| `NoSilence` | An element that read an older version has a recorded answer about the version current now: raised, asked to run again, or left alone by its own word. |
| `OncePerChange` | One change starts an element again at most once, however often the ask is delivered. |
| `ApprovedIsNeverReplacedByARun` | A run started again never replaces a record a person approved. The new result waits beside it for a person. |
| `NeverStartedByItsOwnWrite` | An element is never asked to run again for a version it wrote itself (EE-543). |
| `RaisedIsAnsweredAtItsGate` | An item raised in a phase is answered before the business leaves that phase. |

## What breaks

| Config | The mistake it makes | What it breaks | TLC |
|---|---|---|---|
| `RecordChangedSilence.cfg` | An input that states nothing gets no answer. | `NoSilence` | 3 states on the path, 127 distinct when found |
| `RecordChangedTwice.cfg` | A run-again fires on every delivery of the ask. | `OncePerChange` | 5 states, 1,197 distinct |
| `RecordChangedOverwrite.cfg` | A run started again replaces an approved record. | `ApprovedIsNeverReplacedByARun` | 5 states, 1,170 distinct |
| `RecordChangedSelfStart.cfg` | An element's own write counts as a change to it. | `NeverStartedByItsOwnWrite` | 3 states, 100 distinct |
| `RecordChangedLostAtGate.cfg` | The phase is left with a raised item unanswered. | `RaisedIsAnsweredAtItsGate` | 4 states, 307 distinct |

## The bug paths

Each is TLC's shortest path, in the business's words.

**Silence** (`RecordChangedSilence.cfg`). Element b's input states nothing.

1. The record is at version 1. Nobody has read it.
2. Element b runs and reads version 1.
3. A person writes version 2. Nothing is recorded for b: no item, no run, no word that it
   was left alone. b's result rests on version 1 and nothing in the business says so.

**Twice** (`RecordChangedTwice.cfg`). Element b's input says run again.

1. The record is at version 1.
2. b runs and reads version 1.
3. A person writes version 2. b is asked to run again for version 2.
4. The ask is delivered. b runs again and reads version 2.
5. The ask is delivered a second time. b runs again for the same change.

**Overwrite** (`RecordChangedOverwrite.cfg`). Element b's input says run again.

1. The record is at version 1.
2. b runs, reads version 1 and writes a draft.
3. A person approves b's draft.
4. A person writes version 2. b is asked to run again for version 2.
5. b runs again and replaces the approved record. No person saw the new one, and the
   business now holds an approval of words that are gone.

**Self start** (`RecordChangedSelfStart.cfg`). Element b's input says run again.

1. The record is at version 1.
2. b runs and reads version 1.
3. b writes version 2 itself. It is asked to run again for version 2, which it wrote. A
   run that writes its own input again never ends.

**Lost at the gate** (`RecordChangedLostAtGate.cfg`). Element a's input says gate.

1. The record is at version 1.
2. a runs and reads version 1.
3. A person writes version 2 in phase 1. An item is raised for a.
4. The business moves to phase 2. The item is still open, and no gate will present it
   again as part of leaving phase 1.

## What the first run found

The first run of `RecordChanged.cfg` broke `NeverStartedByItsOwnWrite` in 5 states, with no
sabotage on. A person wrote version 2 and an item was raised for element a. Then a wrote
version 3 itself. At the gate a person asked for a to run again, which asked a to run for a
version it had written. The model now offers "run again" at the gate only while the
element has not read the version current now. An element that is up to date has nothing to
run again for, and the person keeps or skips. This is a rule the build must carry, and it
is in the build record's edge cases.

## Where the code will hold it

Each body fails with the error `not built (run-again-on-change)` today, so these lines are the shape and not yet the behaviour. Each
pin holds the shape to the model until the build fills it.

- The three answers an input may state: [ON_CHANGE](../../../../../packages/naive/src/functions/metamodel/element.ts#L151).
- An unstated input takes the default, the model's `unstated`: [PROPOSED_DEFAULT](../../../../../packages/naive/src/functions/metamodel/record-changed.ts#L23).
- `NewVersion` records one answer for every element that read the record: [owedOnChange](../../../../../packages/naive/src/functions/metamodel/record-changed.ts#L72-L74).
- `RunAgain` leaves an approved record standing: [PROPOSED_ON_APPROVED](../../../../../packages/naive/src/functions/metamodel/record-changed.ts#L31).
- `NextPhase` waits for every raised item: [unanswered](../../../../../packages/naive/src/functions/metamodel/record-changed.ts#L88-L90).

## What this proposal keeps, and what pull request 1809 covers

Two pull requests meet at a changed record, and each keeps one part.

- **This proposal** keeps the rule: what an input answers when its record changes, for a
  finished run and for a run that is working.
- **[Pull request 1809](https://github.com/MGNMTY/Naive/pull/1809)** covers a run standing at a
  question to a person, and how any run is started again.
- An input that says run again asks that pull request's mechanism for a rerun from the step
  that read the record. Its rule today is that only a person asks for a rerun, so who asks
  in an input's name is for that pull request to say.

Two of the open choices in the build record rest on it.

**(c) What a run started again may do to an approved record.** This is the same question
that pull request 1809's page leaves open under "Open: a record that a person already
approved", and the recommendation is the same: the new result waits beside the approved
one for a person. [EE-543](../../../../decisions/EE-543.json) already says a new version of
an approved result waits beside it. The owner is asked once, and one answer serves both.

**(e) A run still going when the record changes.** The recommendation, that it finishes on
the version it read, is limited to a run that is not standing at a question. For a run
standing at a question it was shown wrong by measurements on the real runner, in pull
request 1809 on 2026-12-26. Such a run does wake on the change, but it only asks again,
and the finished steps before the question stay as they were. So a person would approve
old work: after a supplier changed, the run asked for payment of an order that still named
the old one. Pull request 1809 covers that case, and it recommends that the steps that rest
on the changed record are done again, inside the same run, before the person is asked again.

One more measurement there is an edge case for the same choice. A run out of tries, which
asks a person to retry or end, is not woken by a change to a record its stuck step only
reads. Only a record the stuck step writes lets it go on by itself.

## What the model leaves out

- Which elements read a record. The model takes that as given; in the business it comes
  from each element's inputs.
- A run that is still working when the record changes. The model treats a read as done.
  Open choice (e) proposes that such a run finishes on the version it read.
- A run standing at a question to a person. That case is out of this model's scope, and
  out of this proposal's. Pull request 1809 covers it (below).
- What starting a run again does inside the run. That belongs to the run mechanism, and
  the model asks only that one change is one run and that an approved record is not replaced.
- The gate's own three answers, which the gate revisit model checks. Here keep and skip
  are one step, because both leave the element as it is.
- Time. No answer has a time limit here.

## Run it

```
node packages/daedalus/scripts/tla.ts docs/master/B2-the-element-contract-icom/models/record-changed RecordChanged.cfg
```

`holds` for `RecordChanged.cfg`, `breaks` for the five sabotage configs.
