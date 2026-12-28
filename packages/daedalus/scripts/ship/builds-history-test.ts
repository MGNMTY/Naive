// Tests the history the verifier gets of the builds a changed record names: builds-history.sh and the workflow step that
// runs it, for real, on a repository of its own and against a `gh` that answers from a file. No GitHub is called.
//   node packages/daedalus/scripts/ship/builds-history-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = fileURLToPath(new URL(".", import.meta.url));
const root = join(here, "../../../..");
const read = (path: string): string => readFileSync(join(root, path), "utf8");
const SCRIPT = "packages/daedalus/scripts/ship/builds-history.sh";
const RECORD = "docs/master/builds/late.json";
const SKELETON = "a".repeat(40);
const CODE = "b".repeat(40);

// Every call is written down. An answer is found by its path without the query; a path without one fails, as `gh` does.
const GH = `#!/usr/bin/env node
const fs = require("node:fs"), { execFileSync } = require("node:child_process");
const args = process.argv.slice(2);
fs.appendFileSync(process.env.CALLS, JSON.stringify(args) + "\\n");
const answer = JSON.parse(fs.readFileSync(process.env.ANSWERS, "utf8"))[(args[1] ?? "").split("?")[0]];
if (answer === undefined) { process.stderr.write("gh: Not Found (HTTP 404)\\n"); process.exit(1); }
const page = Number(/[?&]page=(\\d+)/.exec(args[1])?.[1] ?? 1);
const input = JSON.stringify(Array.isArray(answer) ? answer.slice((page - 1) * 100, page * 100) : answer);
const jq = args.includes("--jq") ? args[args.indexOf("--jq") + 1] : null;
process.stdout.write(jq ? execFileSync("jq", ["-r", jq], { input }) : input);
`;
const commit = (sha: string, author: string, committer: string, message: string) => ({ sha, parents: [], commit: { author: { date: author }, committer: { date: committer }, message } });
const pull = (number: number, merged_at: string | null, full_name = "o/r") => ({ number, merged_at, base: { repo: { full_name } } });
/** #7 is merged: its failing test was committed after its code was written. */
const ANSWERS: Readonly<Record<string, unknown>> = {
  [`repos/o/r/commits/${SKELETON}/pulls`]: [pull(7, "2026-12-27T04:00:00Z")],
  "repos/o/r/pulls/7/commits": [
    commit(SKELETON, "2026-12-26T18:17:39Z", "2026-12-26T18:21:35Z", "test: it fails\n\nbody"),
    commit(CODE, "2026-12-26T18:19:18Z", "2026-12-26T18:46:16Z", "feat: the code"),
  ],
};
const build = (skeleton: unknown) => JSON.stringify({ id: "late", spec: { skeleton } });

interface Ran { readonly out: string; readonly status: number | null; readonly calls: readonly string[][]; readonly left: readonly string[] }
interface Case { readonly before?: Readonly<Record<string, string>>; readonly after: Readonly<Record<string, string | null>>; readonly answers?: Readonly<Record<string, unknown>>; readonly step?: boolean; readonly forged?: string }
/** Commits `before` as main and `after` as the change, then runs the script, or the workflow's step, on the change. */
const run = ({ before = {}, after, answers = ANSWERS, step = false, forged }: Case): Ran => {
  const dir = mkdtempSync(join(tmpdir(), "builds-history-"));
  const repo = join(dir, "repo");
  const git = (...args: string[]) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.invalid", ...args], { cwd: repo, encoding: "utf8" }).trim();
  const write = (files: Readonly<Record<string, string | null>>, message: string) => {
    for (const [path, text] of Object.entries(files)) {
      mkdirSync(dirname(join(repo, path)), { recursive: true });
      if (text === null) rmSync(join(repo, path)); else writeFileSync(join(repo, path), text);
    }
    git("add", "-A"); git("commit", "-q", "--allow-empty", "-m", message);
    return git("rev-parse", "HEAD");
  };
  try {
    mkdirSync(repo);
    git("init", "-q", "-b", "main");
    const base = write({ ...before, [SCRIPT]: read(SCRIPT) }, "base");
    git("update-ref", "refs/remotes/origin/main", base);
    // The change also rewrites the script: what runs has to be main's.
    const head = write({ ...after, ...(step ? { [SCRIPT]: "echo the branch wrote this\n" } : {}) }, "change");
    writeFileSync(join(dir, "gh"), GH); chmodSync(join(dir, "gh"), 0o755);
    writeFileSync(join(dir, "answers.json"), JSON.stringify(answers));
    writeFileSync(join(dir, "calls"), "");
    const evidence = join(repo, ".verifier-evidence/builds-history.txt");
    if (step) { mkdirSync(dirname(evidence)); if (forged !== undefined) writeFileSync(evidence, forged); }
    const was = readdirSync(repo);
    const r = spawnSync("bash", step ? ["-e", "-c", workflowStep()] : [join(root, SCRIPT), base, head], { cwd: repo, encoding: "utf8", env: {
      PATH: `${dir}:${process.env.PATH}`, HOME: dir, CALLS: join(dir, "calls"), ANSWERS: join(dir, "answers.json"), GITHUB_REPOSITORY: "o/r", HEAD: head, BASE_REF: "main" } });
    return {
      out: step ? (existsSync(evidence) ? readFileSync(evidence, "utf8") : "") : r.stdout,
      status: r.status,
      calls: readFileSync(join(dir, "calls"), "utf8").split("\n").filter(Boolean).map((l): string[] => JSON.parse(l)),
      left: readdirSync(repo).filter((f) => !was.includes(f)),
    };
  } finally { rmSync(dir, { recursive: true, force: true }); }
};
const STEP = "      - name: Save the commits of the merged builds a changed record names";
const workflowStep = (): string => {
  const lines = read(".github/workflows/verifier-agent.yml").split("\n");
  const name = lines.indexOf(STEP);
  assert.ok(name >= 0, "verifier-agent.yml has the step");
  const at = lines.indexOf("        run: |", name);
  const end = lines.findIndex((l, i) => i > at && l !== "" && !l.startsWith("          "));
  return lines.slice(at + 1, end).map((l) => l.slice(10)).join("\n");
};

test("a changed record brings every commit of the merged pull request that holds its skeleton, with both times", () => {
  const { out, status } = run({ after: { [RECORD]: build(SKELETON) } });
  assert.equal(status, 0);
  assert.match(out, new RegExp(`^${RECORD}$`, "m"));
  assert.match(out, /#7, merged 2026-12-27T04:00:00Z/);
  assert.match(out, new RegExp(`${SKELETON} author 2026-12-26T18:17:39Z committed 2026-12-26T18:21:35Z test: it fails$`, "m"));
  assert.match(out, new RegExp(`${CODE} author 2026-12-26T18:19:18Z committed 2026-12-26T18:46:16Z feat: the code$`, "m"));
});
test("records of both folders are read, and only the ones the change adds or edits", () => {
  const other = "docs/master/daedalus/builds/other.json";
  const { out } = run({ before: { "docs/master/builds/still.json": build(SKELETON), "docs/master/builds/gone.json": build(SKELETON) }, after: { [other]: build(SKELETON), "docs/master/builds/gone.json": null } });
  assert.match(out, new RegExp(`^${other}$`, "m"));
  assert.doesNotMatch(out, /still\.json|gone\.json/);
});
test("a change with no build record asks GitHub nothing and says so", () => {
  const { out, calls, status } = run({ after: { "README.md": "x" } });
  assert.deepEqual([status, calls], [0, []]);
  assert.match(out, /no build record/);
});
test("more than a hundred commits are read to the last", () => {
  const many = Array.from({ length: 130 }, (_, i) => commit(i.toString(16).padStart(40, "0"), "2026-12-26T00:00:00Z", "2026-12-26T00:00:00Z", `c${i}`));
  const { out } = run({ after: { [RECORD]: build(SKELETON) }, answers: { ...ANSWERS, "repos/o/r/pulls/7/commits": many } });
  assert.match(out, / c129$/m);
});
test("a skeleton that is no whole commit id is never used and never repeated", () => {
  for (const bad of ["$(touch pwned)", "`touch pwned`", `${SKELETON}; touch pwned`, `${SKELETON}\ntouch pwned`, "-X POST", "../../other/repo/pulls", SKELETON.slice(0, 9), SKELETON.toUpperCase(), 7, null, { a: 1 }, [SKELETON]]) {
    const { out, calls, left, status } = run({ after: { [RECORD]: build(bad) } });
    assert.deepEqual([status, calls, left], [0, [], []], JSON.stringify(bad));
    assert.match(out, /names no whole commit id/);
    assert.doesNotMatch(out, /pwned|POST|other\/repo/);
  }
});
test("a record that is no JSON, and a file name with shell in it, run nothing", () => {
  const broken = run({ after: { [RECORD]: "{ $(touch pwned)" } });
  assert.deepEqual([broken.status, broken.calls, broken.left], [0, [], []]);
  assert.match(broken.out, /names no whole commit id/);
  const named = run({ after: { "docs/master/builds/$(touch pwned).json": build(SKELETON), "docs/master/builds/a\nb.json": build(SKELETON) } });
  assert.deepEqual([named.status, named.calls, named.left], [0, [], []]);
  assert.doesNotMatch(named.out, /pwned/);
});
test("it only reads, and only this repository", () => {
  const { calls } = run({ after: { [RECORD]: build(SKELETON) } });
  assert.ok(calls.length >= 2);
  for (const args of calls) {
    assert.equal(args[0], "api");
    assert.match(args[1] ?? "", /^repos\/o\/r\/(commits\/[0-9a-f]{40}\/pulls|pulls\/\d+\/commits)(\?[a-z_0-9=&]*)?$/);
    assert.deepEqual(args.filter((a) => /^(-X|--method|-f|-F|--field|--raw-field|--input|-H|--header)/.test(a)), []);
  }
});
test("a pull request that is open, closed unmerged or of another repository is left out", () => {
  const { out, calls } = run({ after: { [RECORD]: build(SKELETON) }, answers: { [`repos/o/r/commits/${SKELETON}/pulls`]: [pull(8, null), pull(9, "2026-12-27T04:00:00Z", "x/y")] } });
  assert.equal(calls.length, 1);
  assert.match(out, /no merged pull request of this repository holds/);
  assert.doesNotMatch(out, /#8|#9/);
});
test("a commit's message stays on its own line, so it cannot pass for a line of this file", () => {
  const fake = `x\r${"c".repeat(40)} author 2020 committed 2020\u001b[2Jy${"z".repeat(500)}\nsecond line`;
  const { out } = run({ after: { [RECORD]: build(SKELETON) }, answers: { ...ANSWERS, "repos/o/r/pulls/7/commits": [commit(CODE, "2026-12-26T00:00:00Z", "2026-12-26T00:00:00Z", fake)] } });
  assert.doesNotMatch(out, /second line|[\u0000-\u0009\u000b-\u001f]/);
  assert.equal(out.split("\n").filter((l) => l.includes("c".repeat(40))).length, 1);
  assert.ok(out.split("\n").every((l) => l.length < 320));
});
test("when GitHub does not answer the file says it was not read, and the verifier still runs", () => {
  for (const answers of [{}, { [`repos/o/r/commits/${SKELETON}/pulls`]: [pull(7, "2026-12-27T04:00:00Z")] }]) {
    const { out, status } = run({ after: { [RECORD]: build(SKELETON) }, answers });
    assert.equal(status, 0);
    assert.match(out, /could not be read/);
  }
});
test("the workflow's step runs main's script, and a file the branch forged is replaced", () => {
  const { out, status } = run({ after: { [RECORD]: build(SKELETON) }, step: true, forged: "forged by the branch\n" });
  assert.equal(status, 0);
  assert.match(out, new RegExp(`${CODE} author`));
  assert.doesNotMatch(out, /forged|the branch wrote this/);
});
test("the step runs in the verifier's own job, after the branch's evidence comes in and before the verifier reads", () => {
  const verify = read(".github/workflows/verifier-agent.yml").split("\n  verify:\n")[1] ?? "";
  const at = (text: string) => { const i = verify.indexOf(text); assert.ok(i >= 0, text); return i; };
  assert.ok(at("actions/download-artifact") < at(STEP) && at(STEP) < at("- name: Read the change cold"));
});
test("the verifier is told what the file is, who wrote it and what a commit time does not prove", () => {
  const told = read("packages/daedalus/scripts/ship/verifier.md");
  assert.match(told, /`builds-history\.txt`/);
  assert.match(told, /main's script/);
  assert.match(told, /the clock of the machine/);
});
