// Where a build stands is told without anybody asking (EE-796): by the preflight of a change, and by the health run for
// what landed lately. It is told on real repositories, with a stand-in for GitHub's command. The order of events is
// docs/master/daedalus/models/state-told/StateTold.tla.
//   node packages/daedalus/scripts/essence-told-test.ts
import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Effect } from "effect";
import { CannotRun } from "../../effect-base/src/errors.ts";
import { Files, memoryFs } from "../../effect-base/src/fs.ts";
import { alsoTold } from "./essence-told.ts";

const ROOT = fileURLToPath(new URL("../../..", import.meta.url)), PREFLIGHT = join(ROOT, "packages/daedalus/scripts/preflight.ts"), CLI = join(ROOT, "packages/daedalus/src/testing/cli.ts");
const TITLE = "Where the builds of this change stand", LANDED = "Where the builds that landed lately stand";

class Desk {
  readonly dir = mkdtempSync(join(tmpdir(), "essence-told-test-"));
  readonly repo = join(this.dir, "repo");
  constructor(t: TestContext) {
    t.after(() => rmSync(this.dir, { recursive: true, force: true }));
    mkdirSync(this.repo);
    this.git("init", "-q", "--initial-branch=main");
    this.write({
      "docs/master/D11-build-readiness/README.md": "| Fold pass | verified by Torian |\n", "docs/decisions/EE-1.json": JSON.stringify({ status: "in-force" }),
      "docs/master/no-spec-builds.json": JSON.stringify({ about: "none", builds: [] }),
    });
    this.commit(); this.git("update-ref", "refs/remotes/origin/main", "HEAD"); this.git("switch", "-qc", "work");
  }
  git(...a: string[]): string {
    const r = spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.test", "-c", "commit.gpgsign=false", ...a], { cwd: this.repo, encoding: "utf8" });
    assert.equal(r.status, 0, r.stderr); return r.stdout.trim();
  }
  write(files: Record<string, string>): void { for (const [p, text] of Object.entries(files)) { mkdirSync(dirname(join(this.repo, p)), { recursive: true }); writeFileSync(join(this.repo, p), text); } }
  commit(): string { this.git("add", "-A"); this.git("commit", "-qm", "c"); return this.git("rev-parse", "HEAD"); }
  /** One finished build with its test. `sum` is what the code answers, so 5 passes the test and any other number fails it. */
  build(sum = 5): string {
    const record = (skeleton: string) => ({ "docs/master/daedalus/builds/b1.json": JSON.stringify({ id: "b1", realizes: ["D11"], five_step: "e1", decisions: ["EE-1"], no_design: "a test", buy_or_build: { explored: [{ name: "a", where: "a", outcome: "a" }], decided: "build", decided_by: "EE-1" }, outside: [],
      spec: { version: 1, kinds: [], effect: [], edge_cases: [{ source: "X-1", case: "it adds", test: "packages/x/sum-test.mjs" }], acceptance: ["packages/x/sum-test.mjs"], skeleton, frozen: [], agreed_by: "EE-1" } }) });
    this.write({
      "docs/master/five-step/e1.json": JSON.stringify({ id: "e1", date: "2026-12-30", about: "A sum.", lines: [{ paths: "packages/x/**", verdict: "add", why: "a test" }] }),
      "packages/x/sum.mjs": `export const sum = () => ${sum};\n`, "packages/x/sum-test.mjs": 'import assert from "node:assert/strict";\nimport { sum } from "./sum.mjs";\nassert.equal(sum(), 5);\n', ...record(""),
    });
    this.write(record(this.commit()));
    return this.commit();
  }
  preflight(env: Record<string, string> = {}) {
    const r = spawnSync(process.execPath, [PREFLIGHT, "--root", this.repo], { encoding: "utf8", env: { ...process.env, GITHUB_STEP_SUMMARY: "", ...env } });
    return { status: r.status, said: r.stdout, wrong: r.stderr };
  }
  /** Runs the health run's telling, with `answers` in place of GitHub: the first whose key ends or stands in the path asked for. */
  told(answers: Record<string, unknown>) {
    const bin = join(this.dir, "bin"); mkdirSync(bin, { recursive: true });
    writeFileSync(join(bin, "answers.json"), JSON.stringify(answers));
    writeFileSync(join(bin, "gh"), `#!/usr/bin/env node\nconst asked = process.argv.at(-1), all = require(${JSON.stringify(join(bin, "answers.json"))});\nconst key = Object.keys(all).find((k) => asked.includes(k));\nif (key === undefined || all[key] === null) { console.error("HTTP 502 " + asked); process.exit(1); }\nconsole.log(JSON.stringify(all[key]));\n`);
    chmodSync(join(bin, "gh"), 0o755);
    const r = spawnSync(process.execPath, [CLI, "told", "--root", this.repo, "--repo", "o/n"], { encoding: "utf8", env: { ...process.env, GITHUB_STEP_SUMMARY: "", PATH: `${bin}${delimiter}${process.env.PATH}` } });
    return { status: r.status, said: r.stdout + r.stderr };
  }
}

test("the preflight says where each build of the change stands and what is in the way, after its own verdict", (t) => {
  const d = new Desk(t); d.build();
  const { status, said, wrong } = d.preflight();
  assert.equal(status, 0, said + wrong);
  assert.ok(said.indexOf("pass  build b1: ready") >= 0 && said.indexOf("pass  build b1: ready") < said.indexOf(TITLE), said);
  assert.match(said, /Requirement Item: Described/);
  assert.match(said, /GitHub was not asked/);
  assert.doesNotMatch(wrong, /unsettled/);
});

test("a build that is refused is told too, and telling it changes nothing about the refusal", (t) => {
  const d = new Desk(t); d.build(4);
  const { status, said } = d.preflight();
  assert.equal(status, 1);
  assert.match(said, /FAIL {2}build b1[\s\S]*Where the builds of this change stand[\s\S]*Requirement Item: /);
});

test("the job's summary on GitHub gets the same words", (t) => {
  const d = new Desk(t), summary = join(d.dir, "summary.md"); d.build();
  assert.equal(d.preflight({ GITHUB_STEP_SUMMARY: summary }).status, 0);
  assert.match(readFileSync(summary, "utf8"), /### Where the builds of this change stand[\s\S]*Requirement Item: Described/);
});

const failing = Effect.fail(new CannotRun({ message: "git is away" }));
const run = async (telling: Effect.Effect<readonly string[], CannotRun>, summary?: string) => {
  const said: string[] = [], fs = memoryFs(), log = console.log;
  console.log = (s: string) => { said.push(s); };
  try { await Effect.runPromise(alsoTold("Title", telling, summary).pipe(Effect.provideService(Files, fs))); } finally { console.log = log; }
  return said;
};

test("a state that cannot be worked out is said to be unknown with the reason, and stops nothing", async () => {
  const before = process.exitCode;
  assert.deepEqual(await run(failing), ["Title", "not known: git is away"]);
  assert.equal(process.exitCode, before);
  assert.deepEqual(await run(Effect.succeed([])), [], "with no build there is nothing to say");
});

const ago = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();
/** GitHub's answers about one landed pull request with one head. */
const about = (n: number, sha: string, landedAt: string) => ({
  [`/pulls/${n}`]: { created_at: ago(1), merged_at: landedAt, closed_at: landedAt, merged: true, draft: false, mergeable: null, merge_commit_sha: sha, body: "Tokens: in=3 out=4 model=m agent=a", head: { sha, ref: "x" } },
  "/actions/runs": { workflow_runs: [{ head_sha: sha, created_at: ago(0.9) }] },
  [`/commits/${sha}/check-runs`]: { check_runs: ["preflight", "test", "docs-required"].map((name) => ({ name, conclusion: "success", started_at: ago(0.9), completed_at: ago(0.8) })) },
  [`/commits/${sha}/statuses`]: [{ context: "verifier", state: "success", created_at: ago(0.7) }],
  [`/commits/${sha}/status`]: { statuses: [{ context: "verifier", state: "success" }] },
  "/comments": [{ body: `PASS ${sha}`, html_url: "https://example.test/report", author_association: "OWNER", user: { login: "x" } }],
});

test("what landed in the last two days is told with the time of each state, and one that cannot be read is named beside it", (t) => {
  const d = new Desk(t), main = d.git("rev-parse", "main"), head = d.build();
  d.git("switch", "-q", "main"); d.git("merge", "-q", "--squash", "work"); const landed = d.commit();
  const origin = join(d.dir, "origin.git"); d.git("clone", "-q", "--bare", d.repo, origin);
  d.git("remote", "add", "origin", origin); for (const n of [7, 8, 9]) d.git("push", "-q", "origin", `${n === 7 ? head : main}:refs/pull/${n}/head`);
  const closed = [{ n: 7, at: ago(0.5) }, { n: 8, at: ago(0.5) }, { n: 9, at: ago(5) }, { n: 10, at: null }]
    .map(({ n, at }) => ({ number: n, updated_at: ago(0), merged_at: at, merge_commit_sha: n === 8 ? "0".repeat(40) : landed, head: { sha: n === 7 ? head : main } }));
  const { status, said } = d.told({ "pulls?state=closed": closed, ...about(7, head, ago(0.5)) });
  assert.equal(status, 0, said);
  assert.match(said, new RegExp(`${LANDED}\\n#7\\nb1: rank`));
  assert.match(said, /Task: \(no state\) -> [\s\S]*Requirement Item: Implemented -> Verified/);
  assert.match(said, /#8: where its builds stand is not known: /);
  assert.doesNotMatch(said, /#9|#10/);
});

test("with GitHub away the health run's telling says so and still ends well", (t) => {
  const { status, said } = new Desk(t).told({});
  assert.equal(status, 0);
  assert.match(said, /Where the builds that landed lately stand\nnot known: .*HTTP 502/);
});

test("the command says the same through the same code, and a change of nothing has no build to tell", () => {
  const r = spawnSync(process.execPath, [join(ROOT, "packages/daedalus/scripts/essence-state.ts"), "--base", "HEAD", "--head", "HEAD"], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /not a build \(nothing changed\)/);
});
