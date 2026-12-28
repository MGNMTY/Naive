# ship

Up: [daedalus](../../README.md)

Outside the box: how fast the repository that builds Naive ships, not anything in a business's graph.

It realizes [D11](../../../../docs/master/D11-build-readiness/README.md) and sits in the product zone ([`module.json`](./module.json)). It measures how fast this repository ships, straight from GitHub, for the ship loop (`.claude/skills/ship-loop/SKILL.md`) and the ship steward (`.github/workflows/ship-steward.yml`).

`bash packages/daedalus/scripts/ship/cycle-times.sh <owner/repo> [since YYYY-MM-DD]` prints three things: the median, p90 and max hours from opened to merged for PRs merged since the date; the open PRs, oldest first, where anything over 24 hours is backlog; and each CI workflow's run count, median and max minutes, failures and cancellations. It needs `gh`, signed in, and `jq` on the path, which it calls directly to add the run windows up. The default `since` is seven days ago.

The runs API returns at most 1000 results for any `created` filter, so the runs are read one UTC day at a time and summed: a seven-day window is eight queries, each well under the cap, and a day that reaches the cap is named in the output as undercounting. `CI_RUN_CHUNK` lowers the per-day cap, which is how that warning is tested.

`packages/daedalus/scripts/ship/pr-watchdog.ts` holds the PR watchdog's rules (EE-347), and `.github/workflows/pr-watchdog.yml` applies them every 15 minutes. A required check (`test`, `docs-required`, `verifier`) that stopped (cancelled, or the verifier gave no verdict) is re-run, up to its third attempt. A pull request with auto-merge on and every rule met that GitHub has not merged 15 minutes after its push is merged, pinned to that head (2026-12-16: #675 sat clean with auto-merge on and did not merge). A pull request GitHub keeps blocked because the newest run of a required check, `preflight` included, was cancelled while an older run on the same head passed has the cancelled run re-run once; cancelled again, it gets a comment naming the run (2026-12-21: one waited four hours). A pull request GitHub calls clean, with auto-merge off and no merge queue run since its push, gets a comment 15 minutes after its last required result that asks its owner to set auto-merge again (2026-12-21: two waited two hours). The watchdog does not set auto-merge itself, and it says nothing about auto-merge while the queue is testing the pull request. A required check that never started or hangs, a red required check or FAIL verdict (naming the failing jobs), and a green pull request with auto-merge off get one comment per head, which wakes the agent that owns the pull request, or shows on the next look of an owner that gets no PR events, such as a local model. A check whose workflow is still queued or running counts as at work, not as never started. The watchdog never fixes a red check. Every open pull request carries one label saying who it waits on (`waitingOn`): `waiting: ci` (test or docs-required not passed yet), `waiting: verifier` (both passed, no verdict yet), `waiting: author` (a red check, a FAIL, a conflict with main, or green with auto-merge off) or `waiting: merge`. Drafts and pull requests labelled `hold` are left alone and lose their waiting label. `node packages/daedalus/scripts/ship/pr-watchdog-test.ts` and `node packages/daedalus/scripts/ship/pr-watchdog-running-test.ts` test the rules.

`packages/daedalus/scripts/ship/branch-sweep.ts` holds the branch sweep's rules (EE-333), and `.github/workflows/daedalus-branch-sweep.yml` applies them once a day. A branch whose newest pull request merged is deleted at once, and one whose pull request was closed unmerged is deleted a week later, in both cases only while the branch still points at the head that pull request closed at, so its commits stay under `refs/pull/<number>/head`. A branch with an open pull request, the default branch, a protected branch and the merge queue's branches are never touched. A branch that moved after its pull request closed, and a branch with no pull request and no commit for 14 days, are listed in the job summary and never deleted. Running the workflow by hand with `dry_run` lists the verdicts and deletes nothing. Test: `node packages/daedalus/scripts/ship/branch-sweep-test.ts`.

`packages/daedalus/scripts/ship/queue-passed.sh <owner/repo> <before> <sha>` prints whether the merge queue passed every commit a push brings to main (EE-759). `.github/workflows/test.yml` asks it on each push, and main runs the suite when the answer is `false`, which is also what it prints when GitHub gives none.

The merge queue in front of main is on (2026-12-18). GitHub's native stacked pull requests in place of the steward moving children, and a review budget, are decided and not built (EE-333).

The verifier agent gives no verdict of its own. An `evidence` job with no secret runs the checks the change touches, stopping the quick check after 12 minutes, writes the change and its commits to files, and the agent reads them beside the checks' output and lists what it checked, each defect and each claim it could not settle. The workflow passes the head only when something was checked, nothing is a defect, and each claim left is settled by a required check (`test`, `docs-required` or `preflight`), which the merge waits for anyway. Any other doubt stops the merge instead of outliving it. The agent follows [`verifier.md`](./verifier.md) as main has it, never the branch's copy. `node packages/daedalus/scripts/ship/verifier-verdict-test.ts` runs the rule on sample answers.

A merged branch is deleted, so the verifier could not check a build record that says which of its commits came first (EE-743). `builds-history.sh` gives it that history: for each build record the change adds or edits, every commit of the merged pull request that holds the record's skeleton commit, with both of its times. `verifier-agent.yml` runs main's copy of the script in the verifier's own job, where the branch's code never runs. It makes only GET calls to this repository, and uses nothing from a record but a skeleton that is a whole commit id. When GitHub does not answer, the file says so and the claim stays unsettled. A commit's times come from the machine that made it, so they show what git holds and not when a test was first written. `node packages/daedalus/scripts/ship/builds-history-test.ts` runs the script and the workflow's step against a `gh` that answers from a file.

The verifier cannot read the chat in which Torian decides, so it leaves the quotes of a decision record to a check of their own (EE-661). A second Claude, in a session that wrote none of the change's commits, does this on the pull request's head:

1. `node packages/daedalus/scripts/ship/quotes.ts ids --base origin/main` prints the messages to open, and none of the quotes.
2. It opens each one whole with the project's tools and saves them as `{ "messages": [{ "id", "author", "body" }] }`, with `author` as the tool gives it. A decision card and the choice made on it are messages too, and their `body` is the JSON the tool gives.
3. `node packages/daedalus/scripts/ship/quotes.ts compare --base origin/main --messages <file> --session <its session id>` compares the words and prints the comment to post on the pull request.

```mermaid
sequenceDiagram
  participant V as verifier-agent.yml
  participant S as Statuses of the head
  participant C as Second Claude
  participant Y as verifier.yml
  V->>S: verifier: pending, only quotes are left
  V->>S: reads quotes, none yet
  C->>C: opens the messages, quotes.ts compares
  C->>Y: comment, QUOTES PASS or QUOTES FAIL and the sha
  Y->>S: quotes: success or failure
  Y->>S: reads verifier, which waits, and settles it
```

`settle-quotes.sh` settles the verdict from both sides, so it does not matter which comes first: each workflow writes its own status before it reads the other's. GitHub's list shows a new status a moment late, so the script goes on looking until nothing has changed for 25 seconds, and `node packages/daedalus/scripts/ship/quotes-late-read-test.ts` tests that. [The model](../../../../docs/master/daedalus/models/quotes/README.md) shows what goes wrong otherwise. If the verifier's job is stopped between its write and its read, or a status shows later than that, the verdict stays pending, and posting the comparison again settles it. Matching quotes never pass a change with a defect or another doubt.

Where the person chose an option on a card and wrote nothing, the record cites the card and the message of the choice, and quotes the whole label of the chosen option. The script reads the choice: another option, another card, or a card that a Claude closed does not count. `node packages/daedalus/scripts/ship/quotes-card-test.ts` tests it.

Only a decision record the change adds or edits can wait for the comparison, because `quotes.ts` compares nothing else. `quotes-left.sh`, main's copy, works that out from git before the verdict is posted. A build record that names the message it was agreed in quotes nothing and does not wait. A changed decision record that quotes a person waits even when the verifier did not list it. Words quoted in any other file fail the verdict. `node packages/daedalus/scripts/ship/quotes-left-test.ts` tests it.

What it does not prove: every Claude posts from one GitHub account, so the comment says which session compared the words and cannot prove it. The script refuses a session named in the change's own commits. The project's tools show a message and cannot save it, so the second Claude types the file, and a slip there shows as a failed quote. Nothing asks the second Claude by itself: the thread that owns the pull request has to. `node packages/daedalus/scripts/ship/quotes-test.ts` tests the comparing and runs both workflows' shell against a `gh` that keeps the statuses in a file, never GitHub.
