# ship

Up: [daedalus](../../README.md)

Outside the box: how fast the repository that builds Naive ships, not anything in a business's graph.

It realizes [D11](../../../../docs/master/D11-build-readiness/README.md) and sits in the product zone ([`module.json`](./module.json)). It holds the command that has to pass before a push to a ready pull request, and measures how fast this repository ships, straight from GitHub, for the ship loop (`.claude/skills/ship-loop/SKILL.md`) and the ship steward (`.github/workflows/ship-steward.yml`).

## Before a push

`before-push.ts` is the one command that has to pass before a pull request goes up (EE-763). It runs on the author's machine what GitHub runs on a ready pull request, asks for a reader who wrote none of the change, and pushes only what passed.

```
node packages/daedalus/scripts/ship/before-push.ts --body <file with the pull request's text>
```

```mermaid
flowchart TD
  start[before-push.ts --body file] --> tree{Committed, no conflict with today's main, and joined to it when no gate has passed yet?}
  tree -- no --> refused[Exit 1: everything wrong is named, nothing goes up]
  tree -- yes --> before{A full run passed on this branch, and only a small repair or a clean join since?}
  before -- no --> gates{Every gate passes?}
  before -- "yes, a repeat" --> short[The quick check on the repaired files, and no short steps] --> gates
  gates -- no --> refused
  gates -- yes --> read{Has a reader answered for this change and this text?}
  read -- not yet --> ask[Exit 3: it names the file a fresh agent reads]
  ask --> again[The agent writes its answer, and the command is run again] --> tree
  read -- "a defect" --> refused
  read -- "nothing wrong" --> text[The pull request gets this text] --> push[git push]
  plain[git push by hand] --> hook{The hook: no pull request, a draft, or a pass for this commit and this text?}
  push --> hook
  hook -- no --> stopped[Not pushed]
  hook -- yes --> up[On GitHub, which runs its own checks]
```

- **The gates** are the list `GATES` in the file: each step of the `preflight` workflow except the drawing of the roadmap, the documents workflow's own shell, the quick check, the Lean proofs when a file their build reads changed ([`lean-proofs.ts`](../lean-proofs.ts), which needs `lake` and says how to install it), and the steps of up to 30 seconds that read a changed file without naming it or are new in `test.ts`. The other steps GitHub plans, which is every step when `package.json` changes, are counted and left to it. A change of documents alone gets the steps of GitHub's docs job. Two tests compare the list with the workflows, so a step added there fails here until it is a gate.
- **Before the gates** it refuses a branch that conflicts with today's main, one that holds the marks of a conflict somebody committed unsettled, and one that does not hold today's main. That last one is asked only until a gate has passed on the commit, so main moving while the reader reads does not start everything again: the merge queue tests the joined result.
- **What is kept.** A gate that passed on a commit is not run on it again, so a new text alone does not start the slow ones. Those that compare the commit with main (`againstMain`) run again once main moves, and those that ask GitHub or judge the text (`live`) run every time. The passes are inside git's own folder and are never committed.
- **A repeat** is shorter once every gate passed on one commit of the branch (EE-779). The quick check then looks only at the files the branch's own commits changed since that full run (`--among`), and the short steps that only read a changed file are left to GitHub. Every other gate and the reader run as before. The run is full again when the repairs since the last full one come to more than ten files or 200 lines, when one touches a script in one of the two `src/checks/` folders, one elsewhere whose name begins with `check-` or `lint-`, one that `test.ts` runs, a script that chooses or runs steps, a workflow, or a configuration of the packages, the compiler or Lean, when a join with main clashed, when the branch was written again, and when it got another base. A file whose name ends in `-test.ts` is never one of those scripts. Join main with `git merge`, because a rebase writes the branch again. `node packages/daedalus/scripts/ship/before-push-repeat-test.ts` tests it.
- **The reader** gets main's [`verifier.md`](./verifier.md), the evidence files and the answer's shape from `verifier-agent.yml`, and main's rule turns the answer into a verdict. The command starts no model and holds no key: whoever runs it starts a fresh Sonnet agent with the words it prints, which tell it to use only the kinds of tool the verifier on GitHub has. Its answer posts no verdict on GitHub. A pull request in a stack is judged against the one below it, as on GitHub. The answer stays good while the change, its commit messages, the text and main's instructions stay the same, so joining main again does not ask for a second one.
- **A reading after the first** covers what changed in the branch's commits and in the text since the last reading, every statement that rests on it, and whether the last findings are repaired. Words that explain a fault, admit that nothing shows a claim, or write down a result nobody can check do not repair it while the claim still stands. A stated limit does once nothing in the change claims the same thing any more. A fault in a commit that is already on GitHub is not reported again, because pushed commits are not rewritten. A branch that was rewritten or got another base, and new instructions on main, are read whole again. The verifier on GitHub reads everything each time, so it can still find what a shorter reading passed over (EE-763).
- **The hook** is [`hooks/pre-push`](./hooks/pre-push), and `npm install` points git at it, except in a checkout that has hooks of its own. A pass holds for half an hour, because another pull request can open and ask for an answer. The text on GitHub has to be the one that passed. How its lines end, how many blank lines stand together, and the closing lines that say Claude Code made it make no other text.

Beside it, [`hooks/pre-commit`](./hooks/pre-commit) asks the preflight about every commit: changed code needs a build record that covers it ([the commit gate](../../../../docs/master/D11-build-readiness/commit-gate.md), EE-787).

When GitHub or git does not answer the command itself, it ends with exit 2. A gate that gets no answer has not passed, so that is exit 1 with what the gate said. No commit goes up in either case. It replaces nothing on GitHub, where every check still decides. It does not stop these: a pull request opened ready, or marked ready by hand, on a head that never passed; a push with git's hooks turned off; and a failure that shows only in what it leaves to GitHub. That is every check it doesn't run: among them the longer steps, the merge with another pull request, the check of quoted messages, and the whole of the site job, of which it runs only the steps the quick check picks when `company/site/` changed. [The model](../../../../docs/master/daedalus/models/before-push/README.md) shows what goes wrong without each rule. `node packages/daedalus/scripts/ship/before-push-test.ts` runs the command on small repositories with a `gh` that answers from a file.

## How fast it ships

The ship steward's `learn` job runs the measurement below once a day and writes the lesson as one GitHub issue (EE-802). Its token may write issues and only read the code and the pull requests, which [`lesson-as-issue-test.ts`](./lesson-as-issue-test.ts) holds.

`bash packages/daedalus/scripts/ship/cycle-times.sh <owner/repo> [since YYYY-MM-DD]` prints three things: the median, p90 and max hours from opened to merged for PRs merged since the date; the open PRs, oldest first, where anything over 24 hours is backlog; and each CI workflow's run count, median and max minutes, failures and cancellations. It needs `gh`, signed in, and `jq` on the path, which it calls directly to add the run windows up. The default `since` is seven days ago.

The runs API returns at most 1000 results for any `created` filter, so the runs are read one UTC day at a time and summed: a seven-day window is eight queries, each well under the cap, and a day that reaches the cap is named in the output as undercounting. `CI_RUN_CHUNK` lowers the per-day cap, which is how that warning is tested.

`node packages/daedalus/scripts/ship/first-pass.ts --repo <owner/name> [--as-of <ISO time>]` prints how many of the last 50 merged pull requests needed no push after their first CI run, which is the first-pass yield of [the quality management view](../../../../docs/master/daedalus/quality-management/README.md) (EE-505). With it come the pushes per pull request after that run, the middle time from open to merged, and each pull request that was pushed again with what had failed first. It works everything out from what GitHub kept and stores nothing, so `--as-of` gives a past day's numbers. The health run prints it too. Test: `node packages/daedalus/scripts/ship/first-pass-test.ts`.

`packages/daedalus/scripts/ship/pr-watchdog.ts` holds the PR watchdog's rules (EE-347), and `.github/workflows/pr-watchdog.yml` applies them every 15 minutes. A required check (`test`, `docs-required`, `verifier`) that stopped (cancelled, or the verifier gave no verdict) is re-run, up to its third attempt. A pull request with auto-merge on and every rule met that GitHub has not merged 15 minutes after its push is merged, pinned to that head (2026-12-16: #675 sat clean with auto-merge on and did not merge). A pull request GitHub keeps blocked because the newest run of a required check, `preflight` included, was cancelled while an older run on the same head passed has the cancelled run re-run once; cancelled again, it gets a comment naming the run (2026-12-21: one waited four hours). A pull request GitHub calls clean, with auto-merge off and no merge queue run since its push, gets a comment 15 minutes after its last required result that asks its owner to set auto-merge again (2026-12-21: two waited two hours). The watchdog does not set auto-merge itself, and it says nothing about auto-merge while the queue is testing the pull request. A required check that never started or hangs, a red required check or FAIL verdict (naming the failing jobs), and a green pull request with auto-merge off get one comment per head, which wakes the agent that owns the pull request, or shows on the next look of an owner that gets no PR events, such as a local model. A check whose workflow is still queued or running counts as at work, not as never started. The watchdog never fixes a red check. Every open pull request carries one label saying who it waits on (`waitingOn`): `waiting: ci` (test or docs-required not passed yet), `waiting: verifier` (both passed, no verdict yet), `waiting: author` (a red check, a FAIL, a conflict with main, or green with auto-merge off) or `waiting: merge`. Drafts and pull requests labelled `hold` are left alone and lose their waiting label. `node packages/daedalus/scripts/ship/pr-watchdog-test.ts` and `node packages/daedalus/scripts/ship/pr-watchdog-running-test.ts` test the rules.

`packages/daedalus/scripts/ship/branch-sweep.ts` holds the branch sweep's rules (EE-333), and `.github/workflows/daedalus-branch-sweep.yml` applies them once a day. A branch whose newest pull request merged is deleted at once, and one whose pull request was closed unmerged is deleted a week later, in both cases only while the branch still points at the head that pull request closed at, so its commits stay under `refs/pull/<number>/head`. A branch with an open pull request, the default branch, a protected branch and the merge queue's branches are never touched. A branch that moved after its pull request closed, and a branch with no pull request and no commit for 14 days, are listed in the job summary and never deleted. Running the workflow by hand with `dry_run` lists the verdicts and deletes nothing. Test: `node packages/daedalus/scripts/ship/branch-sweep-test.ts`.

`packages/daedalus/scripts/ship/queue-passed.sh <owner/repo> <before> <sha>` prints whether the merge queue passed every commit a push brings to main (EE-759). `.github/workflows/test.yml` asks it on each push, and main runs the suite when the answer is `false`, which is also what it prints when GitHub gives none.

The merge queue in front of main is on (2026-12-18). GitHub's native stacked pull requests in place of the steward moving children, and a review budget, are decided and not built (EE-333).

The verifier agent gives no verdict of its own. An `evidence` job with no secret runs the checks the change touches, stopping the quick check after 12 minutes, writes the change and its commits to files, and the agent reads them beside the checks' output and lists what it checked, each defect, and each claim a required check settles. The workflow passes the head only when something was checked, nothing is a defect, and each claim left is settled by a required check (`test`, `docs-required` or `preflight`), which the merge waits for anyway. A defect is a fault it can name that no other check covers: a statement it merely could not check is left out of its answer, and what a required check reports is that check's to stop (EE-777). The agent follows [`verifier.md`](./verifier.md) as main has it, never the branch's copy. `node packages/daedalus/scripts/ship/verifier-verdict-test.ts` runs the rule on sample answers.
A cited source that was not opened (`NOT OPENED HERE`) is no defect: it stops no pull request, and the nightly run of [`document-sources.yml`](../../../../.github/workflows/document-sources.yml) opens it again (EE-783). What the change left as it was, a wording that could be better and a case that could also have a test are no defects either.

A merged branch is deleted, so the verifier could not check a build record that says which of its commits came first (EE-743). `builds-history.sh` gives it that history: for each build record the change adds or edits, every commit of the merged pull request that holds the record's skeleton commit, with both of its times. `verifier-agent.yml` runs main's copy of the script in the verifier's own job, where the branch's code never runs. It makes only GET calls to this repository, and uses nothing from a record but a skeleton that is a whole commit id. When GitHub does not answer, the file says so and the claim is left out of the answer. A commit's times come from the machine that made it, so they show what git holds and not when a test was first written. `node packages/daedalus/scripts/ship/builds-history-test.ts` runs the script and the workflow's step against a `gh` that answers from a file.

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
