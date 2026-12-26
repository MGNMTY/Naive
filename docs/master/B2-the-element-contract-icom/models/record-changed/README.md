# A record an element read gets a new version

Torian settled the default, which inputs run again at once and what a run started again may
do to an approved record on 2026-12-26 ([EE-582](../../../../decisions/EE-582.json)). The six
choices and their options are in [the build record](../../../builds/run-again-on-change.json).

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

## Which change an answer is about

A type holds many records, and two of them can stand at the same version. A version named by
a hash can also come back: a record goes A, B, A. So a record type and a version do not name
a change. `RecordChangedKey.tla` has two records of one type, two values and four writes, and
one element that has read both records. Each item is settled once, by a person's answer or by
a run, and is found again by its key.

The key names the element, the record type, the record's id, the version and the place of the
write on the timeline. `NoneSettledByAnother` says that a raised item stays open until it is
settled itself.

| Config | The key | TLC 1.7.4, 2026-12-26 |
|---|---|---|
| `RecordChangedKey.cfg` | Names the record and the write. | holds, 4,552 states generated, 1,364 distinct, depth 9 |
| `RecordChangedKeyTypeOnly.cfg` | Names the type and the version only, as the code first did. | breaks `NoneSettledByAnother`, 4 states on the path, 43 distinct when found |
| `RecordChangedKeyNoWrite.cfg` | Names the record, not the write. | breaks `NoneSettledByAnother`, 5 states, 104 distinct |

**Type only.** Records p and q hold A. A person writes B to p, then B to q, and an item is
raised for each. A person answers the item about p. The item about q is no longer open, and
nobody looked at it.

**No write.** Record p holds A. A person writes B, then A, then B, and an item is raised for
each. A person answers the first. The third is no longer open, and nobody looked at it.

An element that last read the value a record goes back to is owed nothing, because its result
rests on what the record holds now. An element that read anything else is owed an answer for
each write.

The frozen acceptance tests ask about a change with no write, and there the key stops at the
version. In the code `write` may be left out for a question about a record type, where no
record was written. Whoever starts runs or keeps a person's answers must give it.

Not built (owner F-master): a type that refuses an ask for a run, or a kept answer, with no `write`.

## Where the code holds it

- The three answers an input may state: [ON_CHANGE](../../../../../packages/naive/src/functions/metamodel/element.ts#L150).
- An unstated input takes the default, the model's `unstated`: [DEFAULT_ANSWER](../../../../../packages/naive/src/functions/metamodel/record-changed.ts#L22).
- `Answer`, what an element that read the record is owed: [settledBy and owedTo](../../../../../packages/naive/src/functions/metamodel/record-changed.ts#L89-L110).
- `RunAgain` leaves an approved record standing: [ON_APPROVED](../../../../../packages/naive/src/functions/metamodel/record-changed.ts#L28).
- `NextPhase` waits for every raised item: [unanswered](../../../../../packages/naive/src/functions/metamodel/record-changed.ts#L132-L135).
- `Key` of `RecordChangedKey.tla`, which change a run is about: [runKey](../../../../../packages/naive/src/functions/metamodel/record-changed.ts#L96-L97).

[record-changed-walk-test.ts](../../../../../packages/naive/src/functions/metamodel/record-changed-walk-test.ts)
walks this model with those functions in place of `Answer` and the guard of `NextPhase`.
Every reachable state keeps the five rules, and each of the five mistakes, put in place of
the real function, breaks its own rule.

The model names a version by a number and compares with `<`. The code compares only same or
different, because a run keeps what it read as the hash of its value and a hash has no order.
So the caller asks about the version the record holds now, never about an older one.

## What this build keeps, and what pull request 1809 covers

Two pull requests meet at a changed record, and each keeps one part.

- **This build** keeps the rule: what an input answers when its record changes, for a
  finished run and for a run that is working.
- **[Pull request 1809](https://github.com/MGNMTY/Naive/pull/1809)** covers a run standing at a
  question to a person, and how any run is started again.
- An input that says run again asks that pull request's mechanism for a rerun from the step
  that read the record. Its rule today is that only a person asks for a rerun, so who asks
  in an input's name is for that pull request to say.

Two of the six choices rest on it.

**(c) What a run started again may do to an approved record.** The new result waits beside
the approved one for a person. [EE-543](../../../../decisions/EE-543.json) says the same of a
new version of any approved result. An answer says what was approved when it was asked for, and
a person may approve after that, so the run mechanism asks again as it starts the run.

**(e) A run still going when the record changes.** It finishes on the version it read. This
is limited to a run that is not standing at a question. For a run standing at a question it
was shown wrong by measurements on the real runner, in pull request 1809 on 2026-12-26. Such
a run does wake on the change, but it only asks again, and the finished steps before the
question stay as they were. So a person would approve old work: after a supplier changed, the
run asked for payment of an order that still named the old one. Pull request 1809 covers that
case, and it recommends that the steps that rest on the changed record are done again, inside
the same run, before the person is asked again.

One more measurement there is an edge case for the same choice. A run out of tries, which
asks a person to retry or end, is not woken by a change to a record its stuck step only
reads. Only a record the stuck step writes lets it go on by itself.

## What the model leaves out

- Which elements read a record. The model takes that as given; in the business it comes
  from each element's inputs.
- A run that is still working when the record changes. The model treats a read as done, and
  such a run finishes on the version it read (choice (e)).
- A run standing at a question to a person. That case is out of this model's scope, and
  out of this build's. Pull request 1809 covers it (above).
- Which record of a type changed, and a value that comes back. `RecordChanged.tla` has one
  record whose versions only rise, so it cannot reach either. `RecordChangedKey.tla` checks
  both ([below](#which-change-an-answer-is-about)).
- What starting a run again does inside the run. That belongs to the run mechanism, and
  the model asks only that one change is one run and that an approved record is not replaced.
- The gate's own three answers, which the gate revisit model checks. Here keep and skip
  are one step, because both leave the element as it is.
- Time. No answer has a time limit here.

## Run it

```
node packages/daedalus/scripts/tla.ts docs/master/B2-the-element-contract-icom/models/record-changed RecordChanged.cfg
```

`holds` for `RecordChanged.cfg` and `RecordChangedKey.cfg`, `breaks` for the seven sabotage configs.
