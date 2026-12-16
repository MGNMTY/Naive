# scripts/ship

Outside the box: how fast the repository that builds Naive ships, not anything in a business's graph.

Measures how fast this repository ships, straight from GitHub, for the ship loop (`.claude/skills/ship-loop/SKILL.md`) and the ship steward (`.github/workflows/ship-steward.yml`).

`bash scripts/ship/cycle-times.sh <owner/repo> [since YYYY-MM-DD]` prints three things: the median, p90 and max hours from opened to merged for PRs merged since the date; the open PRs, oldest first, where anything over 24 hours is backlog; and each CI workflow's run count, median and max minutes, failures and cancellations. It needs `gh`, signed in, and `jq` on the path, which it calls directly to add the run windows up. The default `since` is seven days ago.

The runs API returns at most 1000 results for any `created` filter, so the runs are read one UTC day at a time and summed: a seven-day window is eight queries, each well under the cap, and a day that reaches the cap is named in the output as undercounting. `CI_RUN_CHUNK` lowers the per-day cap, which is how that warning is tested.

`scripts/ship/pr-watchdog.ts` holds the PR watchdog's rules (EE-347), and `.github/workflows/pr-watchdog.yml` applies them every 15 minutes. A required check (`test`, `docs-required`, `verifier`) that stopped (cancelled, or the verifier gave no verdict) is re-run, up to its third attempt. A pull request with auto-merge on and every rule met that GitHub has not merged 15 minutes after its push is merged, pinned to that head (2026-12-16: #675 sat clean with auto-merge on and did not merge). A required check that never started or hangs, and a green pull request with auto-merge off, get one comment per head, which wakes the agent that owns the pull request. Drafts, pull requests labelled `hold` and red checks are left to their owner. `node scripts/ship/pr-watchdog-test.ts` tests the rules.

The merge queue in front of main, GitHub's native stacked pull requests in place of the steward moving children, and a review budget are decided and not built (EE-333).
