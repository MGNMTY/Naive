// The only-shrinks check (EE-699): a pull request brings no new open question in a gap table and no new line that says
// a thing is not built. What main holds stays, and so does what a branch already held when Torian answered.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { Cause, Effect, Exit } from "effect";
import { Files } from "../../../effect-base/src/fs.ts";
import { NodeProcessLive, runProcess } from "../../../effect-base/src/process.ts";
import { exitCode, runPromise } from "../../../effect-base/src/run.ts";
import { anchorOf } from "./check-not-built.ts";
import { added, ANSWERED_AT, onlyShrinks, openRows, type Side } from "./check-only-shrinks.ts";

const root = new URL("../../../..", import.meta.url).pathname;
const VIEW = "docs/master/B2-the-router/README.md", OTHER = "docs/master/B2-the-router/other.md";
const entry = (file: string, line: string) => `${anchorOf(line)}--${file.replaceAll("/", "__")}`;
const row = (n: number, answer: string, state = "open") => `| ${n} | ${state} | ${answer} |`;
const table = (...rows: readonly string[]) => ["# A view", "", "## Gap table", "", "| # | State | Answer |", "|---|---|---|", ...rows, ""].join("\n");
const side = (pages: Readonly<Record<string, string>>, entries: readonly string[] = []): Side =>
  ({ entries, rows: Object.entries(pages).flatMap(([file, text]) => openRows(file, text)) });
const none: ReadonlySet<string> = new Set();

test("an open row is found in a view, on a page and in another part of the design, and an answered one is not", () => {
  const text = table(row(1, "Not built: a retry"), row(2, "[here](#a)", "answered"));
  for (const file of [VIEW, OTHER, "docs/master/daedalus/interfaces/README.md"]) assert.deepEqual(openRows(file, text).map((r) => r.n), [1], file);
});

test("a new open question fails, and an answered one that is opened again is new", () => {
  const before = side({ [VIEW]: table(row(1, "Not built: a retry"), row(2, "[here](#a)", "answered")) });
  const after = side({ [VIEW]: table(row(1, "Not built: a retry"), row(2, "Not built: a limit")) });
  const found = added(before, after, none);
  assert.equal(found.length, 1);
  assert.match(found[0]!, /B2-the-router\/README\.md.*row 2.*Not built: a limit/s);
});

test("answering one question does not make room for another", () => {
  const before = side({ [VIEW]: table(row(1, "Not built: a retry"), row(2, "[here](#a)", "answered")) });
  const after = side({ [VIEW]: table(row(1, "[here](#a)", "answered"), row(2, "Not built: a limit")) });
  assert.equal(added(before, after, none).length, 1);
});

test("a question on main may be reworded, and its new ledger entry goes with it", () => {
  const was = row(1, "Not built: a retry"), now = row(1, "Not built: a retry after a refusal");
  assert.deepEqual(added(side({ [VIEW]: table(was) }, [entry(VIEW, was)]), side({ [VIEW]: table(now) }, [entry(VIEW, now)]), none), []);
});

test("the same row number of two kinds in one view is two questions", () => {
  const two = (second: string) => `${table(row(1, "Not built: a retry"))}\n### Gap table for the \`run\` kind\n\n| # | State | Answer |\n|---|---|---|\n${second}\n`;
  const found = added(side({ [VIEW]: two(row(1, "[here](#a)", "answered")) }), side({ [VIEW]: two(row(1, "Not built: a cancel")) }), none);
  assert.equal(found.length, 1);
  assert.match(found[0]!, /a cancel/);
});

test("a question moved word for word to another page is not new, and a copy is", () => {
  const line = row(1, "Not built: a retry");
  const before = side({ [VIEW]: table(line) }, [entry(VIEW, line)]);
  assert.deepEqual(added(before, side({ [OTHER]: table(line) }, [entry(OTHER, line)]), none), []);
  assert.equal(added(before, side({ [VIEW]: table(line), [OTHER]: table(line) }, [entry(VIEW, line), entry(OTHER, line)]), none).length, 1);
});

const A = entry("a/README.md", "Search is not built."), B = entry("b/README.md", "Export is not built.");

test("a new not-built line fails, and clearing one does not make room for another", () => {
  assert.equal(added(side({}, [A]), side({}, [A, B]), none).length, 1);
  assert.equal(added(side({}, [A]), side({}, [B]), none).length, 1);
  assert.deepEqual(added(side({}, [A, B]), side({}, [A]), none), []);
});

test("a not-built line moved word for word is not new, one move excuses one line, and a reworded line is new", () => {
  const moved = entry("c/README.md", "Search is not built."), copy = entry("d/README.md", "Search is not built.");
  assert.deepEqual(added(side({}, [A]), side({}, [moved]), none), []);
  assert.equal(added(side({}, [A]), side({}, [moved, copy]), none).length, 1);
  assert.equal(added(side({}, [A]), side({}, [entry("a/README.md", "Search by date is not built.")]), none).length, 1);
});

const git = (repo: string, date: string, ...args: readonly string[]) =>
  runProcess({ feature: "test", command: "git", args: ["-c", "user.name=t", "-c", "user.email=t@example.com", ...args], cwd: repo, env: { GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date } }).pipe(
    Effect.flatMap((r) => (r.status === 0 ? Effect.succeed(r.stdout.trim()) : Effect.die(new Error(`git ${args.join(" ")}: ${r.stderr.trim()}`)))));
const BEFORE = "2026-12-27T12:00:00Z", AFTER = "2026-12-28T12:00:00Z";
const ledger = (file: string, line: string): Record<string, string> => ({ [`docs/debt/not-built/${entry(file, line)}.json`]: JSON.stringify({ file, anchor: anchorOf(line), owner: "F-master", text: line }) });

/** What the check says of a repository whose main holds one open question, and a branch with one commit for each pair of a date and files. */
const inRepo = (commits: readonly (readonly [string, Readonly<Record<string, string>>])[], mainGains: Readonly<Record<string, string>> = {}) =>
  runPromise(Effect.gen(function* () {
    const fs = yield* Files;
    const repo = yield* fs.makeTempDirectory("only-shrinks-");
    const save = Effect.fnUntraced(function* (date: string, files: Readonly<Record<string, string>>) {
      for (const [f, text] of Object.entries(files)) {
        yield* fs.makeDirectory(dirname(join(repo, f)));
        yield* fs.writeText(join(repo, f), text);
      }
      yield* git(repo, date, "add", "-A");
      yield* git(repo, date, "commit", "-q", "-m", "change");
    });
    return yield* Effect.gen(function* () {
      const line = row(1, "Not built: a retry");
      yield* git(repo, BEFORE, "init", "-q", "-b", "main");
      yield* save(BEFORE, { [VIEW]: table(line), ...ledger(VIEW, line) });
      yield* git(repo, BEFORE, "checkout", "-q", "-b", "pr");
      for (const [date, files] of commits) yield* save(date, files);
      if (Object.keys(mainGains).length > 0) {
        yield* git(repo, AFTER, "checkout", "-q", "main");
        yield* save(AFTER, mainGains);
        yield* git(repo, AFTER, "checkout", "-q", "pr");
        yield* git(repo, AFTER, "merge", "-q", "--no-edit", "main");
      }
      return (yield* onlyShrinks(repo, "main", "pr")).added;
    }).pipe(Effect.ensuring(Effect.ignore(fs.remove(repo))));
  }));
const limit = row(2, "Not built: a limit");
const opened = { [VIEW]: table(row(1, "Not built: a retry"), limit), ...ledger(VIEW, limit) };

test("a branch started after the answer brings no new question", async () => {
  const found = await inRepo([[AFTER, opened]]);
  assert.equal(found.length, 1);
  assert.match(found[0]!, /a limit/);
});

test("a branch that held a question before the answer keeps it, and what it adds later is new", async () => {
  assert.deepEqual(await inRepo([[BEFORE, opened]]), []);
  const later = "Search is not built.";
  const found = await inRepo([[BEFORE, opened], [AFTER, { "a/README.md": `${later}\n`, ...ledger("a/README.md", later) }]]);
  assert.equal(found.length, 1);
  assert.match(found[0]!, /Search is not built/);
});

test("what main gained since the branch started is not the branch's", async () => {
  const line = "Export is not built.";
  assert.deepEqual(await inRepo([[AFTER, { "x.md": "x\n" }]], { "b/README.md": `${line}\n`, ...ledger("b/README.md", line) }), []);
});

test("the answer is the one of 2026-12-28 at 08:19:03Z", () => assert.equal(ANSWERED_AT, "2026-12-28T08:19:03Z"));

test("when git cannot be read the check stops with exit code 2, and does not pass", async () => {
  const exit = await Effect.runPromiseExit(onlyShrinks(root, "no-such-ref", "HEAD").pipe(Effect.provide(NodeProcessLive)));
  assert.ok(Exit.isFailure(exit), "the check passed with no read of git");
  assert.equal(exitCode(Cause.squash(exit.cause) as Parameters<typeof exitCode>[0]), 2);
});

test("the preflight workflow runs it on every pull request, against the newest main the branch holds", () => {
  const yml = readFileSync(`${root}.github/workflows/preflight.yml`, "utf8");
  const step = yml.split(/\n {6}(?=[-#] )/).find((s) => s.includes("check-only-shrinks.ts"));
  assert.ok(step, "no step of preflight.yml runs it");
  assert.match(step, /if: github\.event_name == 'pull_request'/);
  assert.match(step, /--base "origin\/\$BASE_REF"/);
});
