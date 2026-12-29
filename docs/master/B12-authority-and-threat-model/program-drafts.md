# Program drafts: the one write past a decision class

Up: [the Authority and threat model view](README.md#510-a-programs-own-draft-ee-531)

Torian agreed the rule on 2026-12-23, 05:51Z ("Yes to all.", `cmsg_01TRojivaFzywKqAKrsycdv85ZhmRoSbUF5HzBaU3TJSup`), in these words: Naive's own code may keep working on a record with a decision class while it is still only proposed; he stays the only one who can approve it; after that only a person changes it; an agent acting on its own stays held as today. The rest of this page is how the door does that. He has not verified the page.

## The rule

A decision class drafts every write that is not a person's (check 6 of [part 5.2](white-box-details.md#52-what-the-door-checks)). So a program's second task never saw what its first one wrote, and the run stopped there. A write goes live instead when all four are true, and any one that cannot be told holds it:

1. **A program's run makes it.** The runner puts a mark on its own call. The mark is a symbol, so no JSON body, flag, tool argument, header or environment variable carries it, and it counts only beside the runner's own `via`, which a kit and a batch replace.
2. **Only the class holds it.** The business's own gate rule, an open decision that fails closed, a goal, a version or a decision it would settle, a freeze, and an attribute kept in another system each still hold the write.
3. **It is proposed before and after.** The record is absent or at its lifecycle's `proposed` stage, and still there once written. The kind's machine says which states those are ([B7](../B7-ownership-and-master-records/record-draft.md)), so a state is never named here.
4. **No person has acted on it.** The next section says what that means.

The rule adds no way to approve. Every state past `proposed` is still reached only by a person's write or a person's yes to a held draft.

## What counts as a person having acted

The store says it, and the safe reading wins: anything about the record that programs' runs did not do alone.

| Evidence | Reading |
|---|---|
| A line about the record, or about a file beside it such as its visibility, that is not a run's | Held. An agent's line counts too, because the CLI logs a person who does not say so as an agent. An edit that leaves the state alone counts. |
| The last line does not name the bytes in the file, or there is no line | Held. Somebody changed the file outside the door. |
| The record is missing and the log has lines for it | Held. Somebody removed it, so a program does not bring it back. |
| A version of it waits in `_drafts/`, or the log says one did | Held. It was put to a person, and clearing it was their answer. |
| The log cannot be read | Held. |
| Only runs' lines, the last one naming the bytes | Live. Two programs may work on one proposed record. |

A person's no at a program's person task that writes nothing leaves no line, so it does not count: not built.

## Which types it reaches

It reaches a record type whose lifecycle has a `proposed` stage. A type with no lifecycle, such as `marketing-message`, stays held from the first write, and so does one whose lifecycle starts at `open`, such as `legal-matter` or `recall`. Giving a type a lifecycle is what lets a program work on it.

A business that wants to see every draft first, of an order for example, says so with a rule of its own (`gate.rules`), and then the draft is held from the first write.

In many of these types the lifecycle lets code take the next step, such as a request's `draft` to `submitted`. That state is past `proposed`, so the step is held. A program can write a request and write it again, and the request waits for a person when the program puts it forward. A guard that waits for `submitted` holds until the person says yes.

## Statechart

The record is a node of its own kind, and its states are its kind's. This chart is what the door makes of it for a write by a program's run.

```mermaid
stateDiagram-v2
  [*] --> absent
  absent --> worked: a run creates it at its proposed stage
  worked --> worked: any run changes it, still proposed
  worked --> waits: a run moves it past proposed, held in _drafts/
  absent --> waits: any other reason holds it
  worked --> theirs: a person writes it, changes it or removes it
  absent --> theirs: a person creates it
  waits --> theirs: a person says yes or clears the draft
  theirs --> theirs: a person changes it, and a run's write is held
  note right of worked: live, and every later task and program reads it
  note right of theirs: only a person's write lands
```

## The eight aspects

| Aspect | Answer | Where |
|---|---|---|
| Structure | None new. The record, its log lines and `_drafts/` are the ones there are. | [B2](../B2-graph-timeline-and-master-records/README.md) |
| Behavior | The chart above, checked by [ProgramDraft.tla](models/program-draft/README.md). | [the model](models/program-draft/ProgramDraft.tla) |
| Function | A write, the record as it stood and the log in; live, or held with the reason, out. | `heldFromProgram`, [gate-program.ts](../../../packages/naive/src/engine/gate-program.ts) |
| Effects | One log line for each write, under the session `run:<run>/<task>`. The rule is asked again under the record's lock, and a write that lost the race lands nothing. | [router.ts](../../../packages/naive/src/router/router.ts) |
| Derivation | Whether a person has acted is worked out from the log at each write and kept nowhere. | [gate-program.ts](../../../packages/naive/src/engine/gate-program.ts) |
| Authority | A program drafts. Until the business sets limits, only a person approves, and an agent is held as before. | EE-387, EE-531, EE-542 |
| Observation | A held program's write says what holds it in its answer, and who acted when somebody did. | [router.ts](../../../packages/naive/src/router/router.ts) |
| Purpose | A program can finish the work of drafting before it asks a person for one answer. | EE-531 |

## Runtime view: a program drafts a deal, and a person acts first

Trigger: Strategy's program 1.1.5 runs for a business that may sell a studio. Actors: the program's run and the door (Naive platform), and Maya (person, outside).

1. The run's first task writes the deal. Node: `corporate-transaction`, absent to `proposed`. Its class is `ownership-or-control`, nothing else holds it, and the log has no line for it, so it lands live.
2. A later task fills in the questions to ask. Node: the same deal, `proposed` before and after. Every line is a run's and the last names the bytes, so it lands live.
3. The person task asks Maya, and the run waits. She says yes. Node: the deal, `proposed` to `active`, by a write that is hers.
4. A later program writes the deal. Its state is past `proposed`, so the write is held. End state: the deal as Maya approved it, and one draft in `_drafts/`.
5. Failure path: Maya edits the deal while step 2 is between its check and its write. Her write takes the record's lock first. The run asks again under the lock, finds her line, and writes nothing. The task answers that the record changed and says who acted. End state: her edit stands, the deal is `proposed`, and the activity's exit check says what is missing.

```mermaid
sequenceDiagram
  participant R as Program run
  participant D as Door
  participant T as Record and log
  actor M as Maya (person)
  R->>D: create the deal, marked by the runner
  D->>T: deal absent to proposed, live
  R->>D: fill in its questions
  D->>T: read the log: only runs' lines
  alt nobody acted
    D->>T: deal stays proposed, live
    R->>M: pursue this deal?
    M->>D: yes
    D->>T: deal proposed to active, her line
    R->>D: a later program changes it
    D-->>R: held in _drafts/, past proposed
  else Maya edits first (race.cfg)
    M->>D: edit, under the record's lock
    D->>T: her line
    D->>T: ask again under the lock
    D-->>R: nothing written, a person has acted
  end
```

**A yes to a live draft takes each step.** The door moves a record that exists one step at a time, and a request goes from `draft` to `submitted` to `approved`. So when a person approves a live draft, the runner writes each step as that person. A run stopped between two of their steps goes on from the one they had reached. When a held draft waits beside a live record, they are asked about the draft and their yes settles it.

## Doors

Every door that is not the runner is held, whatever it says it is. Each is tried in [program-draft-doors-test.ts](../../../packages/naive/src/interfaces/tests/program-draft-doors-test.ts).

| Door | Why it cannot pass |
|---|---|
| Router call, MCP, HTTP, CLI, agent filesystem | The mark is not a word, so there is nothing to say. A marked call that has been through JSON has lost it. |
| A kit, a batched call | Each puts its own `via` on the call it was handed, and a mark counts only beside the runner's. |
| A person's call, or an agent's that says it is a person | The mark is read only on a call that is not a person's. |
| A record kept in another source | The rule never applies. A write that would wait is refused where its connector writes in place, and is a draft pull request where the connector opens one. |
| An import by a program | It writes a request, whose type has no decision class. A write it made to one that has would be held, because only the runner marks a call. |

Known limits: code in the same process could import the mark, so a test fails when any source file but the runner uses it. A file changed by hand in the moment between the door's compare and its write is written over, as it is for every write today. A process that dies after the bytes and before their line leaves a record the log cannot explain, so it is held from then on until a person looks.

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | A type's class, its lifecycle and the business's gate rules are read at each write, so a change holds the next one ([the rule](#the-rule)); a rule added after a write was judged does not stop that write |
| 2 | answered | The rule is asked again under the record's lock, and the version compared ([the race](#runtime-view-a-program-drafts-a-deal-and-a-person-acts-first), `race.cfg`) |
| 3 | not applicable | Nothing starts it: it judges a write a run already makes |
| 4 | answered | A log that cannot be read, or that has no line for the record, holds the write ([evidence](#what-counts-as-a-person-having-acted), `byhand.cfg`) |
| 5 | answered | A held draft waits at a person step of the run, and every other task's write of that record is held until they answer ([B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step)) |
| 6 | answered | A run picked up again answers a finished write from its journal, and a modify that already stands is left alone ([run.ts](../../../packages/naive/src/engine/program/run.ts)) |
| 7 | open | A wrong draft is caught by the activity's exit check or by the person who approves it. A guard that asks only that a record exists opens on a proposed one: `1.1.3.1` and `1.1.5.1` ask that goals exist, and no program writes goals yet. A check that names such guards is not built |
| 8 | answered | Each write reads the log once and once more under the lock; the run's tries bound how many it makes ([B15](../B15-programs/README.md)) |
| 9 | not applicable | Nothing leaves the box, and a proposed record commits the business to nothing |
| 10 | answered | Two runs, or a run and a person, take the record's lock in turn, and the later one compares the version it judged ([the model](models/program-draft/README.md), `nolock.cfg`) |
| 11 | answered | A run ended part way leaves its record proposed, and the next run may go on from it; a run stopped between two steps of a person's yes finishes them ([a yes takes each step](#runtime-view-a-program-drafts-a-deal-and-a-person-acts-first)) |
| 12 | answered | A program drafts, a person decides, and an agent is held ([the rule](#the-rule), [doors](#doors)) |
