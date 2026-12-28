// Tests the check on quoted messages (EE-661): the comparing, the comment, and the shell of the two workflows that turn
// it into a status, run for real against a `gh` that keeps the statuses in a file. No GitHub is called.
//   node packages/daedalus/scripts/ship/quotes-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { asRead, cited, comment, compare, quotesOf, wrote, type Message } from "./quotes.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const root = join(here, "../../../..");
const read = (path: string): string => readFileSync(join(root, path), "utf8");
const HEAD = "0123456789abcdef0123456789abcdef01234567";

const asked: Message = { id: "cmsg_ask", author: "agent", body: "29. **Checking quotes:** may a\nsecond Claude open [each message](https://a.example/b)?" };
const answered: Message = { id: "cmsg_yes", author: "user", body: "Go with all of your recommendations." };
const opened = new Map([asked, answered].map((m) => [m.id, m]));
const record = { id: "EE-1", decision: "A second Claude opens them.", why: 'It was asked "Checking quotes: may a second Claude open each message?" (cmsg_ask). The answer was "Go with all of your recommendations." (cmsg_yes).' };

test("a record whose quotes stand word for word in the messages it cites passes, whatever Markdown the message has", () => {
  assert.deepEqual(cited(record), ["cmsg_ask", "cmsg_yes"]);
  assert.equal(quotesOf(record).length, 2);
  assert.deepEqual(compare(record, opened), { record: "EE-1", quotes: 2, messages: ["cmsg_ask", "cmsg_yes"], unquoted: [], wrong: [] });
});
test("one changed word fails, and so does a change of capitals", () => {
  for (const changed of ["Go with most of your recommendations.", "go with all of your recommendations."]) {
    const { wrong } = compare({ ...record, why: record.why.replace("Go with all of your recommendations.", changed) }, opened);
    assert.ok(wrong.includes(`no message it cites holds the words "${changed}"`), wrong.join("; "));
  }
});
test("a message nobody opened fails", () => {
  assert.deepEqual(compare(record, new Map([[answered.id, answered]])).wrong[0], "cmsg_ask was not opened");
});
test("a record that quotes only a Claude fails: a question is not an answer", () => {
  const { wrong } = compare({ ...record, why: '"Checking quotes: may a second Claude open each message?" (cmsg_ask)' }, opened);
  assert.deepEqual(wrong, ["it quotes no words a person wrote"]);
});
test("a quote from a message the record does not cite fails, though that message was opened", () => {
  assert.equal(compare({ ...record, why: record.why.replace(" (cmsg_ask)", "") }, opened).wrong.length, 1);
});
test("an empty quote never counts as found", () => {
  assert.ok(compare({ ...record, why: `${record.why} ""` }, opened).wrong.length > 0);
});
test("a quote with double quotes of its own fails, because the word between them would go unread", () => {
  const nested: Message = { id: "cmsg_yes", author: "user", body: 'It may say "sick", and nothing else.' };
  const as = (inner: string) => compare({ id: "EE-2", decision: "", why: `"It may say ${inner}, and nothing else." (cmsg_yes)` }, new Map([[nested.id, nested]])).wrong;
  assert.deepEqual(as("'sick'"), []);
  assert.match(as('"away"').join(), /double quotes of its own/);
});
test("curly and straight marks and line breaks read the same", () => assert.equal(asRead("may\n “it”  stay"), "may 'it' stay"));
test("the comment names the head first, shows a cited message nobody quoted, and holds no message text", () => {
  const extra = { ...record, why: `${record.why} See cmsg_other.` };
  const text = comment(HEAD, "session_02", [compare(extra, new Map([...opened, ["cmsg_other", { id: "cmsg_other", author: "agent" as const, body: "private words" }]]))]);
  assert.equal(text.split("\n")[0], `QUOTES PASS ${HEAD}`);
  assert.match(text, /EE-1: cites cmsg_other and quotes nothing from it/);
  assert.doesNotMatch(text, /private words|Go with all/);
});
test("one bad record fails the change, and a change with no record is not a pass", () => {
  const good = compare(record, opened);
  assert.match(comment(HEAD, "session_02", [good, { ...good, wrong: ["cmsg_x was not opened"] }]), /^QUOTES FAIL /);
  assert.match(comment(HEAD, "session_02", []), /^QUOTES FAIL /);
});
test("a session that wrote one of the commits is known by its trailer", () => {
  const log = "docs: x\n\nClaude-Session: https://claude.ai/code/session_01Ab\n";
  assert.equal(wrote("session_01Ab", log), true);
  assert.equal(wrote("session_01A", log), false);
});

// The command itself, on a repository of its own.
const git = (cwd: string, ...args: string[]) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.invalid", ...args], { cwd, encoding: "utf8" }).trim();
test("the command lists the ids without a quote, compares, and refuses the session that wrote the change", () => {
  const dir = mkdtempSync(join(tmpdir(), "quotes-"));
  try {
    git(dir, "init", "-q", "-b", "main");
    git(dir, "commit", "-q", "--allow-empty", "-m", "base");
    git(dir, "switch", "-q", "-c", "change");
    execFileSync("mkdir", ["-p", join(dir, "docs/decisions")]);
    writeFileSync(join(dir, "docs/decisions/EE-1.json"), JSON.stringify(record));
    git(dir, "add", ".");
    git(dir, "commit", "-q", "-m", "docs: a record\n\nClaude-Session: https://claude.ai/code/session_01");
    writeFileSync(join(dir, "messages.json"), JSON.stringify({ messages: [asked, answered] }));
    const run = (...args: string[]) => spawnSync("node", [join(here, "quotes.ts"), ...args, "--base", "main"], { cwd: dir, encoding: "utf8" });
    assert.equal(run("ids").stdout, "cmsg_ask\ncmsg_yes\n");
    const good = run("compare", "--messages", "messages.json", "--session", "session_02");
    assert.equal(good.status, 0, good.stderr);
    assert.equal(good.stdout.split("\n")[0], `QUOTES PASS ${git(dir, "rev-parse", "HEAD")}`);
    const own = run("compare", "--messages", "messages.json", "--session", "session_01");
    assert.equal(own.status, 2);
    assert.match(own.stderr, /another session has to compare/);
    writeFileSync(join(dir, "messages.json"), JSON.stringify({ messages: [asked, { ...answered, body: "No." }] }));
    assert.equal(run("compare", "--messages", "messages.json", "--session", "session_02").status, 1);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

// The workflows' own shell. `gh` here keeps each status in a file, newest first, as GitHub lists them.
const GH = `#!/usr/bin/env node
const fs = require("node:fs"), { execFileSync } = require("node:child_process");
const args = process.argv.slice(3), path = args[0], file = process.env.STATUSES;
const all = JSON.parse(fs.readFileSync(file, "utf8"));
const fields = Object.fromEntries(args.flatMap((a, i) => a === "-f" ? [[args[i + 1].split("=")[0], args[i + 1].slice(args[i + 1].indexOf("=") + 1)]] : []));
const jq = args.includes("--jq") ? args[args.indexOf("--jq") + 1] : null;
let out = {};
if (fields.state) fs.writeFileSync(file, JSON.stringify([fields, ...all]));
else if (/\\/statuses/.test(path)) out = all;
else if (/\\/pulls\\//.test(path)) out = { head: { sha: process.env.NOW } };
if (jq) process.stdout.write(execFileSync("jq", ["-r", jq], { input: JSON.stringify(out) }));
`;
interface Status { readonly context: string; readonly state: string }
const step = (workflow: string, name: string): string => {
  const lines = read(`.github/workflows/${workflow}`).split("\n");
  const at = lines.indexOf("        run: |", lines.indexOf(`      - name: ${name}`));
  const end = lines.findIndex((l, i) => i > at && l !== "" && !l.startsWith("          "));
  return lines.slice(at + 1, end < 0 ? undefined : end).map((l) => l.slice(10)).join("\n");
};
const settle = "git show origin/main:packages/daedalus/scripts/ship/settle-quotes.sh";
const checked = [{ claim: "c", evidence: "e" }];
/** Runs steps one after the other on one head and gives the verifier's newest status after each. */
const play = (...events: ({ answer: object } | { says: string; now?: string })[]): string[] => {
  const dir = mkdtempSync(join(tmpdir(), "quotes-gh-"));
  try {
    writeFileSync(join(dir, "gh"), GH); chmodSync(join(dir, "gh"), 0o755);
    writeFileSync(join(dir, "statuses.json"), "[]");
    return events.map((e) => {
      const script = "answer" in e
        ? step("verifier-agent.yml", "Post the verdict").replace(settle, `cat ${join(here, "settle-quotes.sh")}`).replaceAll("comment.md", join(dir, "comment.md"))
        : step("verifier.yml", "Post the quotes status");
      const r = spawnSync("bash", ["-c", script], { cwd: root, encoding: "utf8", env: {
        PATH: `${dir}:${process.env.PATH}`, STATUSES: join(dir, "statuses.json"), GITHUB_REPOSITORY: "o/r", HEAD, PR: "1", NOW: "now" in e && e.now ? e.now : HEAD,
        OUT: "answer" in e ? JSON.stringify(e.answer) : "", BODY: "says" in e ? e.says : "" } });
      assert.equal(r.stderr, "");
      const all: Status[] = JSON.parse(readFileSync(join(dir, "statuses.json"), "utf8"));
      return all.find((s) => s.context === "verifier")?.state ?? "none";
    });
  } finally { rmSync(dir, { recursive: true, force: true }); }
};
const quoted = [{ record: "EE-1", message: "cmsg_yes" }];
const left = { answer: { checked, defects: [], unsettled: [], quoted } };

test("a verdict with only quotes left waits, and the comparison decides it", () => {
  assert.deepEqual(play(left, { says: `QUOTES PASS ${HEAD}` }), ["pending", "success"]);
  assert.deepEqual(play(left, { says: `QUOTES FAIL ${HEAD}` }), ["pending", "failure"]);
});
test("a comparison that came first is found when the verifier answers", () => {
  assert.deepEqual(play({ says: `QUOTES PASS ${HEAD}` }, left), ["none", "success"]);
  assert.deepEqual(play({ says: `QUOTES FAIL ${HEAD}` }, left), ["none", "failure"]);
});
test("a later comparison replaces an earlier one", () => {
  assert.deepEqual(play(left, { says: `QUOTES FAIL ${HEAD}` }, { says: `QUOTES PASS ${HEAD}` }, { says: `QUOTES FAIL ${HEAD}` }), ["pending", "failure", "success", "failure"]);
});
test("matching quotes never save a change with a defect or another doubt", () => {
  const defects = [{ where: "a:1", problem: "p" }], unsettled = [{ claim: "c", needs: "n", settled_by: "nothing" }];
  assert.deepEqual(play({ says: `QUOTES PASS ${HEAD}` }, { answer: { checked, defects, unsettled: [], quoted } }), ["none", "failure"]);
  assert.deepEqual(play({ answer: { checked, defects: [], unsettled, quoted } }, { says: `QUOTES PASS ${HEAD}` }), ["failure", "failure"]);
});
test("a verdict that left no quotes is not touched by a comparison", () => {
  assert.deepEqual(play({ answer: { checked, defects: [], unsettled: [], quoted: [] } }, { says: `QUOTES FAIL ${HEAD}` }), ["success", "success"]);
});
test("a comparison of another head, or of part of a sha, posts nothing", () => {
  assert.deepEqual(play(left, { says: `QUOTES PASS ${HEAD}`, now: HEAD.replace("0", "f") }, { says: `QUOTES PASS ${HEAD.slice(0, 7)}` }), ["pending", "pending", "pending"]);
});
test("only people of this repository can post a comparison, and the script that settles it is main's", () => {
  const job = read(".github/workflows/verifier.yml").split("\n  quotes:\n")[1]!.split("\n  group:\n")[0]!;
  assert.doesNotMatch(job, /cursor\[bot\]|ref:/);
  assert.match(job, /author_association == 'OWNER'/);
  assert.ok(read(".github/workflows/verifier-agent.yml").includes(`${settle} | bash -s "$HEAD"`));
});
test("the verifier is told to leave the words of a message to this check, and to judge the decision itself", () => {
  const told = read("packages/daedalus/scripts/ship/verifier.md");
  assert.match(told, /goes here and never in `unsettled`/);
  assert.match(told, /Whether the decision follows from the words it quotes is yours to judge/);
});
