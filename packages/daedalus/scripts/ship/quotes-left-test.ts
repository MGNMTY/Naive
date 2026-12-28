// Tests what the verifier may leave to the check on quotes (EE-661): only a decision record the change adds or edits. It runs
// quotes-left.sh and the workflow's own step on a repository of its own, against a `gh` that keeps what it is given.
//   node packages/daedalus/scripts/ship/quotes-left-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL(".", import.meta.url)), "../../../..");
const read = (path: string): string => readFileSync(join(root, path), "utf8");
const SCRIPT = "packages/daedalus/scripts/ship/quotes-left.sh", SETTLE = "packages/daedalus/scripts/ship/settle-quotes.sh";
const GH = `#!/usr/bin/env node
const fs = require("node:fs"), { execFileSync } = require("node:child_process");
const args = process.argv.slice(3), path = args[0], file = process.env.STATUSES;
const all = JSON.parse(fs.readFileSync(file, "utf8"));
const fields = Object.fromEntries(args.flatMap((a, i) => a === "-f" ? [[args[i + 1].split("=")[0], args[i + 1].slice(args[i + 1].indexOf("=") + 1)]] : []));
const jq = args.includes("--jq") ? args[args.indexOf("--jq") + 1] : null;
let out = {};
if (fields.state) fs.writeFileSync(file, JSON.stringify([fields, ...all]));
else if (/\\/statuses/.test(path)) out = all;
else if (/\\/pulls\\//.test(path)) out = { head: { sha: process.env.HEAD } };
if (jq) process.stdout.write(execFileSync("jq", ["-r", jq], { input: JSON.stringify(out) }));
`;
const step = (): string => {
  const lines = read(".github/workflows/verifier-agent.yml").split("\n");
  const at = lines.indexOf("        run: |", lines.indexOf("      - name: Post the verdict"));
  const end = lines.findIndex((l, i) => i > at && l !== "" && !l.startsWith("          "));
  return lines.slice(at + 1, end < 0 ? undefined : end).map((l) => l.slice(10)).join("\n");
};

const quotes = JSON.stringify({ id: "EE-1", decision: "d", why: 'Torian said "Agreed" (cmsg_yes).' });
const silent = JSON.stringify({ id: "EE-1", decision: "d", why: "It follows from the code." });
const build = JSON.stringify({ id: "b", spec: { agreed_by: "cmsg_yes" } });
const RECORD = "docs/decisions/EE-1.json", BUILD = "docs/master/builds/b.json";
const checked = [{ claim: "c", evidence: "e" }];
const entry = (record: string) => ({ record, message: "cmsg_yes" });

interface Verdict { readonly state: string; readonly description: string; readonly comment: string }
/** The verifier's status and comment after it answered on a change that adds `files` to a main that holds `before`. */
const post = (files: Readonly<Record<string, string>>, answer: object, before: Readonly<Record<string, string>> = {}): Verdict => {
  const dir = mkdtempSync(join(tmpdir(), "quotes-left-")), repo = join(dir, "repo");
  const git = (...args: string[]) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.invalid", ...args], { cwd: repo, encoding: "utf8" }).trim();
  const commit = (add: Readonly<Record<string, string>>): string => {
    for (const [path, text] of Object.entries(add)) { mkdirSync(dirname(join(repo, path)), { recursive: true }); writeFileSync(join(repo, path), text); }
    git("add", "-A"); git("commit", "-q", "--allow-empty", "-m", "c");
    return git("rev-parse", "HEAD");
  };
  try {
    mkdirSync(repo); git("init", "-q", "-b", "main");
    git("update-ref", "refs/remotes/origin/main", commit({ ...before, [SCRIPT]: read(SCRIPT), [SETTLE]: read(SETTLE) }));
    // The branch's own copy says everything passes. What runs has to be main's.
    const head = commit({ ...files, [SCRIPT]: "echo PASS\n" });
    writeFileSync(join(dir, "gh"), GH); chmodSync(join(dir, "gh"), 0o755);
    writeFileSync(join(dir, "statuses.json"), "[]");
    const r = spawnSync("bash", ["-c", step()], { cwd: repo, encoding: "utf8", env: {
      PATH: `${dir}:${process.env.PATH}`, HOME: dir, STATUSES: join(dir, "statuses.json"), GITHUB_REPOSITORY: "o/r", HEAD: head, PR: "1", BASE_REF: "main",
      OUT: JSON.stringify({ checked, defects: [], unsettled: [], quoted: [], ...answer }) } });
    assert.equal(r.stderr, "");
    const [newest] = JSON.parse(readFileSync(join(dir, "statuses.json"), "utf8"));
    return { state: newest.state, description: newest.description, comment: readFileSync(join(repo, "comment.md"), "utf8") };
  } finally { rmSync(dir, { recursive: true, force: true }); }
};

test("a decision record that quotes a person waits for the comparison", () => {
  for (const record of ["EE-1", RECORD]) assert.equal(post({ [RECORD]: quotes }, { quoted: [entry(record)] }).state, "pending", record);
});
test("a decision record that quotes a person waits though the verifier forgot to list it", () => {
  const { state, description, comment } = post({ [RECORD]: quotes }, {});
  assert.deepEqual([state, description], ["pending", "verifier agent: PASS once the quotes check passes"]);
  assert.match(comment, /^QUOTES /);
  assert.match(comment, /EE-1/);
});
test("the same holds for a record the change edits, and beside a build record", () => {
  assert.equal(post({ [RECORD]: quotes }, {}, { [RECORD]: silent }).state, "pending");
  assert.equal(post({ [RECORD]: quotes, [BUILD]: build }, { quoted: [entry(BUILD)] }).state, "pending");
});
test("a build record that names the message it was agreed in has no quote to wait for", () => {
  for (const record of [BUILD, `${BUILD} (build record, field agreed_by)`, "docs/master/daedalus/builds/b.json"]) {
    const { state, comment } = post({ [BUILD]: build }, { quoted: [entry(record)] });
    assert.equal(state, "success", record);
    assert.doesNotMatch(comment, /Left to the quotes check/);
  }
});
test("words quoted anywhere else fail, because nothing compares them", () => {
  for (const record of ["README.md", "docs/master/builds/README.md", "docs/decisions/EE-2.json", "", "EE-1 beside README.md docs/master/builds/b.json"]) {
    assert.equal(post({ "README.md": "x" }, { quoted: [entry(record)] }).state, "failure", record);
  }
});
test("a decision record on main that the change does not touch holds nothing up", () => {
  assert.equal(post({ "README.md": "x" }, {}, { [RECORD]: quotes }).state, "success");
});
test("a defect or a doubt fails as before, whatever is quoted", () => {
  assert.equal(post({ [BUILD]: build }, { quoted: [entry(BUILD)], defects: [{ where: "a:1", problem: "p" }] }).state, "failure");
  assert.equal(post({ [RECORD]: quotes }, { unsettled: [{ claim: "c", needs: "n", settled_by: "nothing" }] }).state, "failure");
});
test("where git cannot say what changed, what the verifier listed still waits", () => {
  const run = (word: string) => spawnSync("bash", [join(root, SCRIPT), "no-such-base", "no-such-head", word], { cwd: root, encoding: "utf8", env: { PATH: process.env.PATH, OUT: JSON.stringify({ quoted: [entry(BUILD)] }) } });
  assert.notEqual(run("QUOTES").status, 0);
  assert.doesNotMatch(run("QUOTES").stdout, /PASS/);
});
test("the verifier is told that a message id alone is no quote", () => {
  assert.match(read("packages/daedalus/scripts/ship/verifier.md"), /`agreed_by`.*names a message and quotes nothing/);
});
