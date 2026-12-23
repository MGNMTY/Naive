# D11 Build readiness: no sentence of a view is lost in silence

Up: [D11 Build readiness](README.md)

State: built in [`check-lost-sentences.ts`](../../../packages/daedalus/src/checks/check-lost-sentences.ts), which the preflight runs on a pull request (build `view-lost-sentences`). It adds no node kind, no record type and no stored fact.

## 1. The defect it closes

On 2026-12-21 a pull request cut 21 views again into one shape. It paraphrased facts away, and nothing said so: every shape check passed, because a view with fewer facts still has all its sections. A script written on the spot found the losses by comparing the sentences of main with the sentences of the branch. That script is now this gate.

## 2. The rule

A pull request that changes a Markdown page of a view owes one line for every sentence of that view it takes away. It gives the line in its body under the heading `Lost sentences`, the way it answers other open work under [`Caught up`](gates-before-work.md#13-the-rule). The rule covers every partition's views, Daedalus's and the shared kernel's, as it covers the A to D views.

A line names the sentence, in double quotes or by the hash the run prints (8 characters of it are enough), then gives one of four reasons and what the reason points at.

| Reason | Means | What code checks |
|---|---|---|
| `moved` and a page | The sentence now stands in another view | the page is a page of a view and holds the sentence at the head |
| `superseded` and a decision id | A decision replaced what it said | the decision is in force at the head |
| `corrected` and what is right now | It was wrong, or it is no longer true | the line says something |
| `duplicate` and a page | Another page still says it | the page exists at the head |

```text
## Lost sentences

- 79b8a97ddc0c corrected: the page's schema is built.
- "No row is bound yet." corrected: DK-1 to DK-4 are bound.
- 4f0c2a9be1d7 moved to docs/master/B2-the-element-contract-icom/README.md
```

The run compares the merge base with the head, so what main added since the branch left is not owed. All pages under the view's folder are read as one set at each end, so a sentence that moves to a sibling page is not lost.

```mermaid
flowchart LR
  P[Pull request changes a page of a view] --> B[Every page of the view at the merge base]
  P --> H[Every page of the view at the head]
  B --> S[Sentences the head does not hold]
  H --> S
  S -->|none| N[nothing lost]
  S --> L{A line for each, with a reason that holds}
  Y[The body, under Lost sentences] --> L
  L -->|yes| D[declared: passes]
  L -->|no| F[undeclared: fails and names each one]
```

## 3. What a sentence is

1. Text is compared without case, white space, line wrap, Markdown marks, link targets, list bullets, table pipes and the closing mark. A changed word, number or comma makes a new sentence, and the old one is lost.
2. A table row is read whole, so a changed cell loses the row and no other row.
3. A fenced block, a diagram or a code sample, is one sentence. A redrawn diagram owes one line.
4. A heading and an HTML comment are no sentence.
5. What a generated block held at the merge base is its generator's, and is not owed ([`check-generated-blocks.ts`](../../../packages/daedalus/src/checks/check-generated-blocks.ts) holds the block to its source).
6. The status header is a table like any other. A pull request that changes its `Implemented` row owes a line for it.

A view is found by its id. A folder renamed under the same id is the same view. When a view's id is gone, its sentences are looked for in the views that are new in the same pull request, so a rename or a split owes only what no new folder holds.

## 4. The eight aspects

| Aspect | Choice |
|---|---|
| Structure | None added. The lines are part of the pull request body, which the squash commit keeps. |
| Behavior | A pull request is `nothing lost`, `undeclared` or `declared`, derived at each run and never stored. |
| Function | Input: the pages of each touched view at both ends, and the body. Output: each lost sentence with its hash, and what is wrong with its line. |
| Effects | Reads git, and one pull request on GitHub. A read that fails stops the run with exit code 2, so the gate fails closed. |
| Derivation | The rule is a pure function of the two page sets and the body, so a test breaks each clause on text in memory. |
| Authority | The gate proves that each loss was named. The independent verifier judges whether a reason is right, and a person settles a disputed fact. |
| Observation | The run prints the count per view and every sentence that has no good line. |
| Purpose | A rewrite of verified text cannot lose a fact without a reader being told. |

## 5. What it cost on merged work

Run on 2026-12-22 over pull requests already on main, each against its parent, with no lines given:

| Pull request | Sentences it would have asked about |
|---|---|
| 1365, the 21 views | 255 |
| 1449, the split into 74 pages | 2 |
| 1445, B14 | 86 |
| 1456, B9 | 3 |
| 1438, D11 | 2 |

## 6. Conditions

The test of every row is `packages/daedalus/src/checks/check-lost-sentences-test.ts`.

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| LS-1 | If a sentence of a view at the merge base is on no page of that view at the head and no line names it, then the gate fails and prints the view, the hash and the sentence. | code predicate | `packages/daedalus/src/checks/check-lost-sentences.ts` `gateOf` |
| LS-2 | If a sentence is on another page of the view, or differs only in what section 3 leaves out, then it is not lost. | code predicate | `packages/daedalus/src/checks/check-lost-sentences.ts` `lostSentences` |
| LS-3 | If a line gives none of the four reasons, or no detail, then the sentence it names is not covered. | code predicate | `packages/daedalus/src/checks/check-lost-sentences.ts` `gateOf` |
| LS-4 | If a line says moved, superseded or duplicate and what it points at does not hold at the head, then the gate fails. | code predicate | `packages/daedalus/src/checks/check-lost-sentences.ts` `gateOf` |
| LS-5 | If a view's folder is renamed or split, then its sentences are looked for in the new folders. | code predicate | `packages/daedalus/src/checks/check-lost-sentences.ts` `pairsOf` |
| LS-6 | If a fenced block changes, then it is lost once, and if a generated block changes, then nothing is owed. | code predicate | `packages/daedalus/src/checks/check-lost-sentences.ts` `sentencesOf` |
| LS-7 | If git or GitHub cannot be read, then the run stops with exit code 2 and the gate does not pass. | code predicate | `packages/daedalus/src/checks/check-lost-sentences.ts` `lostSentencesGate` |
| LS-8 | If a pull request is pushed or its body is edited, then the gate runs, and in a merge group it does not, because a merge group has no body. | code predicate | `packages/daedalus/scripts/preflight.ts` `--lost-sentences` |

## 7. What it does not prove

- That a reason is right, or that a `duplicate` page says the same thing. Those are the verifier's to read.
- That a kept sentence still sits where it makes sense, or that a new sentence is true.
- Anything about a file that is not Markdown: a contract, a model or an `interface.json`.
- Anything about a page outside a view: the index pages, the roadmap, and the build method's models folder.

## 8. Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | The rule runs from the pull request's own checkout, so a changed rule reaches it at its next push: [the eight aspects, Behavior](#4-the-eight-aspects) |
| 2 | answered | Main can change the same view after the branch left; the run reads the merge base, so main's additions are not owed: [the rule](#2-the-rule) |
| 3 | answered | A push or a body edit starts it, and it writes nothing, so it cannot start itself: [conditions](#6-conditions), LS-8 |
| 4 | answered | A body with no heading declares nothing, so every lost sentence fails: [conditions](#6-conditions), LS-1 |
| 5 | not applicable | It waits on no person: it passes or fails in one run |
| 6 | answered | The result is a function of two commits and the body, so a second run gives the same answer: [the eight aspects, Derivation](#4-the-eight-aspects) |
| 7 | answered | A wrong reason is caught by the verifier, not by this gate: [what it does not prove](#7-what-it-does-not-prove) |
| 8 | answered | It reads only the views the change touches: [the eight aspects, Function](#4-the-eight-aspects) |
| 9 | not applicable | It writes only its own check result |
| 10 | answered | Two pull requests that rewrite one view each answer for their own losses, and the catch-up gate makes them read each other: [the catch-up gate](gates-before-work.md#1-the-catch-up-gate) |
| 11 | answered | A view retired whole owes a line for each sentence no new view holds: [what a sentence is](#3-what-a-sentence-is) |
| 12 | answered | Any author writes the lines; the verifier and a person judge them: [the eight aspects, Authority](#4-the-eight-aspects) |
