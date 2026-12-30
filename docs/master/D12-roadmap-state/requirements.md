# D12. The live state of every requirement

Up: [D12. Roadmap state](README.md)

State: decided by [EE-558](../../decisions/EE-558.json) on 2026-12-25, and built for the rules of the kind contracts and the requirements of every design written as code ([EE-556](../../decisions/EE-556.json)).

The roadmap says where a piece of work stands. This page says where each requirement under it stands: whether its code is there, whether a test proves it, and whether that test passes on the code as it is now. Nobody writes a state. It is worked out on every read from recorded runs, and a state written into a contract or a design is refused.

## The command

```
node packages/daedalus/scripts/roadmap-state.ts --requirements [--run] [--only <text>] [--all-passing] [--json]
```

- With no flag it reads the runs already recorded and prints every requirement under its view or its design, with the run that decided its state: when, on which commit, on which exact code, and how long it took.
- `--run` first runs each proof that has no run on today's code, four at a time, and records it. It also writes the receipt of each run that reached a real service.
- `--only` keeps the requirements whose id holds the text.
- It exits 1 when a requirement is failing and names it. With `--all-passing` it exits 1 when any is not passing: waiting and stand-in only included. Asked with `--run`, it runs nothing, and says so, while some requirement cannot pass whatever a run says (its code is not there, nothing here proves it, or its proof only stands in for a service). Leave `--all-passing` out to run every proof.

## The states

The rule is the `requirement` kind in [`kinds.ts`](../../../packages/daedalus/src/kinds.ts). The first line that fits decides.

| State | When |
|---|---|
| not built | the code the requirement names is not in the tree |
| built | the code is there, and nothing proves it: no test names it, its proof never ran, its proof ran no test, or a proof that calls a real service got nothing back from it |
| waiting | its proof needs a service nobody runs yet, such as Neon. A design says what the service needs and who gives it |
| failing | the newest run on today's code failed |
| stand-in only | the newest run on today's code passed, against something that plays an outside service such as Gmail. A run that says it is real and loaded such a file reads this too |
| passing | the newest run on today's code passed, and nothing in it stood in for an outside service |
| stale | it ran before, and something it read has changed since |

```mermaid
stateDiagram-v2
  [*] --> NotBuilt
  NotBuilt --> Built: its code arrives
  Built --> Waiting: its proof needs a service nobody runs yet
  Built --> Passing: its proof runs and passes
  Built --> StandInOnly: its proof runs against a stand-in and passes
  Built --> Failing: its proof runs and fails
  Passing --> Stale: something the run read changes
  StandInOnly --> Stale: something the run read changes
  Failing --> Stale: something the run read changes
  Stale --> Passing: it runs again and passes, or the code goes back to what passed
  Stale --> Failing: it runs again and fails, or the code goes back to what failed
```

## What a requirement is today

Each rule of a kind contract (`invariants` in `docs/master/<view>/kinds/<kind>.json`) is one requirement, named `<view>/<kind>/<rule>`. Its proof is every test file the contract lists that names the rule. Its code is the kind's own file, and the files and functions its text names.

Each requirement of a design (`packages/**/*.design.ts`) is one more, named `<design>/<requirement>`, and so is the design's test of each aspect, named `<design>/test-of-<aspect>`. The design says its proof, what that ran against, and its plumbing. A requirement is not built while a part it lives in is not defined in the code, or while its own proof says so. [`design-requirements.ts`](../../../packages/daedalus/scripts/design-requirements.ts) reads them. Whether a design leaves a question blank is another check's job, `check-design-grid.ts`.

## A run on a real service

A proof that calls the real service adds each id the service gave back, as one line of JSON such as `{"service":"gmail","id":"18c2f0a9b3d4e5f6"}`, to the file the recorder names in `DAEDALUS_RECEIPT_FILE`. The id becomes part of the recorded run. The requirement passes only when the run passed, holds such an id and loaded no file that plays a service. Only then is the receipt the design names written, from the run. A receipt somebody typed changes no state.

```mermaid
sequenceDiagram
  actor B as Builder
  participant S as roadmap-state.ts
  participant P as the proof
  participant G as the real service
  B->>S: --requirements --run
  S->>P: starts it, with a file for ids
  P->>G: one real call
  G-->>P: an id only it gives out
  P->>S: the id, and exit 0
  S->>S: records the run, and looks for a stand-in among the files it loaded
  alt an id came back and no stand-in was loaded
    S->>S: writes the receipt from the run
    S-->>B: passing
  else a stand-in was loaded
    S-->>B: stand-in only, naming the file
  else nothing came back
    S-->>B: built, because the service gave nothing back
  end
```

No proof has called a real service yet.

## What a run holds

A run is one line of `daedalus/runs.jsonl` in the clone's git folder, which every worktree shares and no branch holds. It names the command, the commit, how it ended, when and how long, the exact code as a git tree with uncommitted changes included, and every file its processes read or loaded and every folder they listed.

A later read asks git what changed between that tree and today's. The run counts while nothing it read has changed. So breaking a line makes the last pass stale at once, and putting the line back makes that same pass count again with no new run.

## Rules

| Rule | Held by |
|---|---|
| Only a run on the code as it is now says passing or failing | `PassingIsTrue`, `FailingIsTrue`; `kinds-test.ts` |
| Code that goes back to what a run saw needs no new run | `RunCounts`; `requirement-state-test.ts` |
| A command that ran no test proves nothing | `empty-passes.cfg`; `runs-test.ts` |
| A run whose own files changed while it ran is not recorded | `record-anyway.cfg`; `requirement-state-test.ts` |
| A state written by hand is refused | `requirement-state-test.ts` |
| A pass against a stand-in for an outside service is never passing | `stand-in-passes.cfg`; `requirement-state-test.ts`, `kinds-test.ts` |
| A proof that waits for a service is never passing | `WaitingIsSaid`; `requirement-state-test.ts` |

## Runtime view: a builder breaks a line and puts it back

Trigger: a builder edits `permission.ts` in their own clone. Everything runs on the builder's machine, nothing leaves it, and nothing costs money. This walk is the bug path of `trust-latest.cfg` and of `key-by-commit.cfg`. It was run for real on 2026-12-25.

```mermaid
sequenceDiagram
  actor B as Builder
  box The builder's machine
  participant C as roadmap-state.ts
  participant G as git
  participant T as permission-test.ts
  participant L as recorded runs
  end
  B->>C: --requirements --run --only WithinCeiling
  C->>G: the working folder as a tree
  C->>T: run it, and note every file it reads
  T-->>C: exit 0
  C->>L: passed, on tree A
  Note over C: requirement WithinCeiling: built to passing
  B->>B: removes the line that checks the ceiling, no commit
  B->>C: --requirements
  C->>G: what changed between tree A and now?
  G-->>C: permission.ts, which the run read
  Note over C: requirement WithinCeiling: passing to stale, exit 0
  B->>C: --requirements --run
  C->>T: run it
  T-->>C: exit 1, and which assertion failed
  C->>L: failed, on tree B
  Note over C: requirement WithinCeiling: stale to failing, exit 1
  B->>B: puts the line back
  B->>C: --requirements
  C->>G: what changed between tree A and now?
  G-->>C: nothing
  Note over C: requirement WithinCeiling: failing to passing, by the first run
```

A design that trusted the newest run, or filed runs under the commit, would say passing at the second read. End state: the state always speaks of the code in front of the builder.

## Runtime view: the code changes, or the machine stops, while a proof runs

This walk is the bug path of `record-anyway.cfg`.

```mermaid
sequenceDiagram
  actor B as Builder
  box The builder's machine
  participant C as roadmap-state.ts --run
  participant T as a test
  participant L as recorded runs
  end
  C->>T: start, on tree A
  alt the builder saves a file the test reads
    B->>B: saves
    T-->>C: exit 0, about code that is gone
    C->>C: tree B is not tree A, and the test read what changed
    C-->>B: not recorded, because its files changed while it ran
    Note over C: requirement: stays built or stale
  else the machine stops, or ten minutes pass
    Note over T,L: a stop leaves nothing, or half a line that spoils only itself. Ten minutes is recorded as failed
  end
```

End state: no run is ever filed under code it did not run on, and the next `--run` owes the proof again.

## The model

[`RequirementState.tla`](../daedalus/models/requirement-state/RequirementState.tla) holds in 3,154 distinct states, and each of its five broken versions says passing where the design does not. [Its README](../daedalus/models/requirement-state/README.md) walks each path.

## What it does not prove

- That a test really tests the rule it names. A rule named in a comment counts as named.
- Which test of a file broke. A file runs whole, so one broken test shows every rule the file names as failing.
- A change to a file read by a process that is not Node, such as `psql` or `lake`, unless the rule or the command names the file.
- That an id really came from the service. A proof that makes one up reads as real, so a reader looks at the proof.
- That a stand-in under a name nobody would expect is one: [`stand-ins.ts`](../../../packages/daedalus/src/standard/stand-ins.ts) says what it looks for.
- That a line of the run log is honest. A person who edits their own log can fool their own clone, and nobody else's.
- That a rule of a kind contract met the real service. The rule's `stands_in_for` names the service its tests met only a stand-in of, and it then reads stand-in only. Nothing finds a contract that leaves it out (not built).
- Anything about a fresh clone before `--run`: the log is local, and main's own runs are not published to it (not built).

## The eight aspects

| Aspect | Answer |
|---|---|
| Purpose | Nobody calls a requirement done from memory: the list says what is proved, and what is not. |
| Function | Reads the contracts, the designs, the code and the runs. Gives each requirement a state, a reason and the run behind it. |
| Authority | Nobody can set a state. Whoever can change the code can run a proof. |
| Behavior | [The states](#the-states), and the model. |
| Structure | `Run` in [`runs.ts`](../../../packages/daedalus/scripts/runs.ts), and `Requirement` in [`requirement-state.ts`](../../../packages/daedalus/scripts/requirement-state.ts). |
| Derivation | The state is derived on every read and stored nowhere. |
| Effects | None outside the machine. It starts the proofs, adds lines to the clone's own log and writes a receipt. A proof that calls a real service has that service's own effect. |
| Observation | The log of runs: what ran, on which code, when, and what it said. |

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | a rule whose test or code changes reads stale until its proof runs again: [the states](#the-states) |
| 2 | answered | a change to anything the run read makes the run stop counting: [what a run holds](#what-a-run-holds) |
| 3 | answered | only a person or a workflow that types the command starts it: [the command](#the-command) |
| 4 | answered | a rule with no code reads not built and one with no test reads built, never passing: [the states](#the-states) |
| 5 | answered | a proof that needs a service nobody runs reads waiting, and one that met only a stand-in says so: [the states](#the-states) |
| 6 | answered | two runs on the same code are two lines, and the newest decides: [the states](#the-states) |
| 7 | answered | what a test cannot catch is listed in [what it does not prove](#what-it-does-not-prove) |
| 8 | answered | four proofs at a time, ten minutes for each, and a proof whose run still counts is not run again: [the command](#the-command) |
| 9 | answered | nothing leaves the machine unless a proof calls a real service, and then the service's own ids are kept: [a run on a real service](#a-run-on-a-real-service) |
| 10 | answered | two recorders at once each add their own line: [the second runtime view](#runtime-view-the-code-changes-or-the-machine-stops-while-a-proof-runs) |
| 11 | answered | a run cut off records nothing: [the second runtime view](#runtime-view-the-code-changes-or-the-machine-stops-while-a-proof-runs) |
| 12 | answered | nobody decides a state: [the eight aspects](#the-eight-aspects) |

## The recording of that walk

This is the whole output of the walk above, run on 2026-12-25 in a clean checkout of commit `8e11000f0`.
The first command finds a pass recorded earlier on another commit.
It runs nothing, because nothing that pass read has changed.
The stale line names the newest run, which was an earlier break of the same line.

Nobody has to take this recording on trust. `node packages/daedalus/src/done/cli.ts --check`, a step of the required `test` check, breaks the same line on a throwaway copy for every change, and fails unless this command then says `WithinCeiling is failing` ([`items.ts`](../../../packages/daedalus/src/done/items.ts), item 8). `requirement-state-test.ts` walks passing, stale, failing and back on a small repository.

```text
8e11000f047c7697a60d28885b51b133d41419df 2026-12-25T23:27:47Z
$ node packages/daedalus/scripts/roadmap-state.ts --requirements --only WithinCeiling --run
1 requirements on commit 8e11000f0: 0 not built, 0 built, 0 waiting, 0 stale, 0 failing, 0 stand-in only, 1 passing

B12 (roadmap item metamodel-rest: waiting): 0 not built, 0 built, 0 waiting, 0 stale, 0 failing, 0 stand-in only, 1 passing
  passing        B12/permission/WithinCeiling: the reach never passes the delegation's ceiling
                 node packages/naive/src/engine/kinds/permission-test.ts
             ran 2026-12-25T21:55:37.930Z on commit 2cb2efcea, code 3bd0dd8db, 0.5s
exit 0
$ sed -i 141d packages/naive/src/engine/kinds/permission.ts
exit 0
$ git diff -U0 packages/naive/src/engine/kinds/permission.ts
diff --git a/packages/naive/src/engine/kinds/permission.ts b/packages/naive/src/engine/kinds/permission.ts
index c072fddd1..366ebef29 100644
--- a/packages/naive/src/engine/kinds/permission.ts
+++ b/packages/naive/src/engine/kinds/permission.ts
@@ -141 +140,0 @@ export const permission: NodeKind<Phase, PermissionData, PermissionEvents> = {
-      if (wider.length) return `${wider.join(", ")} is outside the reach the role derives, and the delegation is the ceiling`;
exit 0
$ node packages/daedalus/scripts/roadmap-state.ts --requirements --only WithinCeiling
1 requirements on commit 8e11000f0 and 1 uncommitted file: 0 not built, 0 built, 0 waiting, 1 stale, 0 failing, 0 stand-in only, 0 passing

B12 (roadmap item metamodel-rest: waiting): 0 not built, 0 built, 0 waiting, 1 stale, 0 failing, 0 stand-in only, 0 passing
  stale          B12/permission/WithinCeiling: the reach never passes the delegation's ceiling
                 it failed before, and the code has changed since
             ran 2026-12-25T22:00:07.744Z on commit 2cb2efcea, code 3cbeb0c22, 0.3s
exit 0
$ node packages/daedalus/scripts/roadmap-state.ts --requirements --only WithinCeiling --run
1 requirements on commit 8e11000f0 and 1 uncommitted file: 0 not built, 0 built, 0 waiting, 0 stale, 1 failing, 0 stand-in only, 0 passing
1 proof was run and recorded just now

B12 (roadmap item metamodel-rest: waiting): 0 not built, 0 built, 0 waiting, 0 stale, 1 failing, 0 stand-in only, 0 passing
  FAILING        B12/permission/WithinCeiling: the reach never passes the delegation's ceiling
                 FAIL  WithinCeiling: a record wider than the ceiling is not activated, for a person either  ""; FAIL  a person's allow still sits under the ceiling  ""
             ran 2026-12-25T23:28:16.879Z on commit 8e11000f0, code 0dd67865d, 0.4s
FAIL  B12/permission/WithinCeiling is failing: FAIL  WithinCeiling: a record wider than the ceiling is not activated, for a person either  ""; FAIL  a person's allow still sits under the ceiling  ""
exit 1
$ git checkout -- packages/naive/src/engine/kinds/permission.ts
exit 0
$ node packages/daedalus/scripts/roadmap-state.ts --requirements --only WithinCeiling
1 requirements on commit 8e11000f0: 0 not built, 0 built, 0 waiting, 0 stale, 0 failing, 0 stand-in only, 1 passing

B12 (roadmap item metamodel-rest: waiting): 0 not built, 0 built, 0 waiting, 0 stale, 0 failing, 0 stand-in only, 1 passing
  passing        B12/permission/WithinCeiling: the reach never passes the delegation's ceiling
                 node packages/naive/src/engine/kinds/permission-test.ts
             ran 2026-12-25T21:55:37.930Z on commit 2cb2efcea, code 3bd0dd8db, 0.5s
exit 0
2026-12-25T23:28:41Z
```
