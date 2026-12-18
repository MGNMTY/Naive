# ship

Up: [daedalus](../../README.md)

Outside the box: how fast the repository that builds Naive ships, not anything in a business's graph.

It realizes [D11](../../../../docs/master/D11-build-readiness/README.md) and sits in the product zone ([`module.json`](./module.json)). It measures how fast this repository ships, straight from GitHub, for the ship loop (`.claude/skills/ship-loop/SKILL.md`) and the ship steward (`.github/workflows/ship-steward.yml`).

`bash packages/daedalus/scripts/ship/cycle-times.sh <owner/repo> [since YYYY-MM-DD]` prints three things: the median, p90 and max hours from opened to merged for PRs merged since the date; the open PRs, oldest first, where anything over 24 hours is backlog; and each CI workflow's run count, median and max minutes, failures and cancellations. It needs `gh`, signed in, and `jq` on the path, which it calls directly to add the run windows up. The default `since` is seven days ago.

The runs API returns at most 1000 results for any `created` filter, so the runs are read one UTC day at a time and summed: a seven-day window is eight queries, each well under the cap, and a day that reaches the cap is named in the output as undercounting. `CI_RUN_CHUNK` lowers the per-day cap, which is how that warning is tested.

`packages/daedalus/scripts/ship/pr-watchdog.ts` holds the PR watchdog's rules (EE-347), and `.github/workflows/pr-watchdog.yml` applies them every 15 minutes. A required check (`test`, `docs-required`, `verifier`) that stopped (cancelled, or the verifier gave no verdict) is re-run, up to its third attempt. A pull request with auto-merge on and every rule met that GitHub has not merged 15 minutes after its push is merged, pinned to that head (2026-12-16: #675 sat clean with auto-merge on and did not merge). A required check that never started or hangs, a red required check or FAIL verdict (naming the failing jobs), and a green pull request with auto-merge off get one comment per head, which wakes the agent that owns the pull request, or shows on the next look of an owner that gets no PR events, such as a local model. The watchdog never fixes a red check. Every open pull request carries one label saying who it waits on (`waitingOn`): `waiting: ci` (test or docs-required not passed yet), `waiting: verifier` (both passed, no verdict yet), `waiting: author` (a red check, a FAIL, a conflict with main, or green with auto-merge off) or `waiting: merge`. Drafts and pull requests labelled `hold` are left alone and lose their waiting label. `node packages/daedalus/scripts/ship/pr-watchdog-test.ts` tests the rules.

The merge queue in front of main is on (2026-12-18). GitHub's native stacked pull requests in place of the steward moving children, and a review budget, are decided and not built (EE-333).

`.github/workflows/verifier-notes.yml` runs when the verifier agent finishes and files a PASS+NOTES verdict for that head as one issue labelled `verifier-notes`, assigned to the pull request's author, so the notes outlive the merge (gaps-first item 8). `node packages/daedalus/scripts/ship/verifier-notes-test.ts` checks the workflow step.
