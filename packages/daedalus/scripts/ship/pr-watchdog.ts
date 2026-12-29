// The PR watchdog's rules (EE-347): which open pull request has a required check that never started, stopped, or
// hangs or went red, which one GitHub blocks on a cancelled duplicate of a check that passed, which is green and
// verified with nobody's auto-merge on, and what each pull request waits on.
// Pure, so a test can break each rule on a copy. .github/workflows/pr-watchdog.yml reads GitHub, calls `diagnose`,
// re-runs what `rerun` names, comments the rest once per head on the pull request, where the agent that owns it is
// woken, and keeps one `waiting: <who>` label per pull request from `waitingOn`.

/** The three checks main's ruleset requires: two check runs and one commit status. */
export const REQUIRED_CHECKS = ["test", "docs-required"] as const;
export const REQUIRED_STATUS = "verifier";

/**
 * Every check run main's ruleset requires, for the rule on cancelled duplicates. The rules on one check's own result
 * (never started, stopped, hung, red) read REQUIRED_CHECKS, which holds no preflight.
 */
export const RULESET_CHECKS = [...REQUIRED_CHECKS, "preflight"] as const;

/** The workflow whose run produces each required result, so a stopped one can be re-run. */
export const WORKFLOW_OF: Readonly<Record<string, string>> = { test: "test", "docs-required": "docs required", verifier: "verifier-agent" };

/** How long a head may go with no required result before it counts as never started. */
export const GRACE_MS = 15 * 60 * 1000;
/** How long a required result may stay running before it counts as hung. */
export const HUNG_MS = 90 * 60 * 1000;

export interface CheckRun { readonly name: string; readonly status: string; readonly conclusion: string | null; readonly started_at?: string | null; readonly completed_at?: string | null }
export interface Status { readonly context: string; readonly state: string; readonly updated_at?: string }
export interface Run { readonly id: number; readonly name: string; readonly status: string; readonly conclusion: string | null; readonly run_attempt?: number;
  /** True when the run failed only because some of its jobs were cancelled: the one `test` check fails when a shard is cancelled. */
  readonly cancelled_only?: boolean }

/** A merge queue run: its branch names the pull request it tests, `gh-readonly-queue/<base>/pr-<number>-<sha>`. */
export interface QueueRun extends Run { readonly head_branch: string | null; readonly created_at: string }

/** A run re-run this many times already is not re-run again: a person or the owner looks at why it keeps stopping. */
export const MAX_ATTEMPTS = 3;
/** A cancelled duplicate of a check that already passed is re-run once. */
export const DUPLICATE_ATTEMPTS = 2;

export interface PullFacts {
  readonly number: number;
  readonly draft: boolean;
  readonly labels: readonly string[];
  readonly head: string;
  /** When the head was pushed, in ms. */
  readonly pushedAt: number;
  readonly autoMerge: boolean;
  /** GitHub's mergeable_state: "clean" when every rule on main is met. */
  readonly mergeable?: string;
  readonly checks: readonly CheckRun[];
  readonly statuses: readonly Status[];
  readonly runs: readonly Run[];
  /** The merge queue's runs for this pull request since the head was pushed. Read only when auto-merge is off. */
  readonly queueRuns: readonly Run[];
}

export type Finding =
  | { readonly kind: "never-started"; readonly check: string }
  | { readonly kind: "stopped"; readonly check: string; readonly rerun: number | null }
  /** The newest run of a required check was cancelled after an older run on the head passed, so GitHub reads it as cancelled. */
  | { readonly kind: "cancelled-duplicate"; readonly check: string; readonly run: number; readonly rerun: number | null }
  | { readonly kind: "hung"; readonly check: string }
  /** A red check or a FAIL verdict: the owner's to fix. The comment tells an owner that gets no PR events, such as a local model. */
  | { readonly kind: "red"; readonly check: string; readonly failing: readonly string[] }
  | { readonly kind: "no-auto-merge" }
  /** GitHub counts every rule as met, auto-merge is off and the merge queue never ran it: it waits for nobody. */
  | { readonly kind: "auto-merge-cleared"; readonly pull: number }
  | { readonly kind: "stuck-auto-merge" };

type Result = "missing" | "running" | "green" | "red" | "stopped";

const fromCheck = (c: CheckRun | undefined): Result => {
  if (!c) return "missing";
  if (c.status !== "completed") return "running";
  if (c.conclusion === "success" || c.conclusion === "skipped" || c.conclusion === "neutral") return "green";
  if (c.conclusion === "cancelled" || c.conclusion === "stale") return "stopped";
  return "red";
};

const fromStatus = (s: Status | undefined): Result => {
  if (!s) return "missing";
  if (s.state === "success") return "green";
  if (s.state === "pending") return "running";
  // "error" is the verifier giving no verdict, a stop; "failure" is a FAIL verdict, the owner's to fix.
  return s.state === "error" ? "stopped" : "red";
};

/** The newest result per name: GitHub lists the newest check run and status first. */
const newest = <T>(xs: readonly T[], key: (x: T) => string, name: string): T | undefined => xs.find((x) => key(x) === name);

/** Each required result on the head, with when it started; a red whose run failed only by cancelled jobs counts as stopped. */
function required(pr: PullFacts): [string, Result, number | null, Run | undefined][] {
  const raw: [string, Result, number | null][] = [
    ...REQUIRED_CHECKS.map((name): [string, Result, number | null] => {
      const c = newest(pr.checks, (x) => x.name, name);
      return [name, fromCheck(c), c?.started_at ? Date.parse(c.started_at) : null];
    }),
    ((): [string, Result, number | null] => {
      const s = newest(pr.statuses, (x) => x.context, REQUIRED_STATUS);
      return [REQUIRED_STATUS, fromStatus(s), s?.updated_at ? Date.parse(s.updated_at) : null];
    })(),
  ];
  return raw.map(([check, r, since]) => {
    const run = newest(pr.runs, (x) => x.name, WORKFLOW_OF[check] ?? check);
    // GitHub makes the `test` check only once every shard has ended, and the verifier's status only with its verdict. While
    // the workflow is queued or running, a result that isn't there yet is at work.
    if (r === "missing" && run && run.status !== "completed") return [check, "running", since, run];
    return [check, r === "red" && run?.cancelled_only ? "stopped" : r, since, run];
  });
}

/** The merge queue runs that tested this pull request since the time given. */
export function queueRunsOf(pull: number, since: number, runs: readonly QueueRun[]): QueueRun[] {
  return runs.filter((r) => r.head_branch?.includes(`/pr-${pull}-`) && Date.parse(r.created_at) >= since);
}

/**
 * Each required check whose newest run on the head was cancelled after an older run passed. GitHub reads the check from
 * the run with the higher id and keeps the pull request blocked, while the results `required` reads are green.
 */
function cancelledDuplicates(pr: PullFacts): Extract<Finding, { kind: "cancelled-duplicate" }>[] {
  if (pr.mergeable !== "blocked") return [];
  return RULESET_CHECKS.flatMap((check) => {
    const [last, ...older] = pr.runs.filter((r) => r.name === (WORKFLOW_OF[check] ?? check)).sort((a, b) => b.id - a.id);
    if (last?.status !== "completed" || last.conclusion !== "cancelled" || !older.some((r) => r.conclusion === "success")) return [];
    return [{ kind: "cancelled-duplicate", check, run: last.id, rerun: (last.run_attempt ?? 1) < DUPLICATE_ATTEMPTS ? last.id : null }];
  });
}

/** When the last required result on the head came in, or the push when GitHub gives no time. */
const settledAt = (pr: PullFacts): number => Math.max(pr.pushedAt, ...[
  ...RULESET_CHECKS.map((name) => newest(pr.checks, (c) => c.name, name)?.completed_at),
  newest(pr.statuses, (x) => x.context, REQUIRED_STATUS)?.updated_at,
].flatMap((t) => (t ? [Date.parse(t)] : [])));

/**
 * A green pull request with auto-merge off. While the queue is testing it, its owner owes nothing. Clean and never
 * run by the queue past the grace, it waits for nobody.
 */
function autoMergeOff(pr: PullFacts, now: number): Finding[] {
  if (pr.queueRuns.some((r) => r.status !== "completed")) return [];
  const cleared = pr.mergeable === "clean" && pr.queueRuns.length === 0 && now - settledAt(pr) > GRACE_MS;
  return [cleared ? { kind: "auto-merge-cleared", pull: pr.number } : { kind: "no-auto-merge" }];
}

/** What is wrong with one pull request now. A red check or a FAIL is the owner's to fix; the watchdog only tells them. */
export function diagnose(pr: PullFacts, now: number): Finding[] {
  if (pr.draft || pr.labels.includes("hold")) return [];
  const results = required(pr);
  const out: Finding[] = [];
  for (const [check, result, since, run] of results) {
    if (result === "red") {
      // Only the test check has jobs of its own (the shards) worth naming; for the others the check itself is the job.
      const failing = check !== "test" ? [] : pr.checks.filter((c) => c.status === "completed" && c.conclusion === "failure" && c.name.startsWith("test ")).map((c) => c.name);
      out.push({ kind: "red", check, failing: [...new Set(failing)].sort() });
    }
    if (result === "missing" && now - pr.pushedAt > GRACE_MS) out.push({ kind: "never-started", check });
    if (result === "running" && now - (since ?? pr.pushedAt) > HUNG_MS) out.push({ kind: "hung", check });
    if (result === "stopped") {
      const again = run && run.status === "completed" && (run.run_attempt ?? 1) < MAX_ATTEMPTS;
      out.push({ kind: "stopped", check, rerun: again ? run.id : null });
    }
  }
  // A check read as stopped is re-run above, so a cancelled duplicate of it is not reported twice.
  out.push(...cancelledDuplicates(pr).filter((d) => !out.some((f) => f.kind === "stopped" && f.check === d.check)));
  const green = results.every(([, r]) => r === "green");
  if (green && !pr.autoMerge) out.push(...autoMergeOff(pr, now));
  // Auto-merge on, every rule met, and still open past the grace: GitHub missed the event. The watchdog merges it,
  // pinned to this head, which is what auto-merge would have done.
  if (green && pr.autoMerge && pr.mergeable === "clean" && now - pr.pushedAt > GRACE_MS) out.push({ kind: "stuck-auto-merge" });
  return out;
}

/** Who a pull request waits on: the labels the watchdog keeps, one at a time. */
export const WAITING = ["waiting: ci", "waiting: verifier", "waiting: author", "waiting: merge"] as const;
export type Waiting = (typeof WAITING)[number];

/**
 * Who the pull request waits on now, or null for a draft or a hold (the watchdog takes its label off).
 * author: a red check, a FAIL verdict, a conflict with main, or green with auto-merge off.
 * ci: test or docs-required has not passed yet. verifier: both passed and the verdict has not come.
 * merge: every required result is green and auto-merge is on.
 */
export function waitingOn(pr: PullFacts): Waiting | null {
  if (pr.draft || pr.labels.includes("hold")) return null;
  const results = required(pr);
  if (pr.mergeable === "dirty" || results.some(([, r]) => r === "red")) return "waiting: author";
  if (results.some(([c, r]) => c !== REQUIRED_STATUS && r !== "green")) return "waiting: ci";
  if (results.some(([, r]) => r !== "green")) return "waiting: verifier";
  return pr.autoMerge ? "waiting: merge" : "waiting: author";
}

/** The hidden marker that keeps one comment per head, finding and check. */
export const marker = (head: string, f: Finding): string =>
  `<!-- pr-watchdog ${head} ${f.kind}${"check" in f ? ` ${f.check}` : ""} -->`;

/** The comment for a finding the watchdog cannot fix by re-running. */
export function message(head: string, f: Finding): string {
  const short = head.slice(0, 7);
  const text = f.kind === "red"
    ? f.check === REQUIRED_STATUS
      ? `The verifier gave FAIL on head \`${short}\`. Read its comment, fix the findings and push; the verifier runs again on the new head.`
      : `The required check \`${f.check}\` is red on head \`${short}\`${f.failing.length ? `: ${f.failing.map((x) => `\`${x}\``).join(", ")} failed` : ""}. Read the failing job's log, fix it and push.`
    : f.kind === "never-started"
    ? `The required check \`${f.check}\` never started on head \`${short}\`. Push the head again or re-trigger it; auto-merge waits for it.`
    : f.kind === "cancelled-duplicate"
      ? `Run ${f.run} of the required check \`${f.check}\` on head \`${short}\` was cancelled again after its one re-run. An older run passed, but GitHub reads the newest one, so the pull request stays blocked. Find what cancels it, then re-run it: \`gh run rerun ${f.run}\`.`
    : f.kind === "auto-merge-cleared"
      ? `#${f.pull} has every required result green on head \`${short}\` and GitHub calls it clean, but auto-merge is off and no merge queue run was found ${GRACE_MS / 60000} minutes after the last result. Set auto-merge again: \`gh pr merge ${f.pull} --auto --squash\`.`
    : f.kind === "hung"
      ? `The required check \`${f.check}\` has run on head \`${short}\` for over ${HUNG_MS / 60000} minutes. Cancel and re-run it.`
      : f.kind === "stopped"
        ? `The required check \`${f.check}\` stopped on head \`${short}\`, and it was already re-run ${MAX_ATTEMPTS - 1} times or no finished run was found. Find why it keeps stopping.`
        : `Every required check is green on head \`${short}\` and auto-merge is off. The owner turns it on: \`gh pr merge <number> --auto --squash\`.`;
  return `${marker(head, f)}\nPR watchdog: ${text}\n\n---\n_Generated by the pr-watchdog workflow_\n`;
}
