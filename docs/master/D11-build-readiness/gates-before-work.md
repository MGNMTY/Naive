# D11 Build readiness: the overlap list, and the twelve questions on every page

Up: [D11 Build readiness](README.md)

State: part 2 is built. Part 1 is built in [`catch-up.ts`](../../../packages/daedalus/scripts/catch-up.ts), except reading unmerged branches that have no pull request, and the count per view on the roadmap (item 3 of part 5). Those two are not built. Torian asked for both on 2026-12-21 ([EE-485](../../decisions/EE-485.json)). Since 2026-12-29 no check asks a pull request to answer the list of part 1 ([EE-777](../../decisions/EE-777.json)).

The overlap list (part 1) shows an author the other open work on a topic. The page gap table (part 2) carries the twelve gap questions from a view's README to every page under the view. Neither adds a node kind, a record type or a stored fact.

A gate reads the body when a pull request rewrites a view: [no sentence of a view is lost in silence](lost-sentences.md).

## 1. The overlap list

### 1.1 What it is for

On 2026-12-21 a design was written for work that open pull requests and decided views already held: the import request, the noun kind, the trigger cycle model. The six gates of [the readiness table](README.md#build-readiness-table-derived-never-stored) read only main and the pull request itself. None of them reads the other open pull requests. An author asks for this list before work starts.

### 1.2 What a topic is

A pull request's topic is a set of views, computed and never typed:

1. every view its build records realize (the `realizes` field, the edge gate 1 already reads), and
2. every view whose folder it changes.

A pull request that stands on another branch counts its own change alone. When it has merged a newer main than that branch holds, what main changed is left out.

Two pull requests overlap when their topics share a view. A pull request also overlaps one that changes a member its views use: a kind contract or a provided face named by a `uses` edge in the view's `interface.json` ([the view interface check](../daedalus/interfaces/README.md)).

Sharing a file is not the rule. Measured on the 15 pull requests open on 2026-12-21 at 15:30Z: 58 pairs share a file, and most of those share only a registry file such as the list of tests, which says nothing about the work. By the rule above 8 pairs overlap, on two views: the element contract view (4 pull requests) and the programs view (3 pull requests). Those 8 are the pairs whose authors had to read each other.

### 1.3 No answer is asked for

From 2026-12-21 to 2026-12-29 a pull request had to answer each overlap with a line in its body, and the preflight failed without it. That is gone ([EE-777](../../decisions/EE-777.json)). A pull request says nothing about the others, and none waits for another one's text. The merge queue tests each pull request joined with what lands before it. [`CatchUp.tla`](../daedalus/models/catch-up/README.md) is the model of the old rule, and it stays only while the pinned release of the kit runs it.

### 1.4 The eight aspects

| Aspect | Choice |
|---|---|
| Structure | None added. The topic is read from build records and view folders. |
| Behavior | None: the list has no state and holds nothing up. |
| Function | Input: a set of views, or a pull request and its topic, and the open pull requests with theirs. Output: the list of what overlaps. |
| Effects | One listing of the open pull requests from GitHub at the entry point, and their changed files and build records from git at the listed commits. The rule itself is a pure function of those inputs, so a test can break each clause. A read that fails stops the run with exit code 2, and never prints an empty list. |
| Derivation | The list of overlaps is computed on every run. The same function runs with a set of views or with a pull request. |
| Authority | It decides nothing. The author reads it, and a person settles two pull requests that claim the same work. |
| Observation | The run prints each overlapping pull request with its age, its author and the views shared, and then the count of open pull requests per view. |
| Purpose | Work never starts blind to open work on the same views (Torian, 2026-12-21: "you should have read the PRs and checked them against main"). |

### 1.5 Runtime view: an agent starts a build on the programs view

```mermaid
sequenceDiagram
  box Local
    participant A as Agent
  end
  box GitHub
    participant O as Open pull requests
  end
  A->>O: asks what is open on the programs view, before writing
  alt GitHub does not answer
    O-->>A: the run stops with exit code 2
  else GitHub answers
    O-->>A: three pull requests, each with the views shared
    A->>A: reads them, then writes its build
  end
```

1. Trigger: an agent takes a build that realizes the programs view. Where: the agent's machine.
2. The agent asks for the list. The command reads GitHub and writes nothing. Node touched: none.
3. Failure path: GitHub does not answer. The run stops with exit code 2, so nobody takes a missing list for an empty one.
4. End state: the agent has read each listed pull request and writes its build. Nothing is recorded.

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
| CU-6 | If GitHub cannot be read, then the run stops with exit code 2 and prints no list. | code predicate | `packages/daedalus/scripts/catch-up.ts` `overlapsOf` |
| CU-7 | If the list is asked for a set of views before any pull request exists, then it gives the same overlaps as for a pull request with those views. | code predicate | `packages/daedalus/scripts/catch-up.ts` `overlaps` |
| PG-1 | If a page under a view has neither its own gap table nor a covering line, and is not listed as missing, then the check fails. | code predicate | `packages/daedalus/src/checks/check-gap-table.ts` `pageErrors` |
| PG-2 | If a page holds a sequence diagram, a state diagram, a model link or a conditions table, then a covering line does not meet the rule. | code predicate | `packages/daedalus/src/checks/check-gap-table.ts` `pageErrors` |
| PG-3 | If a page's covering line points at a view with no table, then the page is not covered. | code predicate | `packages/daedalus/src/checks/check-gap-table.ts` `pageErrors` |
| PG-4 | If a page's own table breaks the shape, then the check reports it the way it reports a view's. | code predicate | `packages/daedalus/src/checks/check-gap-table.ts` `pageErrors` |
| PG-5 | If a page's own table has an open row, then both checks fail until the ledger holds an entry for it and pass once it does, and an entry whose row is gone fails as stale. | code predicate | `packages/daedalus/src/checks/check-not-built.ts` `openRowItems` |

## 4. Gap table

The twelve questions, for the overlap list. The page gap table of part 2 is a check over files with no life of its own, so it adds no row.

| # | State | Answer |
|---|---|---|
| 1 | answered | The rule ships with the kit and the kit is pinned: [Monotonic baselines and the pin](README.md#quality) |
| 2 | answered | Another pull request's topic can change after the list was read; the next run shows it, and the merge queue tests the joined tree: [no answer is asked for](#13-no-answer-is-asked-for) |
| 3 | answered | An author starts it. It reads and never writes, so it cannot start itself: [the runtime view](#15-runtime-view-an-agent-starts-a-build-on-the-programs-view) |
| 4 | answered | A build record that cannot be read at another head lists that pull request anyway: [`catch-up.ts`](../../../packages/daedalus/scripts/catch-up.ts) |
| 5 | answered | No person is waited on. A pull request left open stays on every later list, and the count per view shows the pile: [the eight aspects, Observation](#14-the-eight-aspects) |
| 6 | answered | The list is a function of the open pull requests and the topic, so a second run gives the same answer: [the eight aspects, Derivation](#14-the-eight-aspects) |
| 7 | answered | A view nobody named is not found. The list names what shares a view or a used contract, and nothing else: [what a topic is](#12-what-a-topic-is) |
| 8 | answered | GitHub's API is asked for one listing, a page for each hundred open pull requests, and git reads each one at its listed commit, so a run stays inside the limit every run shares: [what a topic is](#12-what-a-topic-is) |
| 9 | not applicable | The list reads GitHub and writes nothing |
| 10 | answered | Two pull requests reaching one view at once each show in the other's list, and nothing makes either wait: [no answer is asked for](#13-no-answer-is-asked-for) |
| 11 | answered | A pull request closed part way drops from every list: [what a topic is](#12-what-a-topic-is) |
| 12 | answered | Anyone may ask for the list, and it gives nobody a right: [the eight aspects, Authority](#14-the-eight-aspects) |

## 5. Open builds, in order

Built: the page gap table of part 2, with 63 pages listed (build `page-gap-table`), and the ledger entry of a page's open row (build `page-open-rows`).

1. The overlap list as a command, from views or from a pull request (CU-1, CU-2, CU-7). Built: build `catch-up-overlap-list`.
2. It reads the open pull requests at the commits one listing named. Built: build `open-pulls-by-git`.
3. The count of open pull requests and unmerged branches per view on the roadmap, beside the review budget that is decided and not built ([EE-333](../../decisions/EE-333.json)).
