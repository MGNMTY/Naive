# D11 Build readiness: two gates before work starts

Up: [D11 Build readiness](README.md)

State: part 2 is built. Part 1 is built in [`catch-up.ts`](../../../packages/daedalus/scripts/catch-up.ts), which the preflight runs, except reading unmerged branches that have no pull request, and the count per view on the roadmap (item 3 of part 5). Those two are not built. Torian asked for both gates on 2026-12-21 and said to build them ([EE-485](../../decisions/EE-485.json)).

This page adds two rules to the preflight. The catch-up gate (part 1) makes every pull request answer the other open work on its topic. The page gap table (part 2) carries the twelve gap questions from a view's README to every page under the view. Neither adds a node kind, a record type or a stored fact.

A third gate reads the same body when a pull request rewrites a view: [no sentence of a view is lost in silence](lost-sentences.md).

## 1. The catch-up gate

### 1.1 The defect it closes

On 2026-12-21 a design was written for work that open pull requests and decided views already held: the import request, the noun kind, the trigger cycle model. The read that would have found them was a habit, and a habit is not a gate. The six gates of [the readiness table](README.md#build-readiness-table-derived-never-stored) read only main and the pull request itself. None of them reads the other open pull requests.

### 1.2 What a topic is

A pull request's topic is a set of views, computed and never typed:

1. every view its build records realize (the `realizes` field, the edge gate 1 already reads), and
2. every view whose folder it changes.

A pull request that stands on another branch counts its own change alone. When it has merged a newer main than that branch holds, what main changed is left out.

Two pull requests overlap when their topics share a view. A pull request also overlaps one that changes a member its views use: a kind contract or a provided face named by a `uses` edge in the view's `interface.json` ([the view interface check](../daedalus/interfaces/README.md)).

Sharing a file is not the rule. Measured on the 15 pull requests open on 2026-12-21 at 15:30Z: 58 pairs share a file, and most of those share only a registry file such as the list of tests, which says nothing about the work. By the rule above 8 pairs overlap, on two views: the element contract view (4 pull requests) and the programs view (3 pull requests). Those 8 are the pairs whose authors had to read each other.

A branch with no pull request that is ahead of main counts the same way, by the view folders it changes. A branch with no common history with main cannot be read this way and is always listed.

### 1.3 The rule

Every pair of pull requests that overlap has one line, in the body of either, under the heading `Caught up` ([EE-629](../../decisions/EE-629.json)). An unmerged branch has no body, so the pull request it overlaps writes the line. A line names the other by number or branch name, gives one of three answers, and gives a reason in a sentence.

| Answer | Means | The gate also holds until |
|---|---|---|
| `independent` | The two change different things, and the reason says which | nothing more |
| `after` | This one builds on the other, which lands first | the other is merged |
| `replaces` | This one makes the other unnecessary | the other is closed |

The gate fails when an overlapping pull request has no line in either body, when a line has no reason, or when an `after` or `replaces` line still waits. A waiting line holds only the pull request that wrote it. A line that names something no longer open is ignored.

The rule holds both ways. Until one of two overlapping pull requests has written the line, neither passes, whichever opened first. Once it is there it counts for both, so a new pull request that opens with its lines holds no older one up. A check that ran before the line was written runs again. The gate runs on every push and on every edit of the body. It does not run in the merge group, because a merge group has no body; [the model](#15-model) shows that the push rule alone is enough.

### 1.4 The eight aspects

| Aspect | Choice |
|---|---|
| Structure | None added. The topic is read from build records and view folders; the answers are lines of the pull request body, which the squash commit keeps. |
| Behavior | A pull request is `nothing owed`, `unanswered` or `caught up`, derived at each run and never stored on main. |
| Function | Input: this pull request's topic, the open pull requests and branches with their topics, the body. Output: the list of what overlaps, and the lines that are missing or waiting. |
| Effects | One read of GitHub at the entry point (open pull requests, their changed files, their build records at their heads). The rule itself is a pure function of those three inputs, so a test can break each clause. A read that fails stops the run with exit code 2, so the gate fails closed. |
| Derivation | The list of overlaps is computed on every run. The same function, run with a set of views in place of a pull request, prints the list before any work starts. |
| Authority | The gate proves that each overlap was named and answered. It cannot prove an answer is right: the independent verifier reads the lines, and a person settles two pull requests that claim the same work. No agent closes another agent's pull request by this gate. |
| Observation | The run prints each overlapping pull request with its age, its author and the views shared. The count of open pull requests and unmerged branches per view is printed with it, so a pile shows where it is. |
| Purpose | Work never starts blind to open work on the same views (Torian, 2026-12-21: "you should have read the PRs and checked them against main"). |

### 1.5 Model

[`CatchUp.tla`](../daedalus/models/catch-up/CatchUp.tla) models two pull requests that may come to touch one topic. The gate result is computed on a push and kept until the next push, as a check run is. A push may add a line or take one back. The rule `NoBlindPair` says: two pull requests that touched one topic while both were open never both merge unless one answered the other, or the later one's gate last ran with the earlier one already on main.

| Config | Rule left out | Result |
|---|---|---|
| `cu-design.cfg` | none | holds in 154 distinct states, depth 8 |
| `cu-open-only.cfg` | the gate runs on every push | `NoBlindPair` breaks in 5 steps |
| `cu-newer-only.cfg` | both are held until one has answered | `NoBlindPair` breaks in 5 steps |

Both bug paths are the same five steps. The first pull request opens on another topic. The second opens on the topic and owes nothing, because nothing else touches it. The first then pushes a change that reaches the topic. With the gate run only at opening, that push is never checked. With only the newer one asked, the older one's push passes, and the newer one's earlier pass stands. Asking only the newer one has a second hole the model does not hold: when one changes a kind contract the other's view uses, only the other lists the overlap, and if that is the older one nobody is asked. Both merge and neither read the other.

```mermaid
stateDiagram-v2
  [*] --> NothingOwed: opens, topic empty or nothing overlaps
  [*] --> Unanswered: opens, something overlaps
  NothingOwed --> Unanswered: a push reaches a shared view
  Unanswered --> CaughtUp: every overlap has a line in one of the two bodies
  CaughtUp --> Unanswered: its own push finds a new overlap
  Unanswered --> NothingOwed: the other merges or closes
  CaughtUp --> [*]: merges
  NothingOwed --> [*]: merges
```

### 1.6 Runtime view: an agent starts a build on the programs view

```mermaid
sequenceDiagram
  box Local
    participant A as Agent
  end
  box GitHub
    participant PR as Its pull request
    participant PF as Preflight
    participant O as Other open pull requests
  end
  A->>O: asks what is open on the programs view, before writing
  O-->>A: three pull requests, each with the views shared
  A->>PR: opens with a Caught up line for each
  PR->>PF: the gate runs
  PF->>O: reads topics at their heads
  alt a line is missing
    PF-->>PR: fails, names each pair with no line
  else an after line waits
    PF-->>PR: fails until the other is merged
  else every overlap answered
    PF-->>PR: caught up
  end
```

1. Trigger: an agent takes a build that realizes the programs view. Where: the agent's machine.
2. The agent asks for the list. The command reads GitHub and writes nothing. Node touched: none.
3. The agent reads each listed pull request, writes its build, and opens its pull request with the lines. Node: the `build` node, state `designed` or later.
4. The preflight job runs the gate on that push and on each later push or body edit. Where: GitHub Actions. It reads the other pull requests and writes only its check result.
5. Failure path, from `cu-open-only.cfg`: an older pull request that did not touch the programs view pushes a change that does. Its own push runs the gate, finds this pull request, and fails until one of the two carries a line. The design refuses the bug path at that step.
6. End state: every pair of overlapping pull requests has a line from one of the two. The person sees the answers in each body and in each squash commit.

### 1.7 Today's open work

When the gate lands, the pull requests then open carry no lines. Their numbers go on a list that may only shrink, and a listed pull request is not asked for lines of its own. A pair with a listed one still needs its line, from the other or from the listed one. A number leaves the list when its pull request merges or closes.

## 2. The twelve questions on every page

### 2.1 The defect it closes

Until this part was built, [the gap table check](../README.md#gap-table) read a view's README and nothing else. A design written as a page under a view was not read. Measured on main on 2026-12-21: 46 pages under views, and none has a table of its own that the check could read. One holds a copy of a kind's table. The page on what one action sets off and the page on the noun kind each have the twelve rows, but under a heading the check does not look for.

### 2.2 The rule

Every page under a view (a Markdown file beside the README) is a subject of the check, named by its view and file. A kind's table stays in the view's README, where the check reads it today, and a heading on a page that names a kind is not the page's table. A page meets the rule in one of two ways.

1. It has its own table, in the shape the check already holds views to: a heading that holds "Gap table", the three columns, rows 1 to 12, and each row answered with a link, not applicable with a reason, or open with an owner in the not-built ledger. The ledger's check, [`check-not-built.ts`](../../../packages/daedalus/src/checks/check-not-built.ts), reads the open rows of these tables and no other line of a page.
2. It carries one line that says the view's table covers it, with a link to that table.

The second way is refused for a page that describes behavior. Code decides that from the page itself: it holds a sequence diagram, a state diagram, a link to a model file, or a conditions table. Such a page states things that can go wrong in time, so it answers the twelve questions itself. On main today 18 of the 46 pages describe behavior and 28 do not.

A page whose covering line points at a view with no table is not covered.

### 2.3 Today's pages

The 63 pages without a readable table (46 when measured, 17 more once the 21 remaining views landed) are on a list of their own beside the one the check keeps for views and kinds, and it may only shrink. A new page is not on the list, so it meets the rule in the pull request that adds it. This page has its table in part 4.

## 3. Conditions

Each condition this page states, with its test ([the conditions rule](../daedalus/architecture-standard/conditions.md)). Every row is bound; the test of PG-1 to PG-4 is `packages/daedalus/src/checks/check-gap-table-pages-test.ts`, and the test of PG-5 is `packages/daedalus/src/checks/check-not-built-pages-test.ts`.

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| CU-1 | If two open pull requests realize or change the same view, then each one's list of overlaps holds the other. | code predicate | `packages/daedalus/scripts/catch-up.ts` `overlaps` |
| CU-2 | If two pull requests share only files and no view, then neither is in the other's list. | code predicate | `packages/daedalus/scripts/catch-up.ts` `overlaps` |
| CU-3 | If two overlapping pull requests have no whole line for each other in either body, then the gate of each fails and names the other; a line in one body counts for both, and a line of its own with no reason still fails. | code predicate | `packages/daedalus/scripts/catch-up.ts` `gateOf` |
| CU-4 | If a line says `after` and the other is not merged, or says `replaces` and the other is not closed, then the gate fails. | code predicate | `packages/daedalus/scripts/catch-up.ts` `gateOf` |
| CU-5 | If a push makes a pull request reach a view another open one holds, then that push's run fails until the line is there. | model invariant `NoBlindPair` | `cu-design.cfg` |
| CU-6 | If GitHub cannot be read, then the run stops with exit code 2 and the gate does not pass. | code predicate | `packages/daedalus/scripts/catch-up.ts` `catchUpGate` |
| CU-7 | If the list is asked for a set of views before any pull request exists, then it gives the same overlaps the gate would. | code predicate | `packages/daedalus/scripts/catch-up.ts` `overlaps` |
| CU-8 | If a pull request is on the list of today's open work, then it is not asked for lines, and the list never grows. | code predicate | `packages/daedalus/scripts/catch-up.ts` `gateOf` |
| PG-1 | If a page under a view has neither its own gap table nor a covering line, and is not listed as missing, then the check fails. | code predicate | `packages/daedalus/src/checks/check-gap-table.ts` `pageErrors` |
| PG-2 | If a page holds a sequence diagram, a state diagram, a model link or a conditions table, then a covering line does not meet the rule. | code predicate | `packages/daedalus/src/checks/check-gap-table.ts` `pageErrors` |
| PG-3 | If a page's covering line points at a view with no table, then the page is not covered. | code predicate | `packages/daedalus/src/checks/check-gap-table.ts` `pageErrors` |
| PG-4 | If a page's own table breaks the shape, then the check reports it the way it reports a view's. | code predicate | `packages/daedalus/src/checks/check-gap-table.ts` `pageErrors` |
| PG-5 | If a page's own table has an open row, then both checks fail until the ledger holds an entry for it and pass once it does, and an entry whose row is gone fails as stale. | code predicate | `packages/daedalus/src/checks/check-not-built.ts` `openRowItems` |

## 4. Gap table

The twelve questions, for the catch-up gate. The page gap table of part 2 is a check over files with no life of its own, so it adds no row.

| # | State | Answer |
|---|---|---|
| 1 | answered | The rule ships with the kit and the kit is pinned, so a changed rule reaches a pull request at its next run: [Monotonic baselines and the pin](README.md#quality) |
| 2 | answered | Another pull request's topic can change after it was answered; the gate runs again on every push of either: [the model](#15-model), `cu-open-only.cfg` |
| 3 | answered | A push or a body edit starts it. It reads and never writes, so it cannot start itself: [the rule](#13-the-rule) |
| 4 | answered | A body with no heading answers nothing, and a build record that cannot be read at another head lists that pull request anyway: [the eight aspects, Effects](#14-the-eight-aspects) |
| 5 | answered | No person is waited on. A pull request left open stays on every later list, and the count per view shows the pile: [the eight aspects, Observation](#14-the-eight-aspects) |
| 6 | answered | The gate is a function of the open pull requests and the body, so a second run gives the same answer: [the eight aspects, Derivation](#14-the-eight-aspects) |
| 7 | answered | A wrong `independent` is not caught by this gate. The verifier reads the lines and the merge queue tests the merged tree: [the eight aspects, Authority](#14-the-eight-aspects) |
| 8 | answered | GitHub's API is asked for one listing, a page for each hundred open pull requests, and git reads each one at its listed commit, so a run stays inside the limit every run shares: [what a topic is](#12-what-a-topic-is) |
| 9 | not applicable | The gate reads GitHub and writes only its own check result |
| 10 | answered | Two pull requests reaching one view at once is the case the model checks: [the model](#15-model), `cu-newer-only.cfg` |
| 11 | answered | A pull request closed part way drops from every list, and a line that names it is ignored: [the rule](#13-the-rule) |
| 12 | answered | Any author writes the lines; only the verifier and a person judge them: [the eight aspects, Authority](#14-the-eight-aspects) |

## 5. Open builds, in order

Built: the page gap table of part 2, with 63 pages listed (build `page-gap-table`), and the ledger entry of a page's open row (build `page-open-rows`).

1. The overlap list as a command, from views or from a pull request (CU-1, CU-2, CU-7). Built: build `catch-up-overlap-list`.
2. The gate in the preflight job, with the body edit as a trigger and the list of today's open work (CU-3 to CU-6, CU-8). One line serves a pair: build `one-line-serves-a-pair` (EE-629). Built: build `catch-up-gate`, the list in [`catch-up-excused.json`](../../../packages/daedalus/scripts/catch-up-excused.json). It reads the open pull requests at the commits one listing named: build `open-pulls-by-git`.
3. The count of open pull requests and unmerged branches per view on the roadmap, beside the review budget that is decided and not built ([EE-333](../../decisions/EE-333.json)).

## 6. The failing test comes first

- **The first commit comes before the code:** A new build whose failing test was committed after its code is refused (EE-698).
  The preflight reads three signs in git: the two commits are two seconds apart or less, finished code was taken out and put back, or no code follows the first commit on its own line ([`first-commit.ts`](../../../packages/daedalus/scripts/first-commit.ts)).
  Work whose code existed on 2026-12-28 at 04:38Z merges when its record names EE-698 and says how it was made.
  Where its commits were made again since, the record names the commit or pull request that holds the older code, and the reviewer looks there.
  It does not prove that a test was written first: work cut into commits some minutes apart shows no sign.
- **The failing test is pushed alone:** A build pushes its failing test and its record before any of its code, and GitHub's own log of pushes shows it (EE-703).
  The preflight reads that log for the pull request's branch ([`first-push.ts`](../../../packages/daedalus/scripts/first-push.ts)).
  It asks builds whose first commit is from after 2026-12-28 at 08:19Z.
  Somebody who writes the code first and holds it back still passes.
