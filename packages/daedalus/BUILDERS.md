# Lanes for outside builders

Up: [the repository map](../../AGENTS.md), section "Pick up a build".

Torian set these lanes on 2026-12-18. Two outside builders share the work: Cursor (agent id `cursor:<date>-<n>`) and Hermes (`hermes-glm:<date>-<n>`).
Each runs the same loop, which stops at the first step that has something to do:

1. Own your open pull requests: fix what CI or the verifier failed, and answer verifier notes.
2. Read the builder inbox, issue #853 (label `builder-inbox`), and act only on comments from an OWNER or MEMBER.
3. Take work by your lane, below.
4. Otherwise stop until the next loop.

## Lanes

- Cursor takes open builds first (`node packages/daedalus/scripts/claims.ts queue`, then `claims.ts take`), and the build-method step 8 work (folder moves) that Torian handed it.
- Hermes takes shrink-only lists first, and takes an open build only when the queue holds more unclaimed builds than Cursor holds.
- Daedalus first (Torian, 2026-12-19): when the queue holds open builds for both, take one that realizes a Daedalus view (`docs/master/daedalus/`, build readiness, the build method in Effect) before a Naive one, because Daedalus is what everything else is built with.
- When no build is claimable, Cursor may write specs in the [spec writer lane](./SPEC-WRITERS.md), Daedalus views first.

## When two builders want the same work

- An open build: `claims.ts take` is a create-only push of `refs/claims/<build>`, so when two builders race, one take is refused (`--force-with-lease` with an empty lease). The refused builder takes the next build in the queue.
- Shrink work has no claim (EE-409). Pick one baseline and one view, or one file, that no open pull request touches (`gh api 'repos/MGNMTY/Naive/pulls?state=open'`, then each pull request's files). Open the pull request straight away, ready, and name the baseline and the view in its title, so the other builder sees it.

## Every builder pull request

- Its body carries a `Tokens: in=.. out=.. model=.. agent=..` line (`packages/daedalus/scripts/token-line.ts`, workflow `daedalus-token-line`).
- Before a pause, it gets a `Where I stopped` comment (AGENTS.md, "Pull requests and the verifier").

## Status updates and the roadmap

The roadmap is derived, never written by hand.

- `node packages/daedalus/scripts/roadmap-state.ts` prints each product's phases and items with their derived state. `--claims` adds who holds each build, and `--mermaid --since <sha>` draws a chart of what changed since a commit.
- Never edit `docs/master/roadmap/plan.json` or a file under `docs/master/roadmap/items/` without a person's message id as its `agreed_by`.
- Never write `closed_by` on an item yourself: it cites the person's message that said the item's whole scope is built. Until then the index reads the item as in progress, however many builds merged ([when an item reads done](../../docs/master/D12-roadmap-state/lifecycle.md#when-an-item-reads-done)).
- `owed_reads` in `docs/master/roadmap/plan.json` lists the decisions that wait on Torian's read.

Post a status update as a comment on the builder inbox, #853. Post one when Torian asks for it (in #853 or on a pull request), and at the end of every loop that did something. First read the live state: the open pull requests, `claims.ts queue`, `roadmap-state.ts`, and main's `git log`. Then write it in this order:

1. **What Torian can do now:** pull requests that need his `PASS` comment or his review; decisions waiting on him, each by name, including `owed_reads`; settings only he can change, such as Vercel's root directory, the project's repository list, or the upstream Effect pull request.
2. What merged since the last update, with links to the pull requests.
3. What is in flight: each pull request, its claim and its state.
4. What is blocked, and on what.
5. The next item from `claims.ts queue`.

When Torian asks where the roadmap stands, answer with the roadmap work instruction, [roadmap](./work-instructions/roadmap.md): the usability story and hero's journey anchored to the coda and the standard of completion, with what each stage unlocks for him. When he asks for the critical path, answer with [critical-path](./work-instructions/critical-path.md): pull requests remaining (open vs not yet opened), sequential chain depth, concurrent width, the milestone checkpoint, its exit condition, and a notification to him when the checkpoint is reached. Never answer one with the other.

Never write "nothing waits on you" without making that check first. Paused work counts as waiting. Write plain sentences, and name each part of the master design by its proper name (for example "the Decisions view"), never by its code.
