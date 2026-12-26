// Attacks the answer to "is it done?" (items.ts, prove.ts). Every item is tried finished and faked, in a repository made for
// the test, so each proof is seen to accept the one and refuse the other. No fake is caught by its name: each says all the
// right words and passes as it is.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { runPromise } from "../../../kernel/src/ports/run.ts";
import { checksSaid, compare, failingOf, lowerList, summaryOf, type Listed, type Ruled } from "./cli.ts";
import { ITEMS } from "./items.ts";
import { proveAll, verdictOf, waitsOf, type Standing } from "./prove.ts";
import { FAKES, FINISHED } from "./stand-ins.ts";
import { extraOf, loadOf } from "./thread-load.ts";

/** Runs the items on a new repository that holds `files`, all committed. */
async function standingsOf(files: Readonly<Record<string, string>>, ids: readonly number[] = ITEMS.map((i) => i.id)): Promise<readonly Standing[]> {
  const root = mkdtempSync(join(tmpdir(), "done-"));
  const git = (...args: string[]) => execFileSync("git", ["-c", "user.name=test", "-c", "user.email=test@invalid", ...args], { cwd: root, stdio: "pipe" });
  try {
    for (const [path, text] of Object.entries(files)) {
      mkdirSync(dirname(join(root, path)), { recursive: true });
      writeFileSync(join(root, path), text);
    }
    git("init", "-q");
    git("add", "-A");
    git("commit", "-qm", "the items");
    return await runPromise(proveAll(root, ITEMS.filter((i) => ids.includes(i.id))));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}
const why = (s: Standing) => s.evidence.filter((e) => e.verdict !== "ok").map((e) => `${e.verdict}: ${e.change ?? "as it is"}: ${e.detail}`).join("\n");

test("the eleven items are here once each, in the plan's order, and each has a fake", () => {
  assert.deepEqual(ITEMS.map((i) => i.id), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  assert.deepEqual([...FAKES.keys()], ITEMS.map((i) => i.id));
});

test("an item that is finished reads as done, after every change it must refuse was refused", async () => {
  const standings = await standingsOf(FINISHED);
  for (const s of standings) assert.ok(s.done, `item ${s.item.id}\n${why(s)}`);
  assert.equal(standings.flatMap((s) => s.evidence).length, ITEMS.flatMap((i) => i.proofs.flatMap((p) => [p.run, ...p.refuses])).length);
});

test("with nothing built, no item is done and each says which file is not here", async () => {
  for (const s of await standingsOf({ "README.md": "empty\n" })) {
    assert.equal(s.done, false);
    assert.ok(s.evidence.every((e) => e.verdict === "not-built"), why(s));
  }
});

for (const [id, fake] of FAKES) {
  test(`item ${id}, faked: ${fake.looks}`, async () => {
    const [s] = await standingsOf({ ...FINISHED, ...fake.files }, [id]);
    assert.equal(s!.evidence[0]!.verdict, "ok", `the fake must look done as it is\n${why(s!)}`);
    assert.equal(s!.done, false, "the fake was taken for a finished item");
    assert.ok(s!.evidence.some((e) => e.verdict === "passes-anyway"), why(s!));
  });
}

test("a design whose Gmail proof ran against a stand-in is not done, even when its check passes", async () => {
  const grid = ITEMS.find((i) => i.id === 6)!.proofs[0]!.run.find((a) => a.endsWith(".ts"))!;
  const files = { ...FINISHED, [grid]: `${FINISHED[grid]!}\nconsole.log("gmail needs two test accounts, from Torian\\n  only ran against a stand-in: 69");\n` };
  for (const s of await standingsOf(files, [6, 7, 10])) {
    assert.equal(s.done, false, `item ${s.item.id}`);
    assert.equal(s.evidence[0]!.verdict, "only-a-stand-in");
    assert.deepEqual(s.evidence[0]!.waits, [{ on: "Torian", needs: "gmail needs two test accounts" }]);
  }
  assert.equal(verdictOf({ verdict: "pass", text: "0 findings\nonly ran against a stand-in: 0" }, ["0 findings"], null).verdict, "ok");
});

test("the summary starts with what waits on a person, names each item once and gives every open thing a line", () => {
  const waits = waitsOf("NOT DONE\n    gmail needs two test accounts, from Torian\n  no needs here");
  const not = (id: number, verdict: "does-not-hold" | "not-built", w = waits): Standing => ({ ...standing(id, false), evidence: [{ run: "", change: null, verdict, detail: "", waits: w }, { run: "", change: "x", verdict: "ok", detail: "", waits: w }] });
  const idle = [{ file: "a-test.ts", why: "never runs" as const }, { file: "a:rule", why: "runs something else" as const }];
  assert.deepEqual(summaryOf([not(6, "does-not-hold"), not(7, "does-not-hold"), not(1, "not-built", []), standing(2, true)], ["a:check"], idle), [
    "Waiting on Torian: gmail needs two test accounts (Aspects in every layer; The plumbing).",
    "Done: 1 of 4 (Transcripts stay).",
    "Here and not proven: Aspects in every layer; The plumbing.",
    "Not here yet: Agreement before the call.",
    "Checks that fail on this repository: a:check.",
    "Never run: 1 test or check, and 1 rule whose command checks nothing.",
  ]);
  assert.deepEqual(summaryOf([standing(2, true)], [], []), ["Waiting on a person: no check names anything.", "Done: 1 of 1 (Transcripts stay)."]);
});

test("a check with no change to judge counts neither as passing nor as failing, and is named", () => {
  const rules: readonly Ruled[] = [{ id: "a:whole", state: "pass", why: "" }, { id: "a:change", state: "no change", why: "" }, { id: "a:broken", state: "FAIL", why: "FAIL  two" }, { id: "a:lost", state: "not run", why: "no file" }];
  assert.deepEqual(failingOf(rules).map((r) => r.id), ["a:broken", "a:lost"]);
  assert.deepEqual(checksSaid(rules), [
    "Checks on this repository: 1 of 4 pass",
    "  not run, since they judge a change and there is none here: a:change",
    "  FAIL  a:broken: FAIL  two",
    "  not run  a:lost: no file",
  ]);
  assert.deepEqual(checksSaid(rules.slice(0, 1)), ["Checks on this repository: 1 of 1 pass"]);
});

test("a command that says nothing, crashes, or fails as it is proves nothing", () => {
  const says = ["no tick, no transcript"];
  assert.equal(verdictOf({ verdict: "pass", text: "" }, says, null).verdict, "says-nothing");
  assert.equal(verdictOf({ verdict: "cannot-run", text: "no tick, no transcript" }, says, null).verdict, "cannot-run");
  assert.equal(verdictOf({ verdict: "fail", text: "no tick, no transcript" }, says, null).verdict, "does-not-hold");
  assert.equal(verdictOf({ verdict: "cannot-run", text: "no tick, no transcript" }, says, "a change").verdict, "cannot-run");
});

test("a failure that lists every test's name is not a refusal unless the right one failed", () => {
  const says = ["no tick, no transcript"];
  const good = "ok no tick, no transcript (12ms)\nok the page loads (3ms)";
  assert.equal(verdictOf({ verdict: "fail", text: "ok no tick, no transcript (9ms)\nFAIL the page loads (4ms)" }, says, "a change", good).verdict, "wrong-reason");
  assert.equal(verdictOf({ verdict: "fail", text: "FAIL no tick, no transcript (9ms)\nok the page loads (4ms)" }, says, "a change", good).verdict, "ok");
});

const standing = (id: number, done: boolean): Standing => ({ item: ITEMS.find((i) => i.id === id)!, done, evidence: [] });
const listed = (items: number[], unrun: string[]): Listed => ({ says: "", items, unrun });

test("CI fails when a finished item breaks, when the list is behind, and when a new test runs nowhere", () => {
  const idle = [{ file: "a-test.ts", why: "never runs" as const }];
  assert.deepEqual(compare([standing(1, false), standing(2, true)], idle, listed([1], ["a-test.ts"])), []);
  assert.match(compare([standing(1, false)], [], listed([], [])).join(), /item 1 .* not done/);
  assert.match(compare([standing(1, true)], [], listed([1], [])).join(), /item 1 .* run --fix/);
  assert.match(compare([], idle, listed([], [])).join(), /a-test\.ts: never runs/);
  assert.match(compare([], [], listed([], ["a-test.ts"])).join(), /a-test\.ts .* run --fix/);
  // CI cannot see what a thread loads, so item 11 is never its to hold.
  assert.deepEqual(compare([standing(11, false)], [], listed([], [])), []);
  assert.match(compare([standing(11, false)], [], listed([11], [])).join(), /^11 /);
});

test("--fix takes what is finished off the list and never adds a line", () => {
  const idle = [{ file: "a-test.ts", why: "never runs" as const }, { file: "new-test.ts", why: "never runs" as const }];
  assert.deepEqual(lowerList([standing(1, true), standing(2, false), standing(3, false)], idle, listed([1, 2], ["a-test.ts", "gone-test.ts"])), listed([2], ["a-test.ts"]));
});

test("what a new thread loads: other plugins, the old copies and other repositories' instructions are extra", () => {
  const load = loadOf([
    "The following skills are available for use with the Skill tool:", "",
    "- run: Launch the app", "- pstack:how: Explain", "- daedalus:check-design: Check", "- sales:pitch: Write a pitch",
    "- anthropic-skills:docs: Docs", "- anthropic-skills:gap-hunt: An old copy", "</system-reminder>",
    "- not:listed: after the list", "Contents of /root/.claude/CLAUDE.md (user's):", "Contents of /w/Naive/AGENTS.md (project):", "Contents of /w/vault/CLAUDE.md (project):",
  ].join("\n"));
  assert.equal(load.skills.length, 6);
  assert.deepEqual(extraOf(load, "/w/Naive", "/root"), { skills: ["sales:pitch", "anthropic-skills:gap-hunt"], instructions: ["/w/vault/CLAUDE.md"] });
});
