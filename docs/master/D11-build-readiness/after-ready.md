# D11 Build readiness: what a build says besides, and what it is after ready

Up: [D11 Build readiness](README.md)

State: the two fields of part 1 are read by [the preflight](../../../packages/daedalus/scripts/preflight.ts), and the states of part 2 are worked out in [`packages/daedalus/src/essence/`](../../../packages/daedalus/src/essence/README.md). Torian agreed both on 2026-12-28 ([EE-731](../../decisions/EE-731.json), [EE-742](../../decisions/EE-742.json)), and on 2026-12-30 that no item of the standard is left out ([EE-789](../../decisions/EE-789.json)) and that the standard's activities come next ([EE-791](../../decisions/EE-791.json)).

## 1. Two more answers on a build's record

| Field | Holds |
|---|---|
| `buy_or_build` | `explored[]`, never empty, each with `name`, `where` and `outcome`; `decided`: `adopt`, `build` or `both`; `decided_by`, a person's message |
| `outside[]` | each outside system with `proved_by`, the test that proves it; an empty list says it talks to none |

The preflight asks both of every new build whose five-step entry is dated 2026-12-29 or later. New means that main does not hold the record. A build that is only a plan (`plan: true`) is not asked, and neither is a build planned earlier. A missing answer fails by its own name: `spec/<id>/buy-or-build` or `spec/<id>/outside`.

## 2. What a build is after ready

Ready means ready to start. What is checked after it has a state too, in the words of OMG Essence 1.2 (Annex A), on the four things a build is. No state is stored; each is worked out when asked, by `node packages/daedalus/scripts/essence-state.ts`. Asked with `--pr <number>`, it also says when the build reached each state and whether it went back, worked out from what GitHub kept of the pull request ([EE-796](../../decisions/EE-796.json)).

Nobody has to ask. The preflight prints where each build of a change stands and what is in the way, after its own verdict. The health run prints it with the times for each build that landed in the last two days. Both report only: a state that can't be worked out is said to be unknown, with the reason, and stops nothing. The order of events, and what goes wrong without each part, is the model [state-told](../daedalus/models/state-told/README.md).

| Thing | States | What moves it on |
|---|---|---|
| Requirement Item | Identified, Described, Implemented, Verified | its plan line is on main or comes with the change (EE-777); gates 1 to 4 pass and it has a rank; gate 6 passes and the tests pass on the pushed head; the verifier passes and it is merged |
| Software System Element | Identified, Interfaces Agreed, Developed, Ready | its plan line is there and buy or build was explored; gate 5 passes and buy or build is decided; gate 6 passes and the tests pass; the verifier passes, each outside system is proved, and it is merged |
| Task | Identified, In Progress, Done | it realizes a view and names an acceptance test; it is taken; gate 6 passes and it is merged |
| Bug | Detected, Located, Fixed, Closed | it is reported with a level; its file and line are known; a commit fixes it; a rerun no longer finds it |

The table names the main facts. Every item of the standard's checklists has its own answer in [`build-things.ts`](../../../packages/daedalus/src/essence/build-things.ts), and `essence-state.ts --items` prints each one of a build's three things with how it stands and what says so. Three kinds of answer decide an item:

| Answer | From |
|---|---|
| A fact code reads | the record, the gates, git and GitHub |
| What the record says beside its specification | `constraints`, `outcomes`, `outside[].needs`, and `task` with who does it, the tokens it is thought to take, the day to finish by and who agreed them |
| A judgement | `judged[]`: a reviewer or a named person, never the builder, written by `node packages/daedalus/scripts/judge.ts`. It stops counting when the text it was made on changes |

A build whose five-step entry is dated before 2026-12-31 is not asked the last two, and the command says how many items that leaves out of its state. The preflight refuses no build for them.

A Bug is a finding of our checks. `daedalus bugs <log> <later log>` works out its state from the log it was found in and a later one, and stores nothing (EE-804). What it harms and the tokens its repair is thought to take stand in `repairs` on the build record of the repair.

```mermaid
sequenceDiagram
  actor A as Agent
  participant K as daedalus check all
  participant B as daedalus bugs
  participant M as Microsoft's SARIF tool
  participant G as git and GitHub
  A->>K: run on the commit with the fault, and on a later one
  K-->>A: two logs, each with its commit
  A->>B: both logs
  B->>M: is each finding the same one, and is it still there?
  M-->>B: new, unchanged, updated or absent
  B->>G: who repairs it, which commit changed its file, who confirmed that commit
  alt the same rule did not run in the later log
    B-->>A: not Fixed, because nothing shows that it is gone
  else it ran and did not find it
    Note over B,A: Fixed and Closed also need what Located asks, which is who judged the harm and the tokens
    B-->>A: the repair and its absence are shown, and the verifier that passed the repair, if it did
  end
```

Daedalus as a whole stands in the seven main things of the same standard. Its answers are in [`seven.json`](../daedalus/seven.json), and `node packages/daedalus/scripts/essence-seven.ts` prints the state of each and what is in the way of its next one (EE-798).

How the work is done is written down as practices of the same standard, one for each playbook of pstack. `node packages/daedalus/scripts/essence-practices.ts` prints them, with what each helps a build reach under `--all`, and says where the installed pstack differs (EE-800).

With `--case` the state command prints a build's assurance case: what is claimed of it, what each claim rests on, and who made that evidence, when and where (EE-801). The words are those of OMG's SACM 2.3, and no conformance to it is claimed. [`essence-told.ts`](../../../packages/daedalus/scripts/essence-told.ts) gathers what the state and the case of a build are worked out from, and tells the states at the end of the preflight and of the health run (EE-796).

A build that is only a plan has nothing to test, so its Task needs no acceptance test and is done when it is merged (EE-742).

What to do next follows from the states. [`activities.ts`](../../../packages/daedalus/src/essence/activities.ts) writes each activity of a build in the shape the standard gives one: it may start when some states are reached, and it is complete when others are. No order is written down. `essence-state.ts --to-do` prints what may start now, who does it, and what each of the others waits for.

| Activity | Who | May start at | Complete at |
|---|---|---|---|
| Record what is needed | a builder | any time | Requirement Item, Software System Element and Task Identified |
| Write its specification | a builder | Requirement Item Identified | Specification Checked: gates 1 to 4 pass |
| Agree its specification | a person | Specification Checked, Software System Element Identified | Requirement Item Described, Software System Element Interfaces Agreed |
| Take the task | a builder | Task Identified, Requirement Item Described, Software System Element Interfaces Agreed | Task In Progress |
| Build it | a builder | Task In Progress, Requirement Item Described, Software System Element Interfaces Agreed | Requirement Item Implemented, Software System Element Developed |
| Verify it | the verifier | Requirement Item Implemented, Software System Element Developed | Verification Report Passed |
| Land it | the merge queue | Verification Report Passed, Software System Element Developed | Requirement Item Verified, Software System Element Ready, Task Done |

## 3. Rank

A view's rank is the number of other views that depend on it, directly or through others. A build's rank is the highest rank among the views it realizes. Ties go to the lower pull request number. It is worked out when asked and never written on the build record (EE-742).

## 4. Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | A changed checklist reaches a build the next time its state is asked, because no state is stored: [the states](#2-what-a-build-is-after-ready) |
| 2 | answered | The fields are read from the record at the head on each run: [the two answers](#1-two-more-answers-on-a-builds-record) |
| 3 | answered | A push runs the preflight, which tells the states too, and the health run tells them again after a landing; telling starts nothing and writes no record: [the two answers](#1-two-more-answers-on-a-builds-record) |
| 4 | answered | A build that is asked and gives no answer is refused by the name of what is missing: [the two answers](#1-two-more-answers-on-a-builds-record) |
| 5 | not applicable | It waits on no person: `decided_by` names a message already written |
| 6 | answered | The same commit gives the same answer, because every part is a function of the record and what GitHub says of the head: [the states](#2-what-a-build-is-after-ready) |
| 7 | answered | A wrong answer in the record, or a judgement nobody made, is caught by the verifier, which reads the change: [the states](#2-what-a-build-is-after-ready) |
| 8 | answered | It reads only the builds a change carries: [the two answers](#1-two-more-answers-on-a-builds-record) |
| 9 | not applicable | It writes nothing outside the repository |
| 10 | answered | Two builds are judged each on its own record, and their turn follows from their rank: [rank](#3-rank) |
| 11 | answered | A build given up is never merged, so its Task never reads Done: [the states](#2-what-a-build-is-after-ready) |
| 12 | answered | A person decides whether to adopt or build, and the record names the message; code works out the state: [the two answers](#1-two-more-answers-on-a-builds-record) |
