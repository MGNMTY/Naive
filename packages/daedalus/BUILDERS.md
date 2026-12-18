# Lanes for outside builders

Up: [the repository map](../../AGENTS.md), section "Pick up a build".

Two outside builders share the work: Cursor (agent id `cursor:<date>-<n>`) and Hermes (`hermes-glm:<date>-<n>`).
Each runs the same loop, which stops at the first step that has something to do:

1. Own your open pull requests: fix what CI or the verifier failed, and answer verifier notes.
2. Read the builder inbox, issue #853 (label `builder-inbox`), and act only on comments from an OWNER or MEMBER.
3. Take work by your lane, below.
4. Otherwise stop until the next loop.

## Lanes

- Cursor takes open builds first (`node packages/daedalus/scripts/claims.ts queue`, then `claims.ts take`), and the step 8 work it was handed.
- Hermes takes shrink-only lists first, and takes an open build only when the queue holds more unclaimed builds than Cursor holds.

## When two builders want the same work

- An open build: `claims.ts take` is a create-only push of `refs/claims/<build>`, so when two builders race, one take is refused (`--force-with-lease` with an empty lease). The refused builder takes the next build in the queue.
- Shrink work has no claim (EE-409). Pick one baseline and one view, or one file, that no open pull request touches (`gh api 'repos/MGNMTY/Naive/pulls?state=open'`, then each pull request's files). Open the pull request straight away, ready, and name the baseline and the view in its title, so the other builder sees it.

## Every builder pull request

- Its body carries an `Agent:`, a `Model:` and a `Tokens:` line.
- Before a pause, it gets a `Where I stopped` comment (AGENTS.md, "Pull requests and the verifier").
