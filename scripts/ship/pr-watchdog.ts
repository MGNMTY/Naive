// The PR watchdog's rules (EE-347): which open pull request has a required check that never started, stopped, or
// hangs, and which is green and verified with nobody's auto-merge on. Pure, so a test can break each rule on a copy.
// .github/workflows/pr-watchdog.yml reads GitHub, calls `diagnose`, re-runs what `rerun` names and comments the rest
// once per head on the pull request, where the agent that owns it is woken.

/** The three checks main's ruleset requires: two check runs and one commit status. */
export const REQUIRED_CHECKS = ["test", "docs-required"] as const;
export const REQUIRED_STATUS = "verifier";

/** The workflow whose run produces each required result, so a stopped one can be re-run. */
export const WORKFLOW_OF: Readonly<Record<string, string>> = { test: "test", "docs-required": "docs required", verifier: "verifier-agent" };

/** How long a head may go with no required result before it counts as never started. */
export const GRACE_MS = 15 * 60 * 1000;
/** How long a required result may stay running before it counts as hung. */
export const HUNG_MS = 90 * 60 * 1000;

export interface CheckRun { readonly name: string; readonly status: string; readonly conclusion: string | null; readonly started_at?: string | null }
export interface Status { readonly context: string; readonly state: string; readonly updated_at?: string }
export interface Run { readonly id: number; readonly name: string; readonly status: string; readonly conclusion: string | null; readonly run_attempt?: number;
  /** True when the run failed only because some of its jobs were cancelled: the one `test` check fails when a shard is cancelled. */
  readonly cancelled_only?: boolean }

/** A run re-run this many times already is not re-run again: a person or the owner looks at why it keeps stopping. */
export const MAX_ATTEMPTS = 3;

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
}

export type Finding =
  | { readonly kind: "never-started"; readonly check: string }
  | { readonly kind: "stopped"; readonly check: string; readonly rerun: number | null }
  | { readonly kind: "hung"; readonly check: string }
  | { readonly kind: "no-auto-merge" }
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

/** What is wrong with one pull request now. A red check or a FAIL is the owner's, never a finding here. */
export function diagnose(pr: PullFacts, now: number): Finding[] {
  if (pr.draft || pr.labels.includes("hold")) return [];
  const results: [string, Result, number | null][] = [
    ...REQUIRED_CHECKS.map((name): [string, Result, number | null] => {
      const c = newest(pr.checks, (x) => x.name, name);
      return [name, fromCheck(c), c?.started_at ? Date.parse(c.started_at) : null];
    }),
    ((): [string, Result, number | null] => {
      const s = newest(pr.statuses, (x) => x.context, REQUIRED_STATUS);
      return [REQUIRED_STATUS, fromStatus(s), s?.updated_at ? Date.parse(s.updated_at) : null];
    })(),
  ];
  const out: Finding[] = [];
  for (const [check, raw, since] of results) {
    // A red check whose run failed only by cancelled jobs (a cancelled shard) stopped; it did not fail.
    const run = newest(pr.runs, (r) => r.name, WORKFLOW_OF[check] ?? check);
    const result: Result = raw === "red" && run?.cancelled_only ? "stopped" : raw;
    if (result === "missing" && now - pr.pushedAt > GRACE_MS) out.push({ kind: "never-started", check });
    if (result === "running" && now - (since ?? pr.pushedAt) > HUNG_MS) out.push({ kind: "hung", check });
    if (result === "stopped") {
      const again = run && run.status === "completed" && (run.run_attempt ?? 1) < MAX_ATTEMPTS;
      out.push({ kind: "stopped", check, rerun: again ? run.id : null });
    }
  }
  const green = results.every(([, r]) => r === "green");
  if (green && !pr.autoMerge) out.push({ kind: "no-auto-merge" });
  // Auto-merge on, every rule met, and still open past the grace: GitHub missed the event. The watchdog merges it,
  // pinned to this head, which is what auto-merge would have done.
  if (green && pr.autoMerge && pr.mergeable === "clean" && now - pr.pushedAt > GRACE_MS) out.push({ kind: "stuck-auto-merge" });
  return out;
}

/** The hidden marker that keeps one comment per head, finding and check. */
export const marker = (head: string, f: Finding): string =>
  `<!-- pr-watchdog ${head} ${f.kind}${"check" in f ? ` ${f.check}` : ""} -->`;

/** The comment for a finding the watchdog cannot fix by re-running. */
export function message(head: string, f: Finding): string {
  const short = head.slice(0, 7);
  const text = f.kind === "never-started"
    ? `The required check \`${f.check}\` never started on head \`${short}\`. Push the head again or re-trigger it; auto-merge waits for it.`
    : f.kind === "hung"
      ? `The required check \`${f.check}\` has run on head \`${short}\` for over ${HUNG_MS / 60000} minutes. Cancel and re-run it.`
      : f.kind === "stopped"
        ? `The required check \`${f.check}\` stopped on head \`${short}\`, and it was already re-run ${MAX_ATTEMPTS - 1} times or no finished run was found. Find why it keeps stopping.`
        : `Every required check is green on head \`${short}\` and auto-merge is off. The owner turns it on: \`gh pr merge <number> --auto --squash\`.`;
  return `${marker(head, f)}\nPR watchdog: ${text}\n\n---\n_Generated by the pr-watchdog workflow_\n`;
}
