// The token line on every builder pull request (EE-417, D11 "Context budget"): a line of the body,
// `Tokens: in=<n> out=<n> model=<model> agent=<agent id>`, read by the token-line workflow into its job summary and a
// ledger artifact. A builder pull request carries the `open-build` label or a `Claim:` trailer. A missing line warns
// until REQUIRED_FROM and fails from it. The ratio of tokens read to tokens written per build is the measure the context
// pack (EE-415) and the size budgets (EE-416) must move.
//
//   BODY=<pull request body> LABELS=<comma list> node packages/daedalus/scripts/token-line.ts --base <ref> [--today <date>]
//
// What it does not prove: that the numbers are true. The harness reports them (Claude Code /cost, Hermes /usage,
// Cursor's usage panel), and a person reads the ledger.
import { Effect } from "effect";
import { CannotRun } from "../../effect-base/src/errors.ts";
import { Process } from "../../effect-base/src/process.ts";
import { runMain } from "../../effect-base/src/run.ts";
import { startedAs } from "../../effect-base/src/started.ts";
import { nowIso } from "../../naive/src/platform/clock.ts";

/** The day a builder pull request with no token line starts to fail: one week after the rule (EE-417). */
export const REQUIRED_FROM = "2026-12-24";

/** One token line. */
export interface Tokens { readonly in: number; readonly out: number; readonly model: string; readonly agent: string }

/** The token line of a pull request body, or null when it has none or its numbers do not read. Pure. */
export function parseTokens(body: string): Tokens | null {
  const m = /^\s*Tokens:\s*in=([\d,]+)\s+out=([\d,]+)\s+model=(\S+)\s+agent=(\S+)\s*$/m.exec(body);
  if (!m) return null;
  const n = (s: string) => Number(s.replace(/,/g, ""));
  return { in: n(m[1]!), out: n(m[2]!), model: m[3]!, agent: m[4]! };
}

/** True when a pull request is a builder's: labelled `open-build`, or a commit carries a `Claim:` trailer. Pure. */
export function isBuilder(labels: readonly string[], messages: readonly string[]): boolean {
  return labels.includes("open-build") || messages.some((m) => /^Claim:\s+\S+\s+\S+/m.test(m));
}

/** What the workflow reports: ok, warn (missing before REQUIRED_FROM) or fail (missing from it), with a message. Pure. */
export function tokenVerdict(pr: { readonly body: string; readonly builder: boolean; readonly today: string }): { readonly level: "ok" | "warn" | "fail"; readonly message: string; readonly tokens: Tokens | null } {
  const tokens = parseTokens(pr.body);
  if (!pr.builder) return { level: "ok", message: "not a builder's pull request", tokens };
  if (tokens) {
    const ratio = tokens.out > 0 ? Math.round(tokens.in / tokens.out) : null;
    return { level: "ok", message: `${tokens.agent} on ${tokens.model} read ${tokens.in} tokens and wrote ${tokens.out}${ratio === null ? "" : `, ${ratio} read per token written`}`, tokens };
  }
  const ask = "start a line of the body with Tokens: in=<n> out=<n> model=<model> agent=<agent id> (Claude Code /cost, Hermes /usage, Cursor's usage panel)";
  return pr.today < REQUIRED_FROM
    ? { level: "warn", message: `no token line; ${ask}. Required from ${REQUIRED_FROM}`, tokens }
    : { level: "fail", message: `no token line; ${ask}`, tokens };
}

if (import.meta.url === startedAs()) {
  const flag = (name: string) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : undefined; };
  await runMain(Effect.gen(function* () {
    const base = flag("--base") ?? "origin/main";
    const proc = yield* Process;
    const log = yield* proc.run({ feature: "token-line", command: "git", args: ["log", "--format=%B%x00", `${base}..HEAD`], cwd: process.cwd() }).pipe(
      Effect.mapError((e) => new CannotRun({ message: `git log: ${e.message}` })));
    const labels = (process.env["LABELS"] ?? "").split(",").map((l) => l.trim()).filter(Boolean);
    const v = tokenVerdict({ body: process.env["BODY"] ?? "", builder: isBuilder(labels, log.stdout.split("\0")), today: flag("--today") ?? nowIso().slice(0, 10) });
    console.log(v.level === "ok" ? `ok: ${v.message}` : `${v.level === "warn" ? "::warning::" : "::error::"}${v.message}`);
    if (v.tokens) console.log(`ledger: ${JSON.stringify(v.tokens)}`);
    if (v.level === "fail") process.exitCode = 1;
  }));
}
