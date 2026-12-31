# D11 Build readiness: the commit gate

Up: [D11 Build readiness](README.md)

State: built ([EE-787](../../decisions/EE-787.json)).

Two rules. Code is committed only when a build record covers it. It lands only when a test that holds a rule ran it.

## 1. At a commit

Git asks [`hooks/pre-commit`](../../../packages/daedalus/scripts/ship/hooks/pre-commit) before every commit, and `npm install` points git at that folder. The hook asks the preflight about what is staged, joined with the branch's earlier commits and compared with the repository's main branch: gates 1 to 3 of [the readiness table](README.md#build-readiness-table-derived-never-stored), and whether each new record names its design or says why it has none. It reads git and runs no test, because a test may come later in the same change ([EE-778](../../decisions/EE-778.json)). A change of documents alone is not asked.

## 2. Before it lands

Gate 6 already runs each acceptance test at the head. It now also reads, from Node's own coverage, which functions each test ran. A function the change adds or edits has to be run by a passing test that a build record of the change ties to a rule. A function that only lost lines is edited too; one taken out whole leaves nothing to run. The two forms of that tie:

- `edge_cases` in the spec: the rule's source, the case and the test file.
- `already_held` in the record: the same three, for a rule whose test main already has.

The preflight prints, for each changed file, the functions that ran and the rules their tests hold. It names each function that did not run.

What owes a test is a function in our own code under `packages/` or `scripts/`. Tests, uses, designs, configurations and generated declarations owe none, and neither does a constant or a type.

## 3. Runtime view: a function no test calls

```mermaid
sequenceDiagram
  box Local
    participant A as Author
    participant G as git
    participant P as Preflight
  end
  A->>G: commits code
  G->>P: may this be committed?
  P-->>A: no: no build record covers it
  A->>G: commits the record with the code
  G->>P: may this be committed?
  P-->>G: yes
  A->>P: runs the gates before a push
  P->>P: runs the build's tests and reads which functions ran
  P-->>A: no: this function never ran
  A->>P: adds a case that calls it, and runs the gates again
  P-->>A: ready, with the rules the tests hold
```

1. Trigger: the author commits a change to code. Where: the author's machine.
2. The preflight reads the staged files as a commit no branch holds. Node touched: `build`, in state `unplanned` or `designed`. Git refuses the commit.
3. The author writes the record and its five-step line, and commits them with the code.
4. Failure path: a test loads the file and never calls the function, the bug path of [`loadedonly.cfg`](../daedalus/models/commit-gate/README.md). The build is `encoded` and does not go up.
5. End state: the build is `ready`. GitHub runs the same preflight on the pull request. A merge group is not asked again which functions ran, because its pull requests were.

## 4. Conditions

Every row's test is `packages/daedalus/scripts/commit-gate-test.ts`.

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| CG-1 | If staged code is covered by no build record of the branch, then git refuses the commit. | code predicate | `packages/daedalus/scripts/preflight.ts` `stagedCommit` |
| CG-2 | If a new build record neither names a design nor says why it has none, then git refuses the commit. | code predicate | `packages/daedalus/scripts/preflight.ts` `designNodes` |
| CG-3 | If a commit joins main, then nothing is asked about the code main brings. | code predicate | `packages/daedalus/scripts/preflight.ts` `stagedCommit` |
| CG-4 | If no passing test ran a function the change adds or edits, then the build is not ready. | code predicate | `packages/daedalus/scripts/preflight.ts` `ranNodes` |
| CG-5 | If the only test that ran it is tied to no rule, then the build is not ready. | code predicate | `packages/daedalus/scripts/preflight.ts` `rulesByTest` |

## 5. What it does not show

- That the test asserts the right thing. A test that calls a function and checks nothing passes here. The reader of the change judges that.
- Which one rule asked for a function. A test file that holds several rules ties the function to all of them.
- That a source a record names is there. `source` is text.
- Every line. A branch of a function no test took is not named.
- A commit made with git's hooks turned off. The preflight asks for the record on the pull request.

## 6. Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | The rule is the checkout's own, so a branch meets a new rule when it joins main: [at a commit](#1-at-a-commit) |
| 2 | answered | Main moving can take a decision out of force, and the next commit and the merge group are asked again: [the readiness table](README.md#build-readiness-table-derived-never-stored) |
| 3 | answered | Git starts it at a commit, and the push command and GitHub's workflow start the preflight: [the runtime view](#3-runtime-view-a-function-no-test-calls) |
| 4 | answered | With no main branch to compare with, the commit is refused and the reason is given: [the test](../../../packages/daedalus/scripts/commit-gate-test.ts) |
| 5 | not applicable | No person or outside party answers it |
| 6 | answered | It is worked out from git on every run, so a second run gives the same answer: [at a commit](#1-at-a-commit) |
| 7 | answered | What it cannot see is listed: [what it does not show](#5-what-it-does-not-show) |
| 8 | answered | The commit's question starts no test, and the preflight runs a further test only while a function has not run: [`runTheRest`](../../../packages/daedalus/scripts/preflight.ts) |
| 9 | not applicable | It reads git and runs tests in a temporary checkout. Nothing leaves the machine |
| 10 | answered | Each run has its own temporary checkout and coverage folder: [`runAt`](../../../packages/daedalus/scripts/preflight.ts) |
| 11 | answered | A run that is stopped has answered nothing, so git does not commit and the push does not go up: [at a commit](#1-at-a-commit) |
| 12 | answered | It gives nobody a right. A person agrees the view, the decision and the spec the gates read: [Authority](README.md#authority) |
