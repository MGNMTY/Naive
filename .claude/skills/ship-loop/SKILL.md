---
name: ship-loop
description: Ship quality code fast and get faster each run. Use when a run opens, verifies, rebases or merges PRs, when several workers build in parallel, when Torian asks why shipping is slow, and after every multi-PR run to measure cycle time and learn one lesson. Works beside pstack, and does not replace it. Triggers include ship, merge, backlog, open PRs, CI is slow, speed, cycle time, verify, stacked PRs and "why is this taking so long".
---

# Ship loop

pstack says how to build each unit well. This skill covers how units flow to main: one path for every PR, a measure for each run, and one lesson from each run. Quality rests on the gates that actually catch bugs. Speed comes from never running a gate twice and never waiting when a background watch can do the waiting.

## What guarantees quality (keep all of these)

On 2026-11-30 these gates caught real defects:

1. **The independent verifier.** It found the P4 templates missing fields, the R3 README overclaim, and seven issues in P5.
2. **CI's full suite, once.** It caught registries and generated files workers missed locally: direct-writes.json, a stale LAYERS_AND_KITS file, and one wrong case in a new test.
3. **Typed and structural checks:** the type gate, the layer and dependency rules, and check-docs-claims.

Nothing else is a quality gate. Running the full suite locally, or again after a rebase that touched no code, repeats work a push to the pull request already runs. The queue runs the suite on the commit that lands, so a break between two merges stops there (EE-759).

## One path per PR

1. **Before push (minutes, not an hour):** run `node scripts/quick-check.ts`, then the pre-push list below. Quick-check runs only what the change touches: each `node test.ts` step whose path changed or whose script names a changed file, ESLint on the changed files, the type gate, the docs claims check for changed Markdown, a generated doc's stale check, and under `company/site/` the site test naming the file plus the content check and the build. `--list` prints what it would run. Never run the full `node test.ts` locally.
2. **Push after every verified commit.** A network drop on 2026-11-30 cost three workers' unpushed work.
3. **Open the PR ready for review, enable auto-merge, then stop.** Workers never sleep-poll CI. A push starts CI: `test.yml` runs on `pull_request` (opened, synchronize, reopened, ready_for_review), on main, and by hand. A draft skips the shards. Next run `gh pr merge <number> --auto --squash`. Do not watch the checks. A session ending while CI is pending is the success case: GitHub merges when the required checks pass, with no agent awake to notice.
4. **The verifier and CI run at the same time.** Start the verifier as soon as the PR exists. It reads the diff and runs only the targeted tests, aiming for under 20 minutes.
5. **A verdict names the commit it judged.** The first line of the verifier's comment is `PASS <sha>` or `FAIL <sha>`, where `<sha>` is at least the first 7 characters of the head commit it read. The steward accepts a PASS only for the head it names, so a verdict without the sha, or for a commit since replaced, merges nothing. After a push, verify again and post a new PASS for the new sha. A FAIL posted after a PASS blocks the merge until a newer PASS arrives.
6. **Do not wait on CI.** `gh pr merge <number> --auto --squash` arms a squash merge for when every required check on that head is green. `gh pr checks --watch` is the failure this replaces: the run ends while checks are pending and nothing starts it again. If it is refused because the repository has auto-merge turned off, stop and name Settings, General, Allow auto-merge. Do not sit on the checks instead.
7. **The verifier posts the comment and stops.** The first line is the verdict from step 5, for the current head. `.github/workflows/verifier.yml` posts commit status context `verifier` from that comment: success for PASS, failure for FAIL. The author does not comment PASS on their own pull request. A push drops the status until a new comment names the new head.

## Pre-push list (the repeat CI failures)

These caused most red CI runs and stuck stacks. Check each before pushing:

- docs-required: a README beside every changed code folder, or a `No docs change: <reason>` line in the PR body when that is honestly true.
- Registries a new file must join: `test.ts`, `platform/direct-writes.json` (any `writeFileSync`), the EE-095 bypass guard REGISTRY (`check-*` and gate files), and the naive-cli-test `notVenture` set.
- Generated files: run each generator's `--check` (record types, LAYERS_AND_KITS, Lean cases, terms/admitted.json).
- Decision ids: the EE id you add must be free on current main.

When one item causes a second failure, encode it as a script or check (pstack: Encode Lessons in Structure) and remove it from this list.

## Verifier status

```mermaid
flowchart TD
  ready[PR marked ready]
  arm[Author enables squash auto-merge]
  stop[Author stops without watching CI]
  judge[Verifier reads the current head]
  ok[PASS comment]
  bad[FAIL comment]
  posted[Workflow posts verifier status]
  gate[Every required check is green]
  land[GitHub squash-merges]
  ready --> arm --> stop
  ready --> judge
  judge --> ok --> posted --> gate --> land
  judge --> bad --> failed[Workflow posts verifier failure]
```

The author arms the merge and leaves. The verifier is a separate actor and only comments. Its first line is the whole verdict, as step 5 requires.

`.github/workflows/verifier.yml` runs on that comment when the author is OWNER, MEMBER, COLLABORATOR, or `cursor[bot]`. It reads the pull request head and, when the named sha is a prefix of that head, posts a commit status with context `verifier` using the workflow token. PASS is success. FAIL is failure. A comment naming any other sha posts nothing, and the log says why. A comment runs the workflow on main, so it does nothing until that file is on main.

The ruleset on main is `main: tests and docs before merge`. It requires `test`, `docs-required`, and `verifier`. Without `verifier` on that list, auto-merge can land a pull request no verifier passed. No path and no author needs a person: the required checks and the independent verifier gate every pull request (pstack, Autopilot-full). The steward and auto-merge both refuse a pull request labelled `hold`.

## Merging

- **Enable auto-merge on every pull request you ready.** `gh pr merge <number> --auto --squash`. Then stop. Do not watch CI or merge by hand.
- **Get approval once, at the start.** In auto mode, merging PRs nobody named is blocked. At the start of a multi-PR run, name the PRs and ask Torian once: "merge each on verifier PASS and green CI?" His yes covers the run.
- **Stacks:** never squash a stack's parent with `--delete-branch`. Deleting the base branch closes every child PR (#282, 2026-11-30). Instead, land the stack as one PR: `git rebase --onto origin/main <parent head sha> <top branch>`, push it as one branch, and merge it once CI is green. Or merge bottom-up, retargeting each child to main before deleting anything.
- **Avoid deep stacks.** Branch each unit off main when it does not need its predecessor's code. A stack deeper than three is a planning smell.
- **WIP limit:** a thread keeps at most about five PRs open. Merge before starting more work. A PR open longer than 24 hours is backlog: triage it in the same session, then close it, land it or name its blocker.

## The ship steward (GitHub Actions)

`.github/workflows/ship-steward.yml` merges and learns on GitHub, so no session has to watch CI:

- **merge** (script, no model): when the test workflow finishes green, or the owner comments PASS, it squash-merges a PR with every check green and an owner PASS naming that exact head commit (format in step 5 above). The author's session ends at auto-merge, the verifier's at the PASS comment; the workflow posts the status, and neither waits on CI. The merge passes `sha`, so a push landing between the guards and the merge fails the merge instead of landing unverified code.
- **Dispatch before merge.** A push to a pull request or to main runs `test.yml`. When every other guard passes and the head commit has no green `test` check, the merge job starts `test.yml` on the head branch (`actions: write`, `createWorkflowDispatch`), comments why, and stops. That run's completion fires the steward's `workflow_run` trigger, and the merge job rereads the head's checks and merges. A PASS on a pushed commit is enough. Two things follow. A dispatched run carries no `workflow_run.pull_requests`, so the merge job finds the PR by the run's head branch. The dispatch uses the branch's own `test.yml`, so a branch predating `workflow_dispatch` in that file is refused, and the steward reports it as the blocker: merge main into the branch and PASS again.
- **retarget** (script): when a PR merges, its children move to main, so a stack never closes. Events raised by GITHUB_TOKEN start no workflow, so the `pull_request: closed` job only sees a merge a person made. The merge job retargets its own merges in the same job, right after merging.
- **learn** (Claude, daily): runs this skill's "Learn one lesson per run" against `packages/daedalus/scripts/ship/cycle-times.sh` and opens one PR. It never merges its own PR: the PR's owner carries it to merge, and the independent verifier judges it like any other.
- **A red run is still a person's job.** The steward does not repair failing CI. It reports the red check as the blocker, and the thread owning the PR fixes it. No job checks out or runs a PR's own code, so no PR's code runs with the steward's token.

**What the gate is.** Every pull request, including one that changes `.github/`, `.claude/`, `packages/daedalus/scripts/ship/` or a check, lands on the three required checks and the independent verifier's verdict. When the learn job's lesson changes a gate, a check, the verifier's rubric or a metric, the verifier judges that diff like any other.

It never merges a PR carrying the `hold` label. A merge made with GITHUB_TOKEN starts no workflow on main. To keep a PR out of its hands, label it `hold`.

## Measure every run

After any run that merged or opened PRs, run:

```
packages/daedalus/scripts/ship/cycle-times.sh <owner/repo> <since YYYY-MM-DD>
```

It reports median and p90 hours from open to merge, the open PRs oldest first, and each CI workflow's median wall-clock minutes with failure and cancellation counts. Wall clock runs from a run's creation to its last update, so it includes queue time and is not billed Actions minutes. The runs API returns at most 1000 results for any `created` filter, so it reads the window one UTC day at a time and sums the days: every run is counted, and a day reaching 1000 is named as undercounting. Read it from GitHub every time; never log by hand.

## Learn one lesson per run (the recursive part)

1. From the measurement, name the single slowest stage, with its number. For example: "the test job's median is 32m, max 101m, and it runs serially."
2. Name the one change that removes that stage. Prefer a structural fix (shard a job, add a check, script a step) over more prose here.
3. Make the change if it is in scope and reversible; if not, propose it to Torian with the number.
4. Add one line to Lessons below with the date, the number before, and the change. Next run, check whether the number moved. If it didn't, the lesson was wrong: replace it.
5. Drop lessons that a script or check now enforces.

For a deeper pass over a whole transcript, Torian can run pstack's `/reflect`. This skill does the per-run step itself.

## Lessons

- 2026-11-30. Baseline: 48 PRs merged since 11-29, median 1.6h and p90 20.8h open to merge. `test` job median 32m, max 101m, 29 of 108 runs cancelled by later pushes; about 41 PRs open, 16 over a day old. Causes: full suite run locally and in CI, workers sleep-polled CI, merges one at a time, a deleted stack base closed its children, old PRs never triaged. Changes: the one-path flow above, CI decluttered in its own thread, backlog triaged. Next: shard `node test.ts` across a CI matrix so the test job finishes in about 10 minutes.
- 2026-12-17. The 11-30 lesson moved its number: test job median 32m to 9m, p90 open to merge 20.8h to 1.3h, PRs over 24h 16 to 4. Slowest stage now is cancelled work: 302 of 774 test runs (39%, was 27%), and main pushes cancel each other, so main rarely finishes a suite. Change: proposed, because a person applies workflow edits. Watch: cancelled test runs per week.
- 2026-12-21. The 12-17 change was not applied, so its number could not move. Still proposed: in `test.yml`, set `cancel-in-progress` to `${{ github.event_name == 'pull_request' }}`, so a push to main finishes its suite. A person applies that change. Watch: cancelled test runs per week.
- 2026-12-28. The 12-21 change was still not applied (test.yml line 30 is still `cancel-in-progress: true`), so it moved nothing. Numbers over 7 days: 200 PRs merged, median 3.7h and p90 50.4h open to merge (was 0.3h and 1.3h on 12-17), test median 13m wall (was 9m), 332 of 1117 test runs cancelled (30%, was 39%), preflight 311 failed and 413 cancelled of 1351. Slowest stage: open to merge at p90, 50.4h, with 30 PRs open and 19 of them drafts, the oldest 261h. Change: none applied, because the fix lives in `.github/` and `packages/daedalus/scripts/ship/`. The 12-21 diff stays proposed for a person. Watch: p90 open to merge, test runs cancelled per 7 days. Note: the 1000-run cap undercounts 7 days of this window.
