// The lost sentences gate (docs/master/D11-build-readiness/lost-sentences.md, LS-1 to LS-8): a pull request that
// rewrites a view loses no sentence of it without a line that says so. The rules are pure and tested on text in
// memory. The gate itself runs once over a small repository made here, and once on a process stand-in that fails.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { Cause, Effect, Exit } from "effect";
import { NodeFs, VentureFs } from "../../../kernel/src/ports/fs.ts";
import { ProcessFake, runProcess } from "../../../kernel/src/ports/process.ts";
import { exitCode, runPromise } from "../../../kernel/src/ports/run.ts";
import { declaredIn, gateOf, hashOf, lostSentences, lostSentencesGate, pairsOf, sentencesOf, verdictLines, viewOfPage, type Facts } from "./check-lost-sentences.ts";

const root = new URL("../../../..", import.meta.url).pathname;
const D11 = "docs/master/D11-build-readiness";
const B2 = "docs/master/B2-the-element-contract-icom";
const none: Facts = { pages: new Map(), inForce: new Set() };
const lostText = (base: string, ...head: string[]) => lostSentences("D11", [base], head).map((l) => l.text);
const judged = (base: string, head: string, lines: string, facts: Facts = none) => gateOf(lostSentences("D11", [base], [head]), declaredIn(`## Lost sentences\n${lines}\n`), facts);

test("LS-1: a sentence the head does not hold is lost, and one changed by a word is lost whole", () => {
  assert.deepEqual(lostText("The gate reads main. A person merges.", "The gate reads main."), ["A person merges."]);
  assert.deepEqual(lostText("The gate blocks 3 kinds of change.", "The gate blocks 4 kinds of change."), ["The gate blocks 3 kinds of change."]);
  assert.deepEqual(lostText("A person merges.", ""), ["A person merges."]);
});

test("LS-1: with no line for it the gate fails, and the report names the view, the hash and the sentence", () => {
  const lost = lostSentences("D11", ["A person merges."], [""]);
  const v = gateOf(lost, [], none);
  assert.equal(v.state, "undeclared");
  assert.equal(v.failing.length, 1);
  const printed = verdictLines(lost, v).join("\n");
  for (const part of ["FAIL", "D11", hashOf("a person merges"), "A person merges.", "no line under Lost sentences"]) assert.ok(printed.includes(part), `the report lacks ${part}`);
});

test("LS-2: a sentence on another page of the view, once where it stood twice, is not lost", () => {
  assert.deepEqual(lostText("The gate reads main. A person merges.", "The gate reads main.", "# A new page\n\nA person merges."), []);
  assert.deepEqual(lostText("A person merges.\n\nA person merges.", "A person merges."), []);
});

test("LS-2: case, white space, line wrap, marks, link targets, bullets and table pipes do not make a new sentence", () => {
  const base = [
    "The **gate** reads `main` and", "nothing else. See [the page](a.md#one).", "", "- A person merges.", "",
    "| Gate | Reads |", "|---|---|", "| cost | the ledger |",
  ].join("\n");
  const head = ["1. a person   merges", "", "> The gate reads main and nothing else.", "> See [the page](../b.md).", "", "* Gate reads", "* cost the _ledger_"].join("\n");
  assert.deepEqual(lostText(base, head), []);
});

test("LS-2: a table row is read whole, so one changed cell is a lost row and the other rows are not", () => {
  assert.deepEqual(lostText("| cost | 5 dollars |\n| time | 1 day |", "| cost | 50 dollars |\n| time | 1 day |"), ["cost 5 dollars"]);
});

test("LS-2: a heading and an HTML comment are no sentence, and a sentence put inside a comment is lost", () => {
  assert.deepEqual([...sentencesOf("# D11 Build readiness\n\n<!-- a note\nof two lines -->\nA person merges.").values()], ["A person merges."]);
  assert.deepEqual(lostText("A person merges.", "<!-- A person merges. -->"), ["A person merges."]);
});

test("LS-6: a fenced block is one sentence whatever it holds, and a change inside it loses it once", () => {
  const block = (arrow: string) => `\`\`\`mermaid\nflowchart LR\n  A --> B\n  ${arrow}\n\`\`\`\nA person merges.`;
  assert.equal(sentencesOf(block("B --> C")).size, 2);
  assert.equal(lostText(block("B --> C"), block("B --> D")).length, 1);
  assert.deepEqual(lostText(block("B --> C"), block("  B  -->  C")), []);
});

test("LS-6: what a generated block held at the base is its generator's and is not owed", () => {
  const block = (row: string) => `<!-- generated:packages start -->\n| ${row} |\n<!-- generated:packages end -->\nA person merges.`;
  assert.deepEqual(lostText(block("one package"), block("two packages")), []);
  assert.deepEqual(lostText(block("one package"), ""), ["A person merges."]);
});

test("LS-5: the view of a page, at any depth, and no view for an index, a record folder or another file", () => {
  assert.equal(viewOfPage(`${D11}/README.md`), "D11");
  assert.equal(viewOfPage("docs/master/C2-1-strategy-apqc-1-0/models/x/README.md"), "C2.1");
  assert.equal(viewOfPage("docs/master/daedalus/rule-registry/README.md"), "daedalus/rule-registry");
  for (const p of ["docs/master/README.md", "docs/master/daedalus/README.md", "docs/master/daedalus/models/build/README.md", "docs/master/roadmap/README.md", `${D11}/interface.json`, "README.md"]) assert.equal(viewOfPage(p), null, p);
});

test("LS-5: a touched view is compared page set against page set, a renamed or split one with the new folders, a new one with nothing", () => {
  assert.deepEqual(pairsOf([`${D11}/README.md`], [`${D11}/README.md`, `${D11}/a.md`, `${B2}/README.md`], [`${D11}/README.md`, `${D11}/b.md`, `${B2}/README.md`]),
    [{ view: "D11", base: [`${D11}/README.md`, `${D11}/a.md`], head: [`${D11}/README.md`, `${D11}/b.md`] }]);
  const same = pairsOf([`${D11}/README.md`, "docs/master/D11-renamed/README.md"], [`${D11}/README.md`], ["docs/master/D11-renamed/README.md"]);
  assert.deepEqual(same, [{ view: "D11", base: [`${D11}/README.md`], head: ["docs/master/D11-renamed/README.md"] }]);
  const [one, two] = ["docs/master/C2-1-one/README.md", "docs/master/C2-2-two/README.md"];
  assert.deepEqual(pairsOf(["docs/master/C2-old/README.md", one, two], ["docs/master/C2-old/README.md"], [one, two]),
    [{ view: "C2", base: ["docs/master/C2-old/README.md"], head: [one, two] }]);
  assert.deepEqual(pairsOf([one], [], [one]), []);
});

test("LS-3: the lines under the heading Lost sentences, by hash or by the quoted sentence, with the reason and its detail", () => {
  const lines = declaredIn([
    "## Why", `${hashOf("above")} corrected: above the heading.`, "## Lost sentences", "",
    `- \`${hashOf("a person merges")}\` corrected: the queue merges.`, "* \"The **gate** reads \"main\".\" moved to docs/master/x.md",
    `${hashOf("x")} because: it is old`, "", "## Verification", "\"Below.\" duplicate of x.md",
  ].join("\r\n"));
  assert.deepEqual(lines, [
    { names: { hash: hashOf("a person merges") }, reason: "corrected", detail: "the queue merges." },
    { names: { key: "the gate reads \"main\"" }, reason: "moved", detail: "to docs/master/x.md" },
    { names: { hash: hashOf("x") }, reason: undefined, detail: "it is old" },
  ]);
  assert.deepEqual(declaredIn("## Why\n\"A.\" corrected: b\n"), []);
});

test("LS-3: a line with a reason and its detail covers the sentence, and one with neither does not", () => {
  const said = "A person merges.";
  assert.deepEqual(judged(said, "", `"${said}" corrected: the merge queue does`), { state: "declared", failing: [] });
  assert.deepEqual(judged(said, "", `${hashOf("a person merges").slice(0, 8)} corrected: the merge queue does`), { state: "declared", failing: [] });
  assert.match(judged(said, "", `"${said}" corrected`).failing.join(), /what is right now/);
  assert.match(judged(said, "", `"${said}" shortened: it was long`).failing.join(), /none of moved, superseded, corrected, duplicate/);
  assert.match(judged(said, "", "\"Another sentence.\" corrected: it is not lost").failing.join(), /no line/);
  assert.deepEqual(judged(said, said, "\"Another sentence.\" corrected: it is not lost"), { state: "nothing lost", failing: [] });
});

test("LS-3: a line covers the one sentence it names, never the rest", () => {
  const v = judged("A person merges. The gate reads main.", "", "\"A person merges.\" corrected: the queue does");
  assert.equal(v.failing.length, 1);
  assert.match(v.failing[0]!, /The gate reads main/);
});

test("LS-4: moved needs a page of a view that holds the sentence, word for word", () => {
  const said = "A person merges.", to = `${B2}/README.md`;
  const facts = (text: string, at = to): Facts => ({ pages: new Map([[at, text]]), inForce: new Set() });
  assert.deepEqual(judged(said, "", `"${said}" moved ${to}`, facts("- a person merges")).failing, []);
  assert.match(judged(said, "", `"${said}" moved ${to}`, facts("A person often merges.")).failing.join(), /holds the sentence/);
  assert.match(judged(said, "", `"${said}" moved ${to}`).failing.join(), /holds the sentence/);
  assert.match(judged(said, "", `"${said}" moved packages/README.md`, facts(said, "packages/README.md")).failing.join(), /no page of a view/);
});

test("LS-4: superseded needs a decision in force, and duplicate a page that exists", () => {
  const said = "A person merges.";
  const facts: Facts = { pages: new Map([["packages/README.md", "The merge is a person's."]]), inForce: new Set(["EE-347"]) };
  assert.deepEqual(judged(said, "", `"${said}" superseded by EE-347.`, facts).failing, []);
  assert.match(judged(said, "", `"${said}" superseded by EE-9999`, facts).failing.join(), /EE-9999.*no decision in force/);
  assert.match(judged(said, "", `"${said}" superseded`, facts).failing.join(), /no decision in force/);
  assert.deepEqual(judged(said, "", `"${said}" duplicate of \`packages/README.md\``, facts).failing, []);
  assert.match(judged(said, "", `"${said}" duplicate of packages/GONE.md`, facts).failing.join(), /no Markdown page/);
});

const git = (repo: string, ...args: readonly string[]) =>
  runProcess({ feature: "test", command: "git", args: ["-c", "user.name=t", "-c", "user.email=t@example.com", ...args], cwd: repo }).pipe(
    Effect.flatMap((r) => (r.status === 0 ? Effect.succeed(r.stdout.trim()) : Effect.die(new Error(`git ${args.join(" ")}: ${r.stderr.trim()}`)))));

test("the gate over a repository: a page moved between views, a decision and a page read at the head, and what main added since is not owed", async () => {
  await runPromise(Effect.gen(function* () {
    const fs = yield* VentureFs;
    const repo = yield* fs.makeTempDirectory("naive-lost-");
    const write = (path: string, text: string) => fs.makeDirectory(dirname(join(repo, path))).pipe(Effect.andThen(fs.writeText(join(repo, path), text)));
    const commit = (message: string) => git(repo, "add", "-A").pipe(Effect.andThen(git(repo, "commit", "-q", "-m", message)), Effect.andThen(git(repo, "rev-parse", "HEAD")));
    const run = (base: string, head: string, ...lines: string[]) => lostSentencesGate(repo, base, head, ["## Lost sentences", ...lines].join("\n"));
    yield* Effect.gen(function* () {
      yield* git(repo, "init", "-q", "-b", "main");
      yield* write(`${D11}/README.md`, "The gate reads main. A person merges. The queue is new.\n");
      yield* write(`${D11}/old.md`, "A page of one sentence.\n");
      yield* write(`${B2}/README.md`, "An element has a contract.\n");
      yield* write("docs/decisions/EE-1.json", "{ \"status\": \"in-force\" }\n");
      yield* write("docs/decisions/EE-2.json", "{ \"status\": \"proposed\" }\n");
      yield* commit("main");
      yield* git(repo, "checkout", "-q", "-b", "pr");
      yield* write(`${D11}/README.md`, "The gate reads main.\n");
      yield* write(`${D11}/new.md`, "The queue is new.\n");
      yield* git(repo, "mv", `${D11}/old.md`, `${B2}/old.md`);
      const head = yield* commit("the change");
      yield* git(repo, "checkout", "-q", "main");
      yield* write(`${D11}/README.md`, "The gate reads main. A person merges. The queue is new. Main says more.\n");
      const base = yield* commit("main moves on");
      assert.deepEqual((yield* run(base, head)).lost.map((l) => l.text).sort(), ["A page of one sentence.", "A person merges."]);
      const moved = `"A page of one sentence." moved to ${B2}/old.md`;
      assert.deepEqual((yield* run(base, head, moved, "\"A person merges.\" superseded by EE-1")).verdict, { state: "declared", failing: [] });
      assert.equal((yield* run(base, head, moved, "\"A person merges.\" superseded by EE-2")).verdict.failing.length, 1);
      assert.equal((yield* run(base, head, moved, `"A person merges." duplicate of ${B2}/README.md`)).verdict.failing.length, 0);
      assert.equal((yield* run(head, head)).verdict.state, "nothing lost");
    }).pipe(Effect.ensuring(Effect.ignore(fs.remove(repo))));
  }).pipe(Effect.provide(NodeFs)));
});

test("LS-7: when git cannot be read the gate stops with CannotRun, exit code 2, and does not pass", async () => {
  const exit = await Effect.runPromiseExit(lostSentencesGate(root, "origin/main", "HEAD", "").pipe(
    Effect.provide(ProcessFake(() => ({ status: 128, stdout: "", stderr: "fatal: not a valid object name" })))));
  assert.ok(Exit.isFailure(exit), "the gate passed with no read of git");
  const error = Cause.findErrorOption(exit.cause);
  assert.ok(error._tag === "Some");
  assert.equal(exitCode(error.value), 2);
});

test("LS-8: the preflight workflow runs the gate on every push and body edit of a pull request, and not in a merge group", () => {
  const yml = readFileSync(`${root}.github/workflows/preflight.yml`, "utf8");
  const types = /pull_request:\s*\n\s*types:\s*\[([^\]]*)\]/.exec(yml)?.[1]?.split(",").map((t) => t.trim()) ?? [];
  for (const t of ["opened", "synchronize", "reopened", "edited"]) assert.ok(types.includes(t), `pull_request types lack ${t}`);
  const step = /- name: Check the lost sentences\n([\s\S]*?)(?=\n {6}(?:- |#)|\n*$)/.exec(yml)?.[1] ?? "";
  assert.match(step, /if: github\.event_name == 'pull_request'/);
  assert.match(step, /preflight\.ts --lost-sentences/);
});
